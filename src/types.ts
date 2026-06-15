/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  coins: number;
  level: number;
  experience: number;
  createdAt: number;
  lastDailyCheckin: number | null;
  dailyCheckinStreak: number;
  isBanned: boolean;
  cheatScore: number; // calculated based on alerts
  biometricsEnabled: boolean;
  virtualDeviceDetected: boolean;
  clonerDetected: boolean;
  hardwareFingerprint: string;
  sha256VerificationHash?: string;
}

export type TaskType = 'APP_INSTALL' | 'SCREEN_TIME' | 'LEVEL_UP' | 'VIDEO_TASK';

export interface AppInstallTask {
  id: string;
  title: string;
  packageName: string;
  coinReward: number;
  status: 'PENDING' | 'INSTALLED' | 'VERIFIED' | 'CLAIMED';
  icon: string;
  description: string;
}

export interface ScreenTimeTask {
  id: string;
  title: string;
  packageName: string;
  requiredMinutes: number;
  progressMinutes: number;
  coinReward: number;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'CLAIMED';
  icon: string;
}

export interface LevelUpTask {
  id: string;
  title: string;
  packageName: string;
  targetLevel: number;
  currentLevel: number;
  coinReward: number;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'CLAIMED';
  icon: string;
}

export interface VideoTask {
  id: string;
  title: string;
  youtubeId: string;
  durationSeconds: number;
  progressSeconds: number;
  coinReward: number;
  status: 'PENDING' | 'WATCHING' | 'COMPLETED' | 'CLAIMED';
  thumbnailUrl: string;
}

export interface SecurityLog {
  id: string;
  userId: string;
  userEmail: string;
  type: 'PLAY_INTEGRITY_FAIL' | 'CLOCK_TAMPERING_DETECTED' | 'CLONER_APP_DETECTED' | 'EMULATOR_DETECTED' | 'MULTIPLE_ACCOUNTS';
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  timestamp: number;
  details: string;
  deviceFingerprint: string;
}

export interface AdConfiguration {
  appLovinSdkKey: string;
  googleAdManagerUnitId: string;
  rewardedCoinsAmount: number;
  dailyLimit: number;
  clicksCount: number;
  impressionsCount: number;
  estimatedRevenue: number; // Mock calculated value
}

export interface RemoteConfiguration {
  coinMultiplier: number;
  antiCheatEnabled: boolean;
  googlePlayIntegrityMode: 'STRICT' | 'LAX' | 'DISABLED';
  biometricWithdrawalRequired: boolean;
  adMediationProvider: 'APPLOVIN' | 'GOOGLE_ADMGR' | 'HYBRID';
  luckySpinCooldownHours: number;
  scratchCooldownHours: number;
  maintenanceMode: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  timestamp: number;
  read: boolean;
  type: 'REWARD' | 'SECURITY' | 'SYSTEM' | 'INFO';
}

export interface WalletTransaction {
  id: string;
  userId: string;
  amountCoins: number;
  amountUsd: number;
  paymentMethod: 'PAYPAL' | 'PIX' | 'GIFT_CARD' | 'CRYPTO';
  recipientAddress: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'REJECTED';
  timestamp: number;
}
