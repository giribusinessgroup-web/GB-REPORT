// Firebase backend for GB Report App: auth (email/password) + Firestore reports.
import { initializeApp, deleteApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged, createUserWithEmailAndPassword, setPersistence, browserLocalPersistence } from "firebase/auth";
import { getFirestore, doc, getDoc, setDoc, collection, query, where, getDocs, onSnapshot, deleteDoc } from "firebase/firestore";
import { firebaseConfig, OWNER_EMAILS } from "./firebase-config.js";

const configured = !!(firebaseConfig && firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("REPLACE"));
let app, auth, fs;
if (configured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  setPersistence(auth, browserLocalPersistence).catch(() => {});
  fs = getFirestore(app);
}
const owners = (OWNER_EMAILS || []).map(e => e.toLowerCase());

let profile = null; // {uid, email, role:'owner'|'manager', branch, name}

async function loadProfile(u) {
  if (!u) return null;
  const email = (u.email || "").toLowerCase();
  if (owners.includes(email)) return { uid: u.uid, email, role: "owner", branch: null, name: "Owner" };
  const s = await getDoc(doc(fs, "users", u.uid));
  if (!s.exists()) return { uid: u.uid, email, role: "none" };
  const d = s.data();
  return { uid: u.uid, email, role: d.role || "manager", branch: d.branch || null, name: d.name || "" };
}

window.GB = {
  configured,
  onAuth(cb) {
    if (!configured) { cb(null); return; }
    onAuthStateChanged(auth, async u => { try { profile = await loadProfile(u); } catch (e) { profile = u ? { uid: u.uid, email: u.email, role: "none" } : null; } cb(profile); });
  },
  signIn: (email, pw) => signInWithEmailAndPassword(auth, email.trim(), pw),
  signOut: () => signOut(auth),
  store: {
    async get(id) { const s = await getDoc(doc(fs, "reports", id)); return s.exists() ? s.data() : null; },
    async set(id, data) { await setDoc(doc(fs, "reports", id), data); },
    async byBranch(b) { const q = await getDocs(query(collection(fs, "reports"), where("branchId", "==", b))); return q.docs.map(d => d.data()); },
    async byDate(d) { const q = await getDocs(query(collection(fs, "reports"), where("date", "==", d))); return q.docs.map(d => d.data()); },
    watchDate(d, next, err) { return onSnapshot(query(collection(fs, "reports"), where("date", "==", d)), s => next(s.docs.map(x => x.data()), s.metadata.fromCache), err); }
  },
  managers: {
    async list() { const q = await getDocs(collection(fs, "users")); return q.docs.map(d => ({ uid: d.id, ...d.data() })); },
    // Creates the login on a second app instance so the owner stays signed in.
    async add(email, pw, branch, name) {
      const tmp = initializeApp(firebaseConfig, "add-" + Date.now());
      try {
        const cred = await createUserWithEmailAndPassword(getAuth(tmp), email.trim(), pw);
        await setDoc(doc(fs, "users", cred.user.uid), { email: email.trim().toLowerCase(), branch, name: name || "", role: "manager" });
        await signOut(getAuth(tmp));
      } finally { await deleteApp(tmp); }
    },
    async setBranch(uid, branch) { await setDoc(doc(fs, "users", uid), { branch }, { merge: true }); },
    async remove(uid) { await deleteDoc(doc(fs, "users", uid)); } // removes access; the login itself can be deleted in Firebase console
  }
};
window.dispatchEvent(new Event("gb-ready"));
