// src/lib/firebase.ts
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { getAuth, type Auth } from 'firebase/auth';
import { getFunctions, type Functions } from 'firebase/functions';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
}

type FirebaseServices = {
  app: FirebaseApp;
  db: Firestore;
  storage: FirebaseStorage;
  auth: Auth;
  functions: Functions;
};

let services: FirebaseServices | null = null;

function getServices(): FirebaseServices {
  if (services) {
    return services;
  }

  if (!isFirebaseConfigured()) {
    throw new Error(
      'Firebase is not configured. Set NEXT_PUBLIC_FIREBASE_API_KEY and related NEXT_PUBLIC_FIREBASE_* variables in your environment (e.g. Netlify site env vars or .env).'
    );
  }

  const app =
    getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

  services = {
    app,
    db: getFirestore(app),
    storage: getStorage(app),
    auth: getAuth(app),
    functions: getFunctions(app),
  };

  return services;
}

/**
 * Lazily initialized Firebase services.
 * Importing this module must not throw during Next.js build/prerender.
 * Accessing a service without env config throws only when the service is used.
 */
export const app = new Proxy({} as FirebaseApp, {
  get(_target, prop, receiver) {
    const value = Reflect.get(getServices().app as object, prop, receiver);
    return typeof value === 'function' ? value.bind(getServices().app) : value;
  },
});

export const db = new Proxy({} as Firestore, {
  get(_target, prop, receiver) {
    const value = Reflect.get(getServices().db as object, prop, receiver);
    return typeof value === 'function' ? value.bind(getServices().db) : value;
  },
});

export const storage = new Proxy({} as FirebaseStorage, {
  get(_target, prop, receiver) {
    const value = Reflect.get(getServices().storage as object, prop, receiver);
    return typeof value === 'function' ? value.bind(getServices().storage) : value;
  },
});

export const auth = new Proxy({} as Auth, {
  get(_target, prop, receiver) {
    const value = Reflect.get(getServices().auth as object, prop, receiver);
    return typeof value === 'function' ? value.bind(getServices().auth) : value;
  },
});

export const functions = new Proxy({} as Functions, {
  get(_target, prop, receiver) {
    const value = Reflect.get(getServices().functions as object, prop, receiver);
    return typeof value === 'function' ? value.bind(getServices().functions) : value;
  },
});
