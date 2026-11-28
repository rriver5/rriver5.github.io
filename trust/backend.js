// Firebase connection for the Trust Tracker. Loaded as a module; exposes window.TrustBackend.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, sendSignInLinkToEmail, isSignInWithEmailLink, signInWithEmailLink, GoogleAuthProvider, signInWithPopup, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, addDoc, query, orderBy, limit, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const cfg = window.TRUST_FIREBASE_CONFIG || {};
const configured = !!(cfg.apiKey && cfg.projectId && !String(cfg.apiKey).includes("PASTE"));

function mapErr(e) {
  const c = e && e.code ? String(e.code).replace("firestore/", "") : "";
  return { code: c === "permission-denied" ? "invalid_argument" : c === "resource-exhausted" ? "quota_exceeded" : c || "unavailable", message: (e && e.message) || "" };
}
const guard = p => p.catch(e => { throw mapErr(e); });
const wrapDoc = s => ({ id: s.id, exists: s.exists(), data: () => s.data() });
const wrapQuery = qs => ({ docs: qs.docs.map(wrapDoc), size: qs.size, empty: qs.empty });

let api = { configured };
if (configured) {
  const app = initializeApp(cfg);
  const auth = getAuth(app);
  const fs = getFirestore(app);
  const q = (ref, cons = []) => ({
    orderBy: (f, dir) => q(ref, cons.concat(orderBy(f, dir || "asc"))),
    limit: n => q(ref, cons.concat(limit(n))),
    onSnapshot: (next, err) => onSnapshot(cons.length ? query(ref, ...cons) : ref, s => next(wrapQuery(s)), e => err && err(mapErr(e))),
    get: () => guard(getDocs(cons.length ? query(ref, ...cons) : ref)).then(wrapQuery),
  });
  const docApi = r => ({
    id: r.id,
    set: d => guard(setDoc(r, d)),
    update: d => guard(updateDoc(r, d)),
    delete: () => guard(deleteDoc(r)),
    get: () => guard(getDoc(r)).then(wrapDoc),
    onSnapshot: (next, err) => onSnapshot(r, s => next(wrapDoc(s)), e => err && err(mapErr(e))),
  });
  api.db = {
    collection: name => { const ref = collection(fs, name);
      return Object.assign(q(ref), { doc: id => docApi(id ? doc(ref, id) : doc(ref)), add: d => guard(addDoc(ref, d)).then(r => ({ id: r.id })) }); },
    doc: path => docApi(doc(fs, path)),
  };
  const linkUrl = () => location.origin + location.pathname;
  api.auth = {
    onChange: cb => onAuthStateChanged(auth, u => cb(u ? { uid: u.uid, email: (u.email || "").toLowerCase(), verified: u.emailVerified } : null)),
    sendLink: email => sendSignInLinkToEmail(auth, email, { url: linkUrl(), handleCodeInApp: true }),
    isLink: () => isSignInWithEmailLink(auth, location.href),
    completeLink: email => signInWithEmailLink(auth, email, location.href),
    google: () => signInWithPopup(auth, new GoogleAuthProvider()),
    signOut: () => signOut(auth),
  };
}
window.TrustBackend = api;
window.dispatchEvent(new Event("trust-backend"));
