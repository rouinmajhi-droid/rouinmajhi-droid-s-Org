/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

let dbInstance: any = null;
let authInstance: any = null;
let appInstance: any = null;
let isRealFirebase = false;

// Initialize Firebase only if we have a valid API Key provided
if (firebaseConfig && firebaseConfig.apiKey && firebaseConfig.apiKey !== "") {
  try {
    const apps = getApps();
    if (apps.length === 0) {
      appInstance = initializeApp(firebaseConfig);
    } else {
      appInstance = apps[0];
    }
    // CRITICAL: The app will break without this line
    dbInstance = getFirestore(appInstance, firebaseConfig.firestoreDatabaseId);
    authInstance = getAuth(appInstance);
    isRealFirebase = true;
    console.log('Firebase initialized successfully with real Firestore and Auth.');

    // Validate Connection to Firestore immediately on load
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(dbInstance, 'test', 'connection'));
        console.log("Firestore connection test passed.");
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration; standard client is offline.");
        }
      }
    };
    testConnection();
  } catch (error) {
    console.error('Failed to initialize Firebase dynamically:', error);
  }
}

const STORAGE_PREFIX = 'MODERN_PURPLE_SIM_';

export const getStoredItem = <T>(key: string, defaultValue: T): T => {
  try {
    const val = localStorage.getItem(STORAGE_PREFIX + key);
    if (val === null) return defaultValue;
    return JSON.parse(val) as T;
  } catch {
    return defaultValue;
  }
};

export const setStoredItem = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    // Trigger standard active storage event to notify other local hooks/contexts
    window.dispatchEvent(new Event('storage'));
  } catch (error) {
    console.error('Error saving simulator state', error);
  }
};

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: authInstance?.currentUser?.uid,
      email: authInstance?.currentUser?.email,
      emailVerified: authInstance?.currentUser?.emailVerified,
      isAnonymous: authInstance?.currentUser?.isAnonymous,
      tenantId: authInstance?.currentUser?.tenantId,
      providerInfo: authInstance?.currentUser?.providerData?.map((provider: any) => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export {
  appInstance as app,
  dbInstance as db,
  authInstance as auth,
  isRealFirebase
};
