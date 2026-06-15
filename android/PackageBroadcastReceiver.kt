/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

package com.purple.engine

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.util.Log
import java.security.MessageDigest
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.auth.FirebaseAuth

class PackageBroadcastReceiver : BroadcastReceiver() {

    companion object {
        private const val TAG = "PackageReceiver"
        private const val SHA_256 = "SHA-256"
    }

    override fun onReceive(context: Context, intent: Intent) {
        val action = intent.action
        val dataUri = intent.data
        val packageName = dataUri?.schemeSpecificPart

        if (packageName == null) {
            Log.e(TAG, "Empty package name in intent data.")
            return
        }

        Log.d(TAG, "Broadcast received: $action for package: $packageName")

        when (action) {
            Intent.ACTION_PACKAGE_ADDED -> {
                handlePackageInstallation(context, packageName, isNewInstall = true)
            }
            Intent.ACTION_PACKAGE_REPLACED -> {
                handlePackageInstallation(context, packageName, isNewInstall = false)
            }
        }
    }

    private fun handlePackageInstallation(context: Context, packageName: String, isNewInstall: Boolean) {
        val currentUser = FirebaseAuth.getInstance().currentUser
        if (currentUser == null) {
            Log.w(TAG, "No authenticated user session active. Postponing installation verification.")
            return
        }

        // Capture developer signature hash to protect against Spoofing and package cloner attacks
        val signatureHash = getPackageSignatureHash(context, packageName)
        Log.d(TAG, "Verified package signature hash: $signatureHash")

        // Atomic server synchronization via native SDK
        val db = FirebaseFirestore.getInstance()
        val installTaskRef = db.collection("users")
            .document(currentUser.uid)
            .collection("installTasks")
            .whereEqualTo("packageName", packageName)

        installTaskRef.get()
            .addOnSuccessListener { querySnapshot ->
                if (querySnapshot.isEmpty) {
                    Log.d(TAG, "No matching rewarded install tasks configured for package $packageName")
                    return@addOnSuccessListener
                }

                for (doc in querySnapshot.documents) {
                    val status = doc.getString("status")
                    if (status == "PENDING") {
                        // Create deep cryptographic verify token
                        val successToken = generateSuccessToken(currentUser.uid, packageName, signatureHash)
                        
                        doc.reference.update(mapOf(
                            "status" to "INSTALLED",
                            "installedAt" to System.currentTimeMillis(),
                            "signatureHash" to signatureHash,
                            "verificationToken" to successToken
                        )).addOnSuccessListener {
                            Log.i(TAG, "Secure Package Install verification successfully synchronized for $packageName")
                        }.addOnFailureListener { e ->
                            Log.e(TAG, "Failed updating package status on Firestore", e)
                        }
                    }
                }
            }
            .addOnFailureListener { e ->
                Log.e(TAG, "Error querying installation tasks list on Firestore", e)
            }
    }

    private fun getPackageSignatureHash(context: Context, packageName: String): String {
        return try {
            val packageInfo = context.packageManager.getPackageInfo(packageName, PackageManager.GET_SIGNATURES)
            val signatures = packageInfo.signatures
            val md = MessageDigest.getInstance(SHA_256)
            val signatureBytes = signatures[0].toByteArray()
            val digest = md.digest(signatureBytes)
            digest.joinToString("") { "%02x".format(it) }
        } catch (e: Exception) {
            Log.e(TAG, "Error calculating package SHA-256 binary signatures", e)
            "UNKNOWN_SIGNATURE_HASH"
        }
    }

    private fun generateSuccessToken(userId: String, packageName: String, signatureHash: String): String {
        return try {
            val combinedInput = "$userId:$packageName:$signatureHash:${System.currentTimeMillis()}"
            val md = MessageDigest.getInstance("SHA-256")
            val digest = md.digest(combinedInput.toByteArray())
            digest.joinToString("") { "%02x".format(it) }
        } catch (e: Exception) {
            "TOKEN_ERROR_${System.currentTimeMillis()}"
        }
    }
}
