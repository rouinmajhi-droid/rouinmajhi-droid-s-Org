/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

package com.purple.engine

import android.content.Context
import androidx.biometric.BiometricManager
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.util.concurrent.Executor

class BiometricAuthModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "BiometricAuthModule"

    @ReactMethod
    fun canAuthenticate(promise: Promise) {
        val biometricManager = BiometricManager.from(reactApplicationContext)
        val authenticators = BiometricManager.Authenticators.BIOMETRIC_STRONG or BiometricManager.Authenticators.DEVICE_CREDENTIAL
        
        when (biometricManager.canAuthenticate(authenticators)) {
            BiometricManager.BIOMETRIC_SUCCESS -> promise.resolve("SUCCESS")
            BiometricManager.BIOMETRIC_ERROR_NO_HARDWARE -> promise.resolve("NO_HARDWARE")
            BiometricManager.BIOMETRIC_ERROR_HW_UNAVAILABLE -> promise.resolve("HW_UNAVAILABLE")
            BiometricManager.BIOMETRIC_ERROR_NONE_ENROLLED -> promise.resolve("NONE_ENROLLED")
            else -> promise.resolve("UNSUPPORTED")
        }
    }

    @ReactMethod
    fun authenticateUser(title: String, subtitle: String, promise: Promise) {
        val currentActivity = currentActivity
        if (currentActivity == null || currentActivity !is FragmentActivity) {
            promise.reject("ACTIVITY_ERROR", "Current active context is not a FragmentActivity")
            return
        }

        currentActivity.runOnUiThread {
            try {
                val executor: Executor = ContextCompat.getMainExecutor(currentActivity)
                val biometricPrompt = BiometricPrompt(currentActivity, executor, object : BiometricPrompt.AuthenticationCallback() {
                    override fun onAuthenticationError(errorCode: Int, errString: CharSequence) {
                        super.onAuthenticationError(errorCode, errString)
                        promise.reject("AUTH_FAILED", "Biometric Authentication Error ($errorCode): $errString")
                    }

                    override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                        super.onAuthenticationSucceeded(result)
                        promise.resolve("SUCCESS")
                    }

                    override fun onAuthenticationFailed() {
                        super.onAuthenticationFailed()
                        // Keep open or trigger temporary warning. Trigger callback to JS for real-time tracking
                    }
                })

                val promptInfo = BiometricPrompt.PromptInfo.Builder()
                    .setTitle(title)
                    .setSubtitle(subtitle)
                    .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_STRONG or BiometricManager.Authenticators.DEVICE_CREDENTIAL)
                    .build()

                biometricPrompt.authenticate(promptInfo)
            } catch (e: Exception) {
                promise.reject("INIT_ERROR", "Failed to construct BiometricPrompt lifecycle", e)
            }
        }
    }
}
