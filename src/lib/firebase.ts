import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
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
export const auth = getAuth(app);
export const db = getFirestore(app);
