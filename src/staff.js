// Backend for staff.html (shakai hoken staff details form), exposed as window.SF.
// Uses its own named Firebase app, so signing in here on a shared iPad does not open the sales reports.
// Answers are kept in memory only: no Firestore disk cache on the iPad.
import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged, setPersistence, browserLocalPersistence, browserSessionPersistence, connectAuthEmulator } from "firebase/auth";
import { initializeFirestore, memoryLocalCache, collection, doc, runTransaction, serverTimestamp, onSnapshot, updateDoc, deleteDoc, connectFirestoreEmulator } from "firebase/firestore";
import { firebaseConfig, LOGIN_DOMAIN } from "./firebase-config.js";

const app = initializeApp(firebaseConfig, "staffform");
const auth = getAuth(app);
const fs = initializeFirestore(app, { localCache: memoryLocalCache() });
if (location.hostname === "localhost" && new URLSearchParams(location.search).has("emulator")) {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(fs, "127.0.0.1", 8080);
}
const COLL = "staffforms";
const idOf = email => { const [id, dom] = String(email || "").toLowerCase().split("@"); return dom === LOGIN_DOMAIN ? id : null; };

window.SF = {
  onAuth: cb => onAuthStateChanged(auth, u => cb(u ? idOf(u.email) : null)),
  // A store iPad stays signed in; the owner is signed out when the browser tab closes.
  async signIn(id, pw) {
    id = String(id).trim().toLowerCase();
    await setPersistence(auth, id === "owner" ? browserSessionPersistence : browserLocalPersistence);
    await signInWithEmailAndPassword(auth, id + "@" + LOGIN_DOMAIN, pw);
  },
  signOut: () => signOut(auth),
  // A transaction needs the server, so this fails when offline instead of pretending the form was sent.
  submit: (branch, staff) => runTransaction(fs, async tx => {
    tx.set(doc(collection(fs, COLL)), { branch, staff, status: "new", createdAt: serverTimestamp() });
  }),
  list: (next, err) => onSnapshot(collection(fs, COLL), s => next(s.docs.map(d => ({ id: d.id, ...d.data(), createdAt: d.data().createdAt ? d.data().createdAt.toDate() : new Date() }))), err),
  saveCompany: (id, company, status) => updateDoc(doc(fs, COLL, id), { company, status, updatedAt: serverTimestamp() }),
  remove: id => deleteDoc(doc(fs, COLL, id))
};
window.dispatchEvent(new Event("sf-ready"));
