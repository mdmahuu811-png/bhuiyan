import { initializeApp, getApps } from "firebase/app";
import { getAuth, initializeAuth, browserLocalPersistence, indexedDBLocalPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCXPwgp1kCUOJWQdguVZZOLVPkxDaZmrFI",
  authDomain: "bhuiyan-96435.firebaseapp.com",
  projectId: "bhuiyan-96435",
  storageBucket: "bhuiyan-96435.firebasestorage.app",
  messagingSenderId: "848478264574",
  appId: "1:848478264574:web:1296165db5cd6671b659af",
};

export const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
// i402 owner: login once on phone, leave browser, re-enter signed in.
export const auth = (() => { try { return initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] }); } catch { return getAuth(app); } })();
export const db = getFirestore(app);
