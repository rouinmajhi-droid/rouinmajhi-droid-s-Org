/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

package com.purple.engine

import android.app.Service
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.Intent
import android.os.IBinder
import android.util.Log
import kotlinx.coroutines.*
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.auth.FirebaseAuth
import java.util.Calendar

class UsageStatsTrackerService : Service() {

    companion object {
        private const val TAG = "UsageStatsService"
        private const val MONITOR_INTERVAL_MS = 30000L // 30 Seconds frequency
    }

    private val serviceJob = Job()
    private val serviceScope = CoroutineScope(Dispatchers.Default + serviceJob)
    private var isTracking = false

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        Log.i(TAG, "UsageStatsTrackerService initiated.")
        if (!isTracking) {
            isTracking = true
            startMonitoringLoop()
        }
        return START_STICKY;
    }

    private fun startMonitoringLoop() {
        serviceScope.launch {
            while (isActive) {
                try {
                    val activeApp = getForegroundAppPackage(applicationContext)
                    if (activeApp != null) {
                        Log.d(TAG, "Active App detected in foreground: $activeApp")
                        synchronizeActiveUsageMinutes(activeApp, 0.5) // 0.5 min increment each cycle
                    }
                } catch (e: Exception) {
                    Log.e(TAG, "Error inside active tracking loop", e)
                }
                delay(MONITOR_INTERVAL_MS)
            }
        }
    }

    private fun getForegroundAppPackage(context: Context): String? {
        val usageStatsManager = context.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
        val time = System.currentTimeMillis()
        val stats = usageStatsManager.queryUsageStats(
            UsageStatsManager.INTERVAL_DAILY,
            time - MONITOR_INTERVAL_MS * 2,
            time
        )
        if (stats != null && stats.isNotEmpty()) {
            val sortedStats = stats.sortedByDescending { it.lastTimeUsed }
            return sortedStats[0].packageName
        }
        return null
    }

    private suspend fun synchronizeActiveUsageMinutes(packageName: String, minutes: Double) {
        val currentUser = FirebaseAuth.getInstance().currentUser ?: return
        val db = FirebaseFirestore.getInstance()

        val screenTasksRef = db.collection("users")
            .document(currentUser.uid)
            .collection("screenTimeTasks")
            .whereEqualTo("packageName", packageName)

        withContext(Dispatchers.IO) {
            screenTasksRef.get()
                .addOnSuccessListener { querySnapshot ->
                    if (querySnapshot.isEmpty) return@addOnSuccessListener

                    for (doc in querySnapshot.documents) {
                        val currentProgress = doc.getDouble("progressMinutes") ?: 0.0
                        val requiredMinutes = doc.getDouble("requiredMinutes") ?: 10.0
                        val newProgress = currentProgress + minutes

                        val updateData = mutableMapOf<String, Any>(
                            "progressMinutes" to newProgress,
                            "lastUpdated" to System.currentTimeMillis()
                        )

                        if (newProgress >= requiredMinutes && doc.getString("status") == "IN_PROGRESS") {
                            updateData["status"] = "COMPLETED"
                            updateData["completedAt"] = System.currentTimeMillis()
                            Log.i(TAG, "Milestone target completed for $packageName. Claim unlocked.")
                        }

                        doc.reference.update(updateData)
                    }
                }
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        serviceJob.cancel()
        isTracking = false
        Log.i(TAG, "UsageStatsTrackerService destroyed and background jobs disposed.")
    }
}
