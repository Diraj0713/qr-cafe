import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

/* 🔥 FIREBASE CONFIG */
const firebaseConfig = {
  apiKey: "AIzaSyCukZ6G5XuQDDOQ2FsKutHr0c9tC8FPgIc",
  authDomain: "qr-cafe-system-fa6bf.firebaseapp.com",
  projectId: "qr-cafe-system-fa6bf",
  storageBucket: "qr-cafe-system-fa6bf.firebasestorage.app",
  messagingSenderId: "53401049738",
  appId: "1:53401049738:web:311309a9d59d6d2375eb73",
};

/* 🚀 INITIALIZE FIREBASE */
const app = initializeApp(firebaseConfig);

/* 🔐 AUTH + DATABASE */
export const auth = getAuth(app);
export const db = getFirestore(app);
