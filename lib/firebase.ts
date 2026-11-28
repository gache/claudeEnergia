"use client";

import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

let db: any = null;
let auth: any = null;
let googleProvider: any = null;
let initialized = false;

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

/** true si las variables mínimas de Firebase están definidas en .env.local */
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

const initializeFirebase = () => {
  if (initialized) return { db, auth, googleProvider };
  initialized = true;

  if (!isFirebaseConfigured) {
    console.warn(
      "Firebase no configurado (.env.local ausente o incompleto). La app funciona solo con localStorage."
    );
    return { db, auth, googleProvider };
  }

  try {
    const app = getApps()[0] ?? initializeApp(firebaseConfig);
    db = getFirestore(app);
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
  } catch (error) {
    console.error("Error inicializando Firebase:", error);
    db = auth = googleProvider = null;
  }

  return { db, auth, googleProvider };
};

export { initializeFirebase };
export const getDb = () => initializeFirebase().db;
export const getAuth_ = () => initializeFirebase().auth;
export const getGoogleProvider = () => initializeFirebase().googleProvider;
