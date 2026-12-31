// GB Report App backend: Firebase sign-in + Firestore, exposed as window.GB.
// Login IDs (otaru, teine, ..., owner) become emails at LOGIN_DOMAIN, so nobody needs a real email address.
import { initializeApp, deleteApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged, createUserWithEmailAndPassword, updatePassword, setPersistence, browserLocalPersistence } from "firebase/auth";
import { initializeFirestore, persistentLocalCache, doc, getDoc, setDoc, deleteDoc, collection, query, where, getDocs, onSnapshot, terminate, clearIndexedDbPersistence } from "firebase/firestore";
import { firebaseConfig, LOGIN_DOMAIN } from "./firebase-config.js";
import { listPrivate } from "./private-read.js";

const configured = !!(firebaseConfig && firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("REPLACE"));
let app, auth, fs;
if (configured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  setPersistence(auth, browserLocalPersistence).catch(() => {});
  try { fs = initializeFirestore(app, { localCache: persistentLocalCache() }); } catch { fs = initializeFirestore(app, {}); }
}
const emailFor = id => String(id).trim().toLowerCase() + "@" + LOGIN_DOMAIN;
const idOf = email => String(email || "").toLowerCase().endsWith("@" + LOGIN_DOMAIN) ? email.toLowerCase().split("@")[0] : null;
const clean = d => JSON.parse(JSON.stringify(d)); // Firestore rejects undefined values

const wrapSnap = s => ({
  docs: s.docs.map(d => ({ id: d.id, exists: true, data: () => d.data() })),
  size: s.size, empty: s.empty,
  metadata: { fromCache: s.metadata.fromCache, hasPendingWrites: s.metadata.hasPendingWrites }
});
function q(coll, cons) {
  return {
    where: (f, op, v) => q(coll, [...cons, where(f, op, v)]),
    get: async () => wrapSnap(await getDocs(query(coll, ...cons))),
    // includeMetadataChanges: without it, a list that did not change since last time never reports "now live" and the loading note stays
    onSnapshot: (next, err) => onSnapshot(query(coll, ...cons), { includeMetadataChanges: true }, s => next(wrapSnap(s)), e => err && err({ code: e.code || "unavailable", message: e.message }))
  };
}
// Same small API the app already uses: doc(path).set/get/delete, collection(name).where().get()/onSnapshot()
const db = configured ? {
  doc: p => { const r = doc(fs, p); return { set: d => setDoc(r, clean(d)), get: async () => { const s = await getDoc(r); return { exists: s.exists(), data: () => s.data() }; }, delete: () => deleteDoc(r) }; },
  collection: n => q(collection(fs, n), [])
} : null;

window.GB = {
  configured, db, LOGIN_DOMAIN,
  onAuth(cb) { if (!configured) { cb(null); return; } onAuthStateChanged(auth, u => cb(u ? { uid: u.uid, id: idOf(u.email) } : null)); },
  signIn: (id, pw) => signInWithEmailAndPassword(auth, emailFor(id), pw),
  // The owner's session keeps a copy of ALL branches' reports in this browser. Sign-out deletes it, so the next person on a
  // shared iPad cannot find it, then reloads the page (Firestore cannot be used again after terminate).
  // Managers lose nothing: their unsent reports are kept in localStorage and sent again.
  async signOut() {
    const own = auth.currentUser && idOf(auth.currentUser.email) === "owner";
    await signOut(auth);
    if (!own) return;
    try { await terminate(fs); await clearIndexedDbPersistence(fs); } catch (e) { console.warn("cache not cleared", e && e.code); }
    location.reload();
  },
  // Owner-only data, read from the server into memory only. Firestore rules refuse everyone but the owner.
  async readPrivate(name) {
    if (!auth.currentUser) throw { code: "permission-denied" };
    return listPrivate(`https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents`, name, await auth.currentUser.getIdToken());
  },
  // Owner creates a branch login on a second app instance, so the owner stays signed in.
  async createLogin(id, pw) {
    const tmp = initializeApp(firebaseConfig, "add-" + Date.now());
    try { const a = getAuth(tmp); await createUserWithEmailAndPassword(a, emailFor(id), pw); await signOut(a); }
    finally { await deleteApp(tmp); }
  },
  // Change the password of any login whose present password is known (user's security check, 2026-12-31). Runs on a second app
  // instance, so the owner stays signed in. Firebase then signs that login out on every other phone within an hour.
  async changePassword(id, oldPw, newPw) {
    const tmp = initializeApp(firebaseConfig, "pw-" + Date.now());
    try { const a = getAuth(tmp); const c = await signInWithEmailAndPassword(a, emailFor(id), oldPw); await updatePassword(c.user, newPw); await signOut(a); }
    finally { await deleteApp(tmp); }
    // this phone's own sign-in also ended with the change: sign in again with the new password
    if (auth.currentUser && idOf(auth.currentUser.email) === id) await signInWithEmailAndPassword(auth, emailFor(id), newPw).catch(() => { throw { code: "changed-sign-in-again" }; });
  }
};
window.dispatchEvent(new Event("gb-ready"));
