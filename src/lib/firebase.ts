import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { getAuth, type Auth } from 'firebase/auth';
import { getFunctions, type Functions } from 'firebase/functions';

/**
 * Client-safe Firebase web config.
 * NEXT_PUBLIC_* values are inlined at build time by Next.js, so they must also
 * be present in the hosting provider's build environment (e.g. Netlify).
 */
const REQUIRED_FIREBASE_ENV = [
  'NEXT_PUBLIC_FIREBASE_API_KEY',
  'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN',
  'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
  'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET',
  'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
  'NEXT_PUBLIC_FIREBASE_APP_ID',
] as const;

type RequiredFirebaseEnv = (typeof REQUIRED_FIREBASE_ENV)[number];

function readFirebaseEnv(): Record<RequiredFirebaseEnv, string | undefined> {
  return {
    NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID:
      process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
}

/** Returns the names of required Firebase env vars that are empty/missing. */
export function getMissingFirebaseEnvVars(): RequiredFirebaseEnv[] {
  const env = readFirebaseEnv();
  return REQUIRED_FIREBASE_ENV.filter((key) => !env[key]?.trim());
}

/** True when all required Firebase web config values are present. */
export function isFirebaseConfigured(): boolean {
  return getMissingFirebaseEnvVars().length === 0;
}

export function getFirebaseConfigErrorMessage(): string {
  const missing = getMissingFirebaseEnvVars();
  if (missing.length === 0) {
    return '';
  }

  return (
    `Firebase is not configured. Missing: ${missing.join(', ')}. ` +
    'Add these NEXT_PUBLIC_FIREBASE_* variables to your local .env and to your host build environment (Netlify → Site settings → Environment variables), then rebuild.'
  );
}

type FirebaseServices = {
  app: FirebaseApp;
  db: Firestore;
  storage: FirebaseStorage;
  auth: Auth;
  functions: Functions;
};

let services: FirebaseServices | null = null;

/**
 * Lazily create Firebase services on first use.
 * Importing this module must never throw during `next build` / prerender.
 */
function getServices(): FirebaseServices {
  if (services) {
    return services;
  }

  if (!isFirebaseConfigured()) {
    throw new Error(getFirebaseConfigErrorMessage());
  }

  const env = readFirebaseEnv();
  const firebaseConfig = {
    apiKey: env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };

  const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

  services = {
    app,
    db: getFirestore(app),
    storage: getStorage(app),
    auth: getAuth(app),
    functions: getFunctions(app),
  };

  return services;
}

/** Real Firebase App instance (initialized on first call). */
export function getFirebaseApp(): FirebaseApp {
  return getServices().app;
}

/** Real Firestore instance for database reads/writes. */
export function getDb(): Firestore {
  return getServices().db;
}

/** Real Firebase Storage instance for file uploads. */
export function getFirebaseStorage(): FirebaseStorage {
  return getServices().storage;
}

/** Real Firebase Auth instance. */
export function getFirebaseAuth(): Auth {
  return getServices().auth;
}

/** Real Firebase Functions instance. */
export function getFirebaseFunctions(): Functions {
  return getServices().functions;
}
