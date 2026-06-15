/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Smartphone, ShieldAlert, Cpu, Terminal, Sliders, Play, Plus, Trash, Search,
  Check, X, Ban, UserCheck, RefreshCw, Sun, Moon, Info, LayoutDashboard, Database, HelpCircle
} from 'lucide-react';
import UserPanel from './components/UserPanel';
import AdminPanel from './components/AdminPanel';
import { getStoredItem, setStoredItem, isRealFirebase } from './firebase';
import { 
  INITIAL_USER, INITIAL_ADMIN_USERS, INITIAL_APP_INSTALL_TASKS, 
  INITIAL_SCREEN_TIME_TASKS, INITIAL_LEVEL_UP_TASKS, INITIAL_VIDEO_TASKS, 
  INITIAL_SECURITY_LOGS, INITIAL_AD_CONFIG, INITIAL_REMOTE_CONFIG, 
  INITIAL_NOTIFICATIONS, INITIAL_TRANSACTIONS 
} from './data';
import { 
  fetchOrSeedRemoteData, syncUserProfile, syncAppInstallTask, 
  syncScreenTimeTask, syncLevelUpTask, syncVideoTask, 
  syncSecurityLog, syncAdConfiguration, syncWalletTransaction 
} from './firebaseSync';
import { UserProfile, AppInstallTask, ScreenTimeTask, LevelUpTask, VideoTask, SecurityLog, AdConfiguration, RemoteConfiguration, NotificationItem, WalletTransaction } from './types';

