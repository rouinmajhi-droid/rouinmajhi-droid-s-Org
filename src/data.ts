/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UserProfile, AppInstallTask, ScreenTimeTask, LevelUpTask, VideoTask, SecurityLog, AdConfiguration, RemoteConfiguration, NotificationItem, WalletTransaction } from './types';

export const INITIAL_USER: UserProfile = {
  uid: 'user_violet_99',
  email: 'rouinmajhi@gmail.com',
  displayName: 'Violet Explorer',
  coins: 4850,
  level: 4,
  experience: 720,
  createdAt: Date.now() - 30 * 24 * 60 * 60 * 1000, // 30 days ago
  lastDailyCheckin: Date.now() - 24 * 60 * 60 * 1000, // Yesterday
  dailyCheckinStreak: 3,
  isBanned: false,
  cheatScore: 12,
  biometricsEnabled: true,
  virtualDeviceDetected: false,
  clonerDetected: false,
  hardwareFingerprint: 'FW-89X-V9-ARM64',
  sha256VerificationHash: '8f435ba90e8c89ffb57e70876aa8c2918663806a72e8bc803e0591e6b3eb72c0'
};

export const INITIAL_ADMIN_USERS: UserProfile[] = [
  {
    uid: 'user_violet_99',
    email: 'rouinmajhi@gmail.com',
    displayName: 'Violet Explorer',
    coins: 4850,
    level: 4,
    experience: 720,
    createdAt: Date.now() - 30 * 24 * 60 * 60 * 1000,
    lastDailyCheckin: Date.now() - 24 * 60 * 60 * 1000,
    dailyCheckinStreak: 3,
    isBanned: false,
    cheatScore: 12,
    biometricsEnabled: true,
    virtualDeviceDetected: false,
    clonerDetected: false,
    hardwareFingerprint: 'FW-89X-V9-ARM64'
  },
  {
    uid: 'user_shadow_34',
    email: 'guest.pro@cloud.com',
    displayName: 'Guest Pro',
    coins: 1540,
    level: 2,
    experience: 230,
    createdAt: Date.now() - 10 * 24 * 60 * 60 * 1000,
    lastDailyCheckin: null,
    dailyCheckinStreak: 0,
    isBanned: false,
    cheatScore: 0,
    biometricsEnabled: false,
    virtualDeviceDetected: false,
    clonerDetected: false,
    hardwareFingerprint: 'XMY-89-G8'
  },
  {
    uid: 'user_cheater_66',
    email: 'root_sandbox@malicious.xyz',
    displayName: 'Root Malicious',
    coins: 99990,
    level: 99,
    experience: 99999,
    createdAt: Date.now() - 2 * 24 * 60 * 60 * 1000,
    lastDailyCheckin: Date.now(),
    dailyCheckinStreak: 12,
    isBanned: true,
    cheatScore: 95,
    biometricsEnabled: false,
    virtualDeviceDetected: true,
    clonerDetected: true,
    hardwareFingerprint: 'EMU_X86_64_SANDBOX'
  }
];

export const INITIAL_APP_INSTALL_TASKS: AppInstallTask[] = [
  {
    id: 'install_spotify',
    title: 'Install Spotify Lite',
    packageName: 'com.spotify.lite',
    coinReward: 250,
    status: 'PENDING',
    icon: 'Radio',
    description: 'Install Spotify Lite from Play Store, open it for 30 seconds to capture the verification broadcast.'
  },
  {
    id: 'install_duolingo',
    title: 'Install Duolingo',
    packageName: 'com.duolingo',
    coinReward: 400,
    status: 'PENDING',
    icon: 'GraduationCap',
    description: 'Download the Duolingo language learning helper. Securely verified via background tracker service.'
  },
  {
    id: 'install_telegram',
    title: 'Install Telegram Messenger',
    packageName: 'org.telegram.messenger',
    coinReward: 300,
    status: 'PENDING',
    icon: 'Send',
    description: 'Build your messaging channel. Requires standard installation verification.'
  }
];

export const INITIAL_SCREEN_TIME_TASKS: ScreenTimeTask[] = [
  {
    id: 'screen_spotify',
    title: 'Spotify Chill Playback',
    packageName: 'com.spotify.lite',
    requiredMinutes: 5,
    progressMinutes: 0.8,
    coinReward: 150,
    status: 'IN_PROGRESS',
    icon: 'Play'
  },
  {
    id: 'screen_duolingo',
    title: 'Daily Language Target',
    packageName: 'com.duolingo',
    requiredMinutes: 10,
    progressMinutes: 0.0,
    coinReward: 350,
    status: 'IN_PROGRESS',
    icon: 'Flame'
  }
];

