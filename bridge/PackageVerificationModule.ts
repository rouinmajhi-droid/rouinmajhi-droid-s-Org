/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Dynamically reference React Native dependencies from global execution context when running inside a React Native Hermes/JSC environment,
// bypassing compile-time node_modules restrictions inside our web-hosted simulator workspace.
const getReactNativeGlobals = () => {
  if (typeof window !== 'undefined' && (window as any).reactNativeGlobals) {
    return (window as any).reactNativeGlobals;
  }
  return {
    NativeModules: {
      AntiCheatSecurityModule: null,
      BiometricAuthModule: null
    },
    Platform: {
      OS: 'web'
    }
  };
};

const { NativeModules, Platform } = getReactNativeGlobals();
const { AntiCheatSecurityModule, BiometricAuthModule } = NativeModules;

export interface HardwareCheckResult {
  isEmulator: boolean;
  isClonerSpace: boolean;
  hardwareFingerprint: string;
  clockTampered: boolean;
}

export type BiometricStatus = 'SUCCESS' | 'NO_HARDWARE' | 'HW_UNAVAILABLE' | 'NONE_ENROLLED' | 'UNSUPPORTED';

/**
 * Handles security checks against cheats, emulators, and clone engines.
 */
export const SecurityBridge = {
  runFullHardwareSecurityCheck: async (): Promise<HardwareCheckResult> => {
    if (Platform.OS !== 'android') {
      return {
        isEmulator: false,
        isClonerSpace: false,
        hardwareFingerprint: 'WEB_SIMULATOR_PLATFORM',
        clockTampered: false,
      };
    }
    try {
      return await AntiCheatSecurityModule.runFullHardwareSecurityCheck();
    } catch (e) {
      console.error('Failed to execute hardware integrity module', e);
      throw e;
    }
  }
};

/**
 * Handles biometric validation for transactions.
 */
export const BiometricBridge = {
  canAuthenticate: async (): Promise<BiometricStatus> => {
    if (Platform.OS !== 'android') {
      return 'SUCCESS'; // Safe web mock success mode
    }
    return await BiometricAuthModule.canAuthenticate();
  },

  authenticateUser: async (title: string, subtitle: string): Promise<boolean> => {
    if (Platform.OS !== 'android') {
      return true; // Auto-pass web sim after trigger
    }
    try {
      const result = await BiometricAuthModule.authenticateUser(title, subtitle);
      return result === 'SUCCESS';
    } catch {
      return false;
    }
  }
};