export default function App() {
  // Global View Configuration state
  const [viewMode, setViewMode] = useState<'both' | 'user_only' | 'admin_only'>('both');
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>('dark');

  // Coordinated persistence state hooks
  const [user, setUser] = useState<UserProfile>(() => getStoredItem('user', INITIAL_USER));
  const [userList, setUserList] = useState<UserProfile[]>(() => getStoredItem('userList', INITIAL_ADMIN_USERS));
  const [appInstalls, setAppInstalls] = useState<AppInstallTask[]>(() => getStoredItem('appInstalls', INITIAL_APP_INSTALL_TASKS));
  const [screenTimeTasks, setScreenTimeTasks] = useState<ScreenTimeTask[]>(() => getStoredItem('screenTimeTasks', INITIAL_SCREEN_TIME_TASKS));
  const [levelTasks, setLevelTasks] = useState<LevelUpTask[]>(() => getStoredItem('levelTasks', INITIAL_LEVEL_UP_TASKS));
  const [videoTasks, setVideoTasks] = useState<VideoTask[]>(() => getStoredItem('videoTasks', INITIAL_VIDEO_TASKS));
  const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>(() => getStoredItem('securityLogs', INITIAL_SECURITY_LOGS));
  const [adConfig, setAdConfig] = useState<AdConfiguration>(() => getStoredItem('adConfig', INITIAL_AD_CONFIG));
  const [remoteConfig, setRemoteConfig] = useState<RemoteConfiguration>(() => getStoredItem('remoteConfig', INITIAL_REMOTE_CONFIG));
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => getStoredItem('notifications', INITIAL_NOTIFICATIONS));
  const [transactions, setTransactions] = useState<WalletTransaction[]>(() => getStoredItem('transactions', INITIAL_TRANSACTIONS));

  // Auto-sync state adjustments to localStorage and Firestore
  useEffect(() => {
    if (isRealFirebase) {
      const initLocalWithFirestore = async () => {
        try {
          const remote = await fetchOrSeedRemoteData({ user: INITIAL_USER, adConfig: INITIAL_AD_CONFIG });
          if (remote) {
            setUser(remote.user);
            setAdConfig(remote.adConfig);
            console.log("Synchronized initial session with cloud Firestore successfully.");
          }
        } catch (error) {
          console.error("Firestore initialization sync bypassed:", error);
        }
      };
      initLocalWithFirestore();
    }
  }, []);

  useEffect(() => { 
    setStoredItem('user', user); 
    if (isRealFirebase) {
      syncUserProfile(user);
    }
  }, [user]);

  useEffect(() => { 
    setStoredItem('userList', userList); 
  }, [userList]);

  useEffect(() => { 
    setStoredItem('appInstalls', appInstalls); 
    if (isRealFirebase) {
      appInstalls.forEach(task => {
        syncAppInstallTask(user.uid, task);
      });
    }
  }, [appInstalls, user.uid]);

  useEffect(() => { 
    setStoredItem('screenTimeTasks', screenTimeTasks); 
    if (isRealFirebase) {
      screenTimeTasks.forEach(task => {
        syncScreenTimeTask(user.uid, task);
      });
    }
  }, [screenTimeTasks, user.uid]);

  useEffect(() => { 
    setStoredItem('levelTasks', levelTasks); 
    if (isRealFirebase) {
      levelTasks.forEach(task => {
        syncLevelUpTask(user.uid, task);
      });
    }
  }, [levelTasks, user.uid]);

  useEffect(() => { 
    setStoredItem('videoTasks', videoTasks); 
    if (isRealFirebase) {
      videoTasks.forEach(task => {
        syncVideoTask(user.uid, task);
      });
    }
  }, [videoTasks, user.uid]);

  useEffect(() => { 
    setStoredItem('securityLogs', securityLogs); 
    if (isRealFirebase) {
      securityLogs.forEach(log => {
        syncSecurityLog(log);
      });
    }
  }, [securityLogs]);

  useEffect(() => { 
    setStoredItem('adConfig', adConfig); 
    if (isRealFirebase) {
      syncAdConfiguration(adConfig);
    }
  }, [adConfig]);

  useEffect(() => { 
    setStoredItem('remoteConfig', remoteConfig); 
  }, [remoteConfig]);

  useEffect(() => { 
    setStoredItem('notifications', notifications); 
  }, [notifications]);

  useEffect(() => { 
    setStoredItem('transactions', transactions); 
    if (isRealFirebase) {
      transactions.forEach(tx => {
        syncWalletTransaction(tx);
      });
    }
  }, [transactions]);

  // Sync core primary user profile changes back into our admin lists for real-time cohesion
  const updateUser = (updated: Partial<UserProfile>) => {
    setUser(prev => {
      const next = { ...prev, ...updated };
      // Sync admin list
      updateUserInList(prev.uid, next);
      return next;
    });
  };

  const updateUserInList = (uid: string, updated: Partial<UserProfile>) => {
    setUserList(prev => {
      const nextList = prev.map(u => u.uid === uid ? { ...u, ...updated } : u);
      // If we updated current active user, sync parent too
      if (uid === user.uid) {
        const found = nextList.find(x => x.uid === uid);
        if (found) {
          // Prevent infinite loops by comparing keys simply
          if (JSON.stringify(found) !== JSON.stringify(user)) {
            setUser(found);
          }
        }
      }
      return nextList;
    });
  };

  // Activity logger helpers
  const addActivityLog = (details: string, type: string) => {
    console.log(`Activity logged [${type}]: ${details}`);
    // Optional: push notifications for user updates
  };

  // Secure Integrity Breach Trigger and Security Log sink callback
  const triggerSecurityBreach = (type: 'PLAY_INTEGRITY_FAIL' | 'CLOCK_TAMPERING_DETECTED' | 'CLONER_APP_DETECTED' | 'EMULATOR_DETECTED') => {
    // Generate secure logs
    const newLog: SecurityLog = {
      id: 'alert_sec_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      userId: user.uid,
      userEmail: user.email,
      type,
      severity: 'HIGH',
      timestamp: Date.now(),
      details: type === 'EMULATOR_DETECTED' ? 'Virtual CPU instance detected. Hook actions blocked.' : 
               type === 'CLONER_APP_DETECTED' ? 'Alternative storage mapping detected. Sandbox clash logged.' : 
               'Google Play Integrity mismatch. Strong attestation failed.',
      deviceFingerprint: user.hardwareFingerprint
    };

    setSecurityLogs(prev => [newLog, ...prev]);

    // Update cheat scores
    setUser(curr => {
      const nextCheat = Math.min(100, curr.cheatScore + 30);
      const isBanned = nextCheat >= 90;
      const next = { ...curr, cheatScore: nextCheat, isBanned };

      // Push notification trigger
      const newNotif: NotificationItem = {
        id: 'sec_not_' + Date.now(),
        title: 'Security Alert Triggered! 🚨',
        body: `System flagged anomalous actions: [${type}]. Fraud score upgraded.`,
        timestamp: Date.now(),
        read: false,
        type: 'SECURITY'
      };
      setNotifications(prev => [newNotif, ...prev]);

      updateUserInList(curr.uid, next);
      return next;
    });
  };

  // Clear simulated database to reset seed state
  const handleResetSimulator = () => {
    if (confirm('Are you sure you want to reset the entire database cache back to clean initial states?')) {
      localStorage.clear();
      setUser(INITIAL_USER);
      setUserList(INITIAL_ADMIN_USERS);
      setAppInstalls(INITIAL_APP_INSTALL_TASKS);
      setScreenTimeTasks(INITIAL_SCREEN_TIME_TASKS);
      setLevelTasks(INITIAL_LEVEL_UP_TASKS);
      setVideoTasks(INITIAL_VIDEO_TASKS);
      setSecurityLogs(INITIAL_SECURITY_LOGS);
      setAdConfig(INITIAL_AD_CONFIG);
      setRemoteConfig(INITIAL_REMOTE_CONFIG);
      setNotifications(INITIAL_NOTIFICATIONS);
      setTransactions(INITIAL_TRANSACTIONS);
      alert('Simulated Database state refreshed successfully.');
    }
  };

  return (
    <div className={`min-h-screen font-sans ${themeMode === 'dark' ? 'bg-[#080516] text-[#f1eefd]' : 'bg-[#f7f4fc] text-[#1f1a30]'} transition-colors duration-300 flex flex-col`} id="main-view-wrapper">
      
      {/* Top Navigation Control bar */}
      <header className={`px-6 py-4 border-b shrink-0 flex flex-col md:flex-row items-center justify-between gap-4 ${themeMode === 'dark' ? 'border-purple-500/10 bg-[#0e0a22]/80' : 'border-purple-500/15 bg-white/75'} backdrop-blur select-none`}>
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-purple-600 shadow-[0_0_12px_rgba(147,51,234,0.4)]">
            <Cpu className="w-5 h-5 text-white animate-spin-slow" />
          </div>
          <div>
            <h2 className="text-sm font-black tracking-wider text-purple-500 font-mono">PURPLE_ENGINE</h2>
            <p className="text-[10px] text-purple-400 font-mono uppercase tracking-widest">Active Simulation Deck</p>
          </div>
        </div>

        {/* View togglers & Themes changer */}
        <div className="flex flex-wrap items-center gap-3">
          
          <div className={`p-1 rounded-2xl flex border text-xs leading-none ${themeMode === 'dark' ? 'bg-purple-950/40 border-purple-500/10' : 'bg-purple-100/50 border-purple-500/20'}`} id="view-mode-selector">
            {[
              { id: 'both' as const, label: 'Split Workspace' },
              { id: 'user_only' as const, label: 'User Terminal' },
              { id: 'admin_only' as const, label: 'Admin Deck' }
            ].map(v => (
              <button
                key={v.id}
                onClick={() => setViewMode(v.id)}
                className={`px-3 py-1.5 rounded-xl font-bold transition ${
                  viewMode === v.id 
                    ? 'bg-purple-600 text-white font-semibold shadow-md' 
                    : 'text-purple-400 hover:text-purple-300'
                }`}
                id={`btn-select-view-${v.id}`}
              >
                {v.label}
              </button>
            ))}
          </div>

          <button 
            onClick={() => setThemeMode(themeMode === 'dark' ? 'light' : 'dark')}
            className={`p-2.5 rounded-xl border transition ${
              themeMode === 'dark' ? 'bg-purple-950/40 border-purple-500/10 text-amber-300 hover:bg-purple-900/40' : 'bg-purple-100/65 border-purple-500/20 text-purple-700 hover:bg-purple-200/50'
            }`}
            title="Toggle theme"
            id="theme-toggle-button"
          >
            {themeMode === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button 
            onClick={handleResetSimulator}
            className={`p-2 rounded-xl text-xs font-mono font-bold flex items-center border transition ${
              themeMode === 'dark' 
                ? 'bg-red-950/40 border-red-500/20 text-red-300 hover:bg-red-950/70' 
                : 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100'
            }`}
            id="reset-simulation-persistent-state"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1" /> Reset DB State
          </button>

        </div>
      </header>

      {/* Primary Layout view */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-6 flex flex-col md:flex-row gap-6 items-stretch overflow-hidden min-h-0">
        
        {/* VIRTUAL MOBILE PHONE: USER TERMINAL PANEL */}
        {viewMode !== 'admin_only' && (
          <div className="w-full md:w-auto shrink-0 flex flex-col justify-start py-2">
            <UserPanel 
              user={user}
              updateUser={updateUser}
              appInstalls={appInstalls}
              updateAppInstalls={setAppInstalls}
              screenTimeTasks={screenTimeTasks}
              updateScreenTimeTasks={setScreenTimeTasks}
              levelTasks={levelTasks}
              updateLevelTasks={setLevelTasks}
              videoTasks={videoTasks}
              updateVideoTasks={setVideoTasks}
              notifications={notifications}
              setNotifications={setNotifications}
              transactions={transactions}
              setTransactions={setTransactions}
              remoteConfig={remoteConfig}
              addActivityLog={addActivityLog}
              triggerSecurityBreach={triggerSecurityBreach}
            />
          </div>
        )}

        {/* CORE OPERATOR ADMIN CONSOLE */}
        {viewMode !== 'user_only' && (
          <div className="flex-1 min-h-[500px]">
            <AdminPanel 
              userList={userList}
              updateUserInList={updateUserInList}
              appInstalls={appInstalls}
              updateAppInstalls={setAppInstalls}
              screenTimeTasks={screenTimeTasks}
              updateScreenTimeTasks={setScreenTimeTasks}
              levelTasks={levelTasks}
              updateLevelTasks={setLevelTasks}
              videoTasks={videoTasks}
              updateVideoTasks={setVideoTasks}
              securityLogs={securityLogs}
              setSecurityLogs={setSecurityLogs}
              transactions={transactions}
              setTransactions={setTransactions}
              adConfig={adConfig}
              setAdConfig={setAdConfig}
              remoteConfig={remoteConfig}
              setRemoteConfig={setRemoteConfig}
            />
          </div>
        )}

      </main>

      {/* Floating Info alert at bottom */}
      <footer className="shrink-0 py-2.5 px-6 border-t border-purple-500/5 text-center text-[10px] text-purple-400 font-mono flex flex-wrap justify-center items-center gap-2">
        <span>com.purple.engine v1.2.0 • Secured under Android Keystore and Google Play Integrity API specs.</span>
        <span className="hidden md:inline">•</span>
        <span className="flex items-center text-[10px] text-purple-300/80 bg-purple-950/30 border border-purple-500/10 px-2 py-0.5 rounded-full">
          <Info className="w-3.5 h-3.5 mr-1 text-purple-400" /> Changes sync immediately across user and admin modules.
        </span>
      </footer>
    </div>
  );
}