export const INITIAL_LEVEL_UP_TASKS: LevelUpTask[] = [
  {
    id: 'level_game_clash',
    title: 'Reach TownHall Tier 3',
    packageName: 'com.supercell.clashofclans',
    targetLevel: 3,
    currentLevel: 1,
    coinReward: 1200,
    status: 'IN_PROGRESS',
    icon: 'Sword'
  },
  {
    id: 'level_duolingo_level',
    title: 'Pass Spanish Lesson Level 2',
    packageName: 'com.duolingo',
    targetLevel: 2,
    currentLevel: 1,
    coinReward: 500,
    status: 'IN_PROGRESS',
    icon: 'Award'
  }
];

export const INITIAL_VIDEO_TASKS: VideoTask[] = [
  {
    id: 'video_intro',
    title: 'Modern Purple App Intro Tour',
    youtubeId: 'dQw4w9WgXcQ', // Rickroll placeholder
    durationSeconds: 120,
    progressSeconds: 0,
    coinReward: 80,
    status: 'PENDING',
    thumbnailUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=60'
  },
  {
    id: 'video_crypto_basics',
    title: 'Secure Mobile Wallets Guide',
    youtubeId: 'Z9pWphvU_N8',
    durationSeconds: 180,
    progressSeconds: 0,
    coinReward: 150,
    status: 'PENDING',
    thumbnailUrl: 'https://images.unsplash.com/photo-1621761191319-c6fb62004040?w=400&auto=format&fit=crop&q=60'
  }
];

export const INITIAL_SECURITY_LOGS: SecurityLog[] = [
  {
    id: 'sec_01',
    userId: 'user_cheater_66',
    userEmail: 'root_sandbox@malicious.xyz',
    type: 'EMULATOR_DETECTED',
    severity: 'HIGH',
    timestamp: Date.now() - 4 * 3600 * 1000,
    details: 'Virtual CPU QEMU detected during runtime loop analysis.',
    deviceFingerprint: 'x86_google_sdk_emu_32'
  },
  {
    id: 'sec_02',
    userId: 'user_cheater_66',
    userEmail: 'root_sandbox@malicious.xyz',
    type: 'CLONER_APP_DETECTED',
    severity: 'HIGH',
    timestamp: Date.now() - 2 * 3600 * 1000,
    details: 'Multiple concurrent storage paths mapping to com.parallel.space cloner environment.',
    deviceFingerprint: 'EMU_X86_64_SANDBOX'
  },
  {
    id: 'sec_03',
    userId: 'user_violet_99',
    userEmail: 'rouinmajhi@gmail.com',
    type: 'MULTIPLE_ACCOUNTS',
    severity: 'LOW',
    timestamp: Date.now() - 24 * 3600 * 1000,
    details: 'Secondary credential check shared active hardware ID FW-89X-V9-ARM64.',
    deviceFingerprint: 'FW-89X-V9-ARM64'
  }
];

export const INITIAL_AD_CONFIG: AdConfiguration = {
  appLovinSdkKey: 'max_sdk_key_purple_88a91c28f090b3',
  googleAdManagerUnitId: '/1234/purple_rewarded_interstitial',
  rewardedCoinsAmount: 50,
  dailyLimit: 20,
  clicksCount: 45,
  impressionsCount: 820,
  estimatedRevenue: 12.45
};

export const INITIAL_REMOTE_CONFIG: RemoteConfiguration = {
  coinMultiplier: 1.0,
  antiCheatEnabled: true,
  googlePlayIntegrityMode: 'STRICT',
  biometricWithdrawalRequired: true,
  adMediationProvider: 'HYBRID',
  luckySpinCooldownHours: 4,
  scratchCooldownHours: 2,
  maintenanceMode: false
};

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif_01',
    title: 'Daily Streak Unlocked',
    body: 'You checked in 3 days in a row! 50 Coins credited.',
    timestamp: Date.now() - 3600 * 1000,
    read: false,
    type: 'REWARD'
  },
  {
    id: 'notif_02',
    title: 'Google Play Integrity Status',
    body: 'Your device passed validation MEETS_STRONG_INTEGRITY.',
    timestamp: Date.now() - 6 * 3600 * 1000,
    read: true,
    type: 'INFO'
  },
  {
    id: 'notif_03',
    title: 'Biometrics Configured',
    body: 'Biometric authorization is active for instant transaction withdrawals.',
    timestamp: Date.now() - 48 * 3600 * 1000,
    read: true,
    type: 'SYSTEM'
  }
];

export const INITIAL_TRANSACTIONS: WalletTransaction[] = [
  {
    id: 'tx_01',
    userId: 'user_violet_99',
    amountCoins: 2000,
    amountUsd: 2.00,
    paymentMethod: 'PAYPAL',
    recipientAddress: 'rouinmajhi@gmail.com',
    status: 'COMPLETED',
    timestamp: Date.now() - 5 * 24 * 3600 * 1000
  },
  {
    id: 'tx_02',
    userId: 'user_violet_99',
    amountCoins: 5000,
    amountUsd: 5.00,
    paymentMethod: 'CRYPTO',
    recipientAddress: '0x71C...43D9',
    status: 'PENDING',
    timestamp: Date.now() - 4 * 3600 * 1000
  }
];
