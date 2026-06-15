/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { db, isRealFirebase, handleFirestoreError, OperationType } from './firebase';
import { doc, setDoc, updateDoc, deleteDoc, getDoc } from 'firebase/firestore';
import { UserProfile, AppInstallTask, ScreenTimeTask, LevelUpTask, VideoTask, SecurityLog, AdConfiguration, WalletTransaction } from './types';

export const syncUserProfile = async (user: UserProfile) => {
  if (!isRealFirebase || !db) return;
  const path = `users/${user.uid}`;
  try {
    await setDoc(doc(db, 'users', user.uid), user, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
};

export const syncAppInstallTask = async (userId: string, task: AppInstallTask) => {
  if (!isRealFirebase || !db) return;
  const path = `users/${userId}/installTasks/${task.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'installTasks', task.id), task, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
};

export const deleteAppInstallTask = async (userId: string, taskId: string) => {
  if (!isRealFirebase || !db) return;
  const path = `users/${userId}/installTasks/${taskId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'installTasks', taskId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
};

export const syncScreenTimeTask = async (userId: string, task: ScreenTimeTask) => {
  if (!isRealFirebase || !db) return;
  const path = `users/${userId}/screenTimeTasks/${task.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'screenTimeTasks', task.id), task, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
};

export const deleteScreenTimeTask = async (userId: string, taskId: string) => {
  if (!isRealFirebase || !db) return;
  const path = `users/${userId}/screenTimeTasks/${taskId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'screenTimeTasks', taskId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
};

export const syncLevelUpTask = async (userId: string, task: LevelUpTask) => {
  if (!isRealFirebase || !db) return;
  const path = `users/${userId}/levelUpTasks/${task.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'levelUpTasks', task.id), task, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
};

export const deleteLevelUpTask = async (userId: string, taskId: string) => {
  if (!isRealFirebase || !db) return;
  const path = `users/${userId}/levelUpTasks/${taskId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'levelUpTasks', taskId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
};

export const syncVideoTask = async (userId: string, task: VideoTask) => {
  if (!isRealFirebase || !db) return;
  const path = `users/${userId}/videoTasks/${task.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'videoTasks', task.id), task, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
};

export const deleteVideoTask = async (userId: string, taskId: string) => {
  if (!isRealFirebase || !db) return;
  const path = `users/${userId}/videoTasks/${taskId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'videoTasks', taskId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
};

export const syncSecurityLog = async (log: SecurityLog) => {
  if (!isRealFirebase || !db) return;
  const path = `securityLogs/${log.id}`;
  try {
    await setDoc(doc(db, 'securityLogs', log.id), log);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
};

export const deleteSecurityLog = async (logId: string) => {
  if (!isRealFirebase || !db) return;
  const path = `securityLogs/${logId}`;
  try {
    await deleteDoc(doc(db, 'securityLogs', logId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
};

export const syncAdConfiguration = async (config: AdConfiguration) => {
  if (!isRealFirebase || !db) return;
  const path = 'adMediation/config';
  try {
    await setDoc(doc(db, 'adMediation', 'config'), config, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
};

export const syncWalletTransaction = async (tx: WalletTransaction) => {
  if (!isRealFirebase || !db) return;
  const path = `transactions/${tx.id}`;
  try {
    await setDoc(doc(db, 'transactions', tx.id), tx, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
};

export const deleteWalletTransaction = async (txId: string) => {
  if (!isRealFirebase || !db) return;
  const path = `transactions/${txId}`;
  try {
    await deleteDoc(doc(db, 'transactions', txId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
};

/**
 * Perform a full initial database seed or sync fetch
 */
export const fetchOrSeedRemoteData = async (initials: {
  user: UserProfile;
  adConfig: AdConfiguration;
}) => {
  if (!isRealFirebase || !db) return null;
  try {
    // Try to load user profile
    const userDocRef = doc(db, 'users', initials.user.uid);
    const userDoc = await getDoc(userDocRef);
    let finalUser = initials.user;

    if (userDoc.exists()) {
      finalUser = userDoc.data() as UserProfile;
    } else {
      // Seed user doc on first boot
      await setDoc(userDocRef, initials.user);
    }

    // Try to load AdConfig
    const adDocRef = doc(db, 'adMediation', 'config');
    const adDoc = await getDoc(adDocRef);
    let finalAd = initials.adConfig;

    if (adDoc.exists()) {
      finalAd = adDoc.data() as AdConfiguration;
    } else {
      await setDoc(adDocRef, initials.adConfig);
    }

    return { user: finalUser, adConfig: finalAd };
  } catch (error) {
    console.error("Failed to fetch or seed firebase, falling back to local:", error);
    return null;
  }
};
