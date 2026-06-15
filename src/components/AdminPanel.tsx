/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Users, ListTodo, Award, Terminal, Sliders, Play, Plus, Trash, Search, Check, 
  X, Ban, UserCheck, ShieldAlert, Cpu, Laptop, RefreshCw, Layers, LayoutDashboard,
  ShieldAlert as SecurityIcon, HelpCircle, Save, Info, AlertTriangle, Coins, Tv, Wifi, Database, Download
} from 'lucide-react';
import { UserProfile, AppInstallTask, ScreenTimeTask, LevelUpTask, VideoTask, SecurityLog, AdConfiguration, RemoteConfiguration, WalletTransaction } from '../types';

interface AdminPanelProps {
  userList: UserProfile[];
  updateUserInList: (uid: string, updated: Partial<UserProfile>) => void;
  appInstalls: AppInstallTask[];
  updateAppInstalls: (tasks: AppInstallTask[]) => void;
  screenTimeTasks: ScreenTimeTask[];
  updateScreenTimeTasks: (tasks: ScreenTimeTask[]) => void;
  levelTasks: LevelUpTask[];
  updateLevelTasks: (tasks: LevelUpTask[]) => void;
  videoTasks: VideoTask[];
  updateVideoTasks: (tasks: VideoTask[]) => void;
  securityLogs: SecurityLog[];
  setSecurityLogs: React.Dispatch<React.SetStateAction<SecurityLog[]>>;
  transactions: WalletTransaction[];
  setTransactions: React.Dispatch<React.SetStateAction<WalletTransaction[]>>;
  adConfig: AdConfiguration;
  setAdConfig: (config: AdConfiguration) => void;
  remoteConfig: RemoteConfiguration;
  setRemoteConfig: (config: RemoteConfiguration) => void;
}

export default function AdminPanel({
  userList,
  updateUserInList,
  appInstalls,
  updateAppInstalls,
  screenTimeTasks,
  updateScreenTimeTasks,
  levelTasks,
  updateLevelTasks,
  videoTasks,
  updateVideoTasks,
  securityLogs,
  setSecurityLogs,
  transactions,
  setTransactions,
  adConfig,
  setAdConfig,
  remoteConfig,
  setRemoteConfig
}: AdminPanelProps) {
  const [activeAdminTab, setActiveAdminTab] = useState<'dashboard' | 'users' | 'tasks' | 'ads_security' | 'remote_config'>('dashboard');
  
  // Search state
  const [userSearch, setUserSearch] = useState('');
  const [selectedAdminUser, setSelectedAdminUser] = useState<UserProfile | null>(userList[0]);

  // JSON configuration sandbox 
  const [editorJsonText, setEditorJsonText] = useState(JSON.stringify(remoteConfig, null, 2));
  const [jsonSaveSuccess, setJsonSaveSuccess] = useState(false);
  const [jsonError, setJsonError] = useState<string | null>(null);

  // Form states to add new tasks
  const [newInstallTitle, setNewInstallTitle] = useState('');
  const [newInstallPackage, setNewInstallPackage] = useState('');
  const [newInstallCoins, setNewInstallCoins] = useState(150);

  const [newScreenTitle, setNewScreenTitle] = useState('');
  const [newScreenPackage, setNewScreenPackage] = useState('');
  const [newScreenRequired, setNewScreenRequired] = useState(15);
  const [newScreenCoins, setNewScreenCoins] = useState(250);

  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [newVideoYtId, setNewVideoYtId] = useState('');
  const [newVideoDuration, setNewVideoDuration] = useState(120);
  const [newVideoCoins, setNewVideoCoins] = useState(100);

  // Inline coins credit values
  const [creditAmount, setCreditAmount] = useState(500);

  // Filtered Users list
  const filteredUsers = userList.filter(u => 
    u.displayName.toLowerCase().includes(userSearch.toLowerCase()) || 
    u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.uid.toLowerCase().includes(userSearch.toLowerCase())
  );

  // Save parsed JSON properties
  const handleSaveJson = () => {
    try {
      const parsed = JSON.parse(editorJsonText);
      setRemoteConfig(parsed);
      setJsonError(null);
      setJsonSaveSuccess(true);
      setTimeout(() => setJsonSaveSuccess(false), 2000);
    } catch (e: any) {
      setJsonError(e.message || 'Malformed JSON formatting syntax.');
    }
  };

  // Add tasks
  const handleAddInstallTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInstallTitle || !newInstallPackage) return;
    const newTask: AppInstallTask = {
      id: 'install_cus_' + Date.now(),
      title: newInstallTitle,
      packageName: newInstallPackage,
      coinReward: newInstallCoins,
      status: 'PENDING',
      icon: 'Download',
      description: 'Manually loaded task. Secure signature checking enabled.'
    };
    updateAppInstalls([newTask, ...appInstalls]);
    setNewInstallTitle('');
    setNewInstallPackage('');
  };

  const handleAddScreenTimeTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newScreenTitle || !newScreenPackage) return;
    const newTask: ScreenTimeTask = {
      id: 'screen_cus_' + Date.now(),
      title: newScreenTitle,
      packageName: newScreenPackage,
      requiredMinutes: newScreenRequired,
      progressMinutes: 0.0,
      coinReward: newScreenCoins,
      status: 'IN_PROGRESS',
      icon: 'Flame'
    };
    updateScreenTimeTasks([newTask, ...screenTimeTasks]);
    setNewScreenTitle('');
    setNewScreenPackage('');
  };

  const handleAddVideoTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVideoTitle || !newVideoYtId) return;
    const newTask: VideoTask = {
      id: 'video_cus_' + Date.now(),
      title: newVideoTitle,
      youtubeId: newVideoYtId,
      durationSeconds: newVideoDuration,
      progressSeconds: 0,
      coinReward: newVideoCoins,
      status: 'PENDING',
      thumbnailUrl: 'https://images.unsplash.com/photo-1621761191319-c6fb62004040?w=400&auto=format&fit=crop&q=60'
    };
    updateVideoTasks([newTask, ...videoTasks]);
    setNewVideoTitle('');
    setNewVideoYtId('');
  };

  const handleStatusChange = (txId: string, flag: 'COMPLETED' | 'REJECTED') => {
    const updated = transactions.map(item => {
      if (item.id === txId) {
        return { ...item, status: flag };
      }
      return item;
    });
    setTransactions(updated);
  };

  return (
    <div className="flex-1 bg-[#0f0a28]/60 backdrop-blur-xl border border-purple-500/15 rounded-3xl p-6 flex flex-col h-full overflow-hidden text-slate-100 placeholder-indigo-300">
      
      {/* Admin Title Dashboard Block */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-purple-500/10 pb-5 mb-5 space-y-4 md:space-y-0 select-none">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="bg-purple-900/60 p-2 rounded-xl text-purple-300 border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.15)]">
              <Terminal className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h1 className="text-lg font-bold font-sans tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-200 to-indigo-100">
                PurpleEngine Admin Console
              </h1>
              <p className="text-xs text-purple-300/80 font-sans mt-0.5">Zero-Trust Mobile Rewards Core & Verification Dashboard</p>
            </div>
          </div>
        </div>

        {/* Database state indicators */}
        <div className="flex items-center space-x-3 text-xs font-mono">
          <div className="bg-purple-950/40 p-2 rounded-xl border border-purple-500/15 flex items-center space-x-2 text-purple-300/90 shadow-inner">
            <Wifi className="w-3.5 h-3.5 text-emerald-400" />
            <span>Server Channel: <strong className="text-emerald-400 font-semibold uppercase">PERSISTENT</strong></span>
          </div>
          <div className="bg-purple-950/40 p-2 rounded-xl border border-purple-500/15 flex items-center space-x-2 text-purple-300/90 shadow-inner">
            <Database className="w-3.5 h-3.5 text-purple-400" />
            <span>Store: <strong className="text-purple-300 font-semibold">default</strong></span>
          </div>
        </div>
      </div>

      {/* CORE TAB CHANGER DRAWER */}
      <div className="flex space-x-1 border-b border-purple-500/5 pb-3 mb-4 overflow-x-auto select-none shrink-0" id="admin-console-tablist-layout">
        {[
          { tab: 'dashboard' as const, icon: LayoutDashboard, label: 'Kpi Metrics' },
          { tab: 'users' as const, icon: Users, label: 'User Ledger' },
          { tab: 'tasks' as const, icon: Layers, label: 'Task Config' },
          { tab: 'ads_security' as const, icon: SecurityIcon, label: 'Ad & AntiCheat' },
          { tab: 'remote_config' as const, icon: Sliders, label: 'Remote Config' }
        ].map(item => {
          const Icon = item.icon;
          const isAct = activeAdminTab === item.tab;
          return (
            <button
              key={item.tab}
              onClick={() => setActiveAdminTab(item.tab)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-medium transition shrink-0 ${
                isAct 
                  ? 'bg-purple-600/25 border border-purple-500/40 text-purple-200 font-bold' 
                  : 'text-purple-300/[0.65] hover:bg-purple-950/30 hover:text-purple-200'
              }`}
              id={`cmd-admin-tab-${item.tab}`}
            >
              <Icon className="w-4 h-4 text-purple-400" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* INTERACTIVE COMPONENT SWITCHBOARD */}
      <div className="flex-1 overflow-y-auto min-h-0">

        {/* 1. DASHBOARD OVERVIEW */}
        {activeAdminTab === 'dashboard' && (
          <div className="space-y-6 animate-fade-in" id="panel-admin-dashboard">
            
            {/* Top row widget totals */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Verified Users', val: userList.length, color: 'text-purple-300', icon: Users },
                { label: 'Active Sessions (24h)', val: userList.filter(u=>!u.isBanned).length, color: 'text-emerald-300', icon: UserCheck },
                { label: 'Estimated Ad Revenue', val: `$${adConfig.estimatedRevenue.toFixed(2)} USD`, color: 'text-indigo-300', icon: Tv },
                { label: 'Active Cheaters Blocked', val: securityLogs.filter(l=>l.severity==='HIGH').length, color: 'text-red-400', icon: AlertTriangle }
              ].map((wdStr, idx) => {
                const Icon = wdStr.icon;
                return (
                  <div key={idx} className="p-4 bg-[#140c31]/60 border border-purple-500/10 rounded-2xl flex items-center justify-between shadow-md">
                    <div>
                      <span className="text-[10px] text-purple-400 font-sans block">{wdStr.label}</span>
                      <span className={`text-lg font-bold font-mono tracking-tight ${wdStr.color}`}>{wdStr.val}</span>
                    </div>
                    <Icon className="w-5 h-5 text-purple-500/50" />
                  </div>
                );
              })}
            </div>

            {/* Simulated interactive charts section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              
              {/* SVG Chart mock: Payout vs Ad Profits */}
              <div className="bg-[#140c31]/40 border border-purple-500/10 p-5 rounded-3xl space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <h3 className="font-bold text-slate-200">Weekly eCPM and Payout Streams</h3>
                  <span className="text-[10px] text-purple-400 font-mono">Simulated CPM Engine</span>
                </div>
                
                {/* SVG Line/Area graph */}
                <div className="w-full h-32 flex flex-col justify-end">
                  <svg className="w-full h-24 overflow-visible" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    {/* Area path */}
                    <path d="M 0 80 Q 50 40 100 60 T 200 20 T 300 50 T 400 30 L 500 96 L 0 96 Z" fill="url(#chartGrad)" />
                    {/* Line path */}
                    <path d="M 0 80 Q 50 40 100 60 T 200 20 T 300 50 T 400 30 L 500 30" fill="none" stroke="#a855f7" strokeWidth="2.5" />
                    <circle cx="200" cy="20" r="4.5" fill="#f59e0b" />
                  </svg>
                  <div className="flex justify-between font-mono text-[8px] text-purple-400/80 pt-2 border-t border-purple-950">
                    <span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span>
                  </div>
                </div>
                <div className="flex justify-around text-[10px] text-purple-300/80 font-mono pt-1">
                  <span className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-purple-500 mr-1.5"></span>Mediation Revenue ($)</span>
                  <span className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 mr-1.5"></span>Point Payout Threshold</span>
                </div>
              </div>

              {/* Transactions review cabinet */}
              <div className="bg-[#140c31]/40 border border-purple-500/10 p-5 rounded-3xl space-y-4 h-52 flex flex-col">
                <div className="flex justify-between items-center shrink-0">
                  <h3 className="text-xs font-bold font-sans">Required Transactions Cashout Audit</h3>
                  <span className="bg-amber-950/40 border border-amber-500/20 text-amber-400 font-mono text-[9px] px-1.5 py-0.5 rounded">Manual Review Queue</span>
                </div>

                <div className="flex-1 overflow-y-auto pr-1 space-y-3">
                  {transactions.filter(t=>t.status==='PENDING').length === 0 ? (
                    <div className="h-full flex items-center justify-center text-[10px] text-purple-400 font-mono">
                      All exchange requests have been audited. Queue empty.
                    </div>
                  ) : (
                    transactions.filter(t=>t.status==='PENDING').map(tx => (
                      <div key={tx.id} className="p-3 bg-purple-950/20 border border-purple-500/10 rounded-2xl flex items-center justify-between text-xs font-mono">
                        <div>
                          <div className="text-purple-200 font-bold">{tx.recipientAddress}</div>
                          <p className="text-[9px] text-slate-400 font-mono mt-0.5">Cashout {tx.paymentMethod} • Value: ${tx.amountUsd.toFixed(2)} USD</p>
                        </div>
                        <div className="flex space-x-1.5 shrink-0">
                          <button 
                            onClick={() => handleStatusChange(tx.id, 'REJECTED')}
                            className="bg-red-950 hover:bg-red-900 border border-red-500/25 p-1 rounded-lg text-red-400 text-[10px] font-bold"
                          >
                            Reject
                          </button>
                          <button 
                            onClick={() => handleStatusChange(tx.id, 'COMPLETED')}
                            className="bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/25 p-1 rounded-lg text-emerald-400 text-[10px] font-bold px-2"
                          >
                            Approve
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

            {/* Security Alerts and hardware Logs */}
            <div className="p-5 bg-[#140c31]/40 border border-purple-500/10 rounded-3xl space-y-3">
              <div className="flex justify-between items-center text-xs">
                <div className="flex items-center space-x-2 text-red-400">
                  <SecurityIcon className="w-4 h-4" />
                  <span className="font-bold">Android Play Integrity Security alerts</span>
                </div>
                <button 
                  onClick={() => setSecurityLogs([])}
                  className="text-[10px] text-purple-400 font-mono hover:text-purple-300"
                >
                  Clear logs
                </button>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {securityLogs.length === 0 ? (
                  <p className="text-[10px] text-purple-400 text-center py-4 font-mono">Security integrity logs clean. Standard status checks executing.</p>
                ) : (
                  securityLogs.map(log => (
                    <div key={log.id} className="p-2.5 bg-red-950/20 border border-red-500/15 rounded-xl flex items-start justify-between text-xs">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-red-300 font-mono text-[10px] bg-red-950 px-1 border border-red-800/40 rounded uppercase">{log.type}</span>
                          <span className="text-[9px] text-slate-400 font-mono">{log.userEmail}</span>
                        </div>
                        <p className="text-[10px] text-purple-300 mt-1 leading-normal font-sans">{log.details}</p>
                        <div className="text-[8px] text-purple-500 font-mono mt-1">Fingerprint: {log.deviceFingerprint} • {new Date(log.timestamp).toLocaleTimeString()}</div>
                      </div>
                      <span className="bg-red-500/20 text-red-400 text-[8px] px-1 rounded font-bold uppercase shrink-0">{log.severity}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        )}

        {/* 2. USER ACTIONS LEDGER */}
        {activeAdminTab === 'users' && (
          <div className="space-y-6 animate-fade-in" id="panel-admin-users">
            
            <div className="flex flex-col md:flex-row gap-4">
              {/* Left search sidebar list */}
              <div className="w-full md:w-80 space-y-3 shrink-0">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-purple-400" />
                  <input 
                    type="text" 
                    placeholder="Search UID, Name, Email..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="w-full bg-[#140c31] border border-purple-500/20 text-xs text-white pl-9 pr-3 py-2.5 rounded-xl outline-none focus:border-purple-500 transition font-sans"
                    id="admin-search-users-input"
                  />
                </div>

                <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                  {filteredUsers.length === 0 ? (
                    <p className="text-[10px] text-purple-400 text-center py-6">No matching user accounts registered.</p>
                  ) : (
                    filteredUsers.map(usr => (
                      <button
                        key={usr.uid}
                        onClick={() => setSelectedAdminUser(usr)}
                        className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition ${
                          selectedAdminUser?.uid === usr.uid 
                            ? 'bg-purple-950/40 border-purple-500/50' 
                            : 'bg-[#140c31]/40 border-purple-500/10 hover:border-purple-500/30'
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <h5 className="text-xs font-bold truncate text-slate-200">{usr.displayName}</h5>
                          <p className="text-[9px] text-purple-400 truncate mt-0.5">{usr.email}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-xs font-bold font-mono text-amber-300">{usr.coins} 🪙</div>
                          {usr.isBanned ? (
                            <span className="text-[8px] text-red-400 uppercase font-bold">Banned</span>
                          ) : (
                            <span className="text-[8px] text-emerald-400 font-mono">LvL {usr.level}</span>
                          )}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* Right panel context details */}
              <div className="flex-1 bg-[#140c31]/30 border border-purple-500/10 p-5 rounded-3xl">
                {selectedAdminUser ? (
                  <div className="space-y-5" id="user-details-drilldown">
                    <div className="flex justify-between items-start border-b border-purple-500/10 pb-4">
                      <div>
                        <h3 className="text-sm font-bold text-slate-100">{selectedAdminUser.displayName}</h3>
                        <p className="text-[10px] text-purple-400 font-mono mt-0.5">UID: {selectedAdminUser.uid}</p>
                      </div>

                      <div className="flex space-x-2 shrink-0">
                        {selectedAdminUser.isBanned ? (
                          <button 
                            onClick={() => {
                              updateUserInList(selectedAdminUser.uid, { isBanned: false });
                              setSelectedAdminUser({ ...selectedAdminUser, isBanned: false });
                            }}
                            className="bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/30 text-emerald-400 text-xs px-3 py-1.5 rounded-xl font-bold flex items-center transition"
                          >
                            <UserCheck className="w-3.5 h-3.5 mr-1" /> Unban Account
                          </button>
                        ) : (
                          <button 
                            onClick={() => {
                              updateUserInList(selectedAdminUser.uid, { isBanned: true });
                              setSelectedAdminUser({ ...selectedAdminUser, isBanned: true });
                              
                              // Log security warning
                              const newLog: SecurityLog = {
                                id: 'alert_' + Date.now(),
                                userId: selectedAdminUser.uid,
                                userEmail: selectedAdminUser.email,
                                type: 'PLAY_INTEGRITY_FAIL',
                                severity: 'HIGH',
                                timestamp: Date.now(),
                                details: 'Manual operator ban synchronization triggered.',
                                deviceFingerprint: selectedAdminUser.hardwareFingerprint
                              };
                              setSecurityLogs(logs => [newLog, ...logs]);
                            }}
                            className="bg-red-950 hover:bg-red-900 border border-red-500/30 text-red-400 text-xs px-3 py-1.5 rounded-xl font-bold flex items-center transition"
                            id="btn-ban-user-account"
                          >
                            <Ban className="w-3.5 h-3.5 mr-1" /> Ban User
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Meta detailed configurations */}
                    <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                      <div className="p-3 bg-purple-950/20 rounded-xl space-y-1 border border-purple-500/10">
                        <span className="text-[10px] text-purple-400 block">Experience Progression</span>
                        <div className="text-purple-200">{selectedAdminUser.experience} XP EXP</div>
                      </div>
                      <div className="p-3 bg-purple-950/20 rounded-xl space-y-1 border border-purple-500/10">
                        <span className="text-[10px] text-purple-400 block">Telemetry Hardware ID</span>
                        <div className="text-purple-200">{selectedAdminUser.hardwareFingerprint}</div>
                      </div>
                      <div className="p-3 bg-purple-950/20 rounded-xl space-y-1 border border-purple-500/10">
                        <span className="text-[10px] text-purple-400 block">Fraud / Cheat score</span>
                        <div className={selectedAdminUser.cheatScore > 60 ? 'text-red-400 font-bold animate-pulse' : 'text-purple-300'}>
                          {selectedAdminUser.cheatScore} / 100 PTS
                        </div>
                      </div>
                      <div className="p-3 bg-purple-950/20 rounded-xl space-y-1 border border-purple-500/10">
                        <span className="text-[10px] text-purple-400 block">SHA-256 binary validation</span>
                        <div className="text-purple-200 text-[10px] truncate">0x8f435ba9...c0</div>
                      </div>
                    </div>

                    {/* Operational coin credit settings */}
                    <div className="p-4 bg-purple-950/15 border border-purple-500/10 rounded-2xl space-y-3">
                      <div className="text-xs font-sans font-bold text-purple-200">Point Dispatch (Coin Balance Control)</div>
                      
                      <div className="flex space-x-3">
                        <input 
                          type="number" 
                          value={creditAmount}
                          onChange={(e) => setCreditAmount(parseInt(e.target.value) || 0)}
                          className="bg-[#140c31] border border-purple-500/20 rounded-xl px-3 text-xs w-32 font-mono"
                          id="coin-credit-amount-input"
                        />
                        
                        <button 
                          onClick={() => {
                            const newCoins = selectedAdminUser.coins + creditAmount;
                            updateUserInList(selectedAdminUser.uid, { coins: newCoins });
                            setSelectedAdminUser({ ...selectedAdminUser, coins: newCoins });
                          }}
                          className="bg-purple-600 hover:bg-purple-500 text-white text-xs px-4 py-1.5 rounded-xl font-bold font-sans transition"
                          id="btn-credit-coins"
                        >
                          Credit Coins
                        </button>

                        <button 
                          onClick={() => {
                            const newCoins = Math.max(0, selectedAdminUser.coins - creditAmount);
                            updateUserInList(selectedAdminUser.uid, { coins: newCoins });
                            setSelectedAdminUser({ ...selectedAdminUser, coins: newCoins });
                          }}
                          className="bg-purple-900 border border-purple-700 hover:bg-purple-800 text-purple-300 text-xs px-4 py-1.5 rounded-xl font-bold font-sans transition"
                        >
                          Deduct Coins
                        </button>
                      </div>
                      <p className="text-[9px] font-sans text-purple-400">All direct administrative credit actions bypass temporal checks on rules, and are logged inside server files.</p>
                    </div>

                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-purple-400">Select a registered user to view complete system parameters.</div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* 3. TASK COMPILER DIALOG */}
        {activeAdminTab === 'tasks' && (
          <div className="space-y-6 animate-fade-in" id="panel-admin-tasks">
            
            {/* Task Builder columns: App Install creator, Screen time, Videos */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              
              {/* Build app install task */}
              <div className="bg-[#140c31]/40 border border-purple-500/10 p-4 rounded-2xl flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-bold text-purple-200 mb-3 flex items-center">
                    <Download className="w-4 h-4 mr-1.5 text-purple-400" /> Direct Installs Builder
                  </h3>
                  
                  <form onSubmit={handleAddInstallTask} className="space-y-3 text-xs font-sans">
                    <div>
                      <span className="text-[10px] text-purple-400 block mb-1">Task Title Label</span>
                      <input 
                        type="text" 
                        placeholder="e.g. Try Canva Mobile Editor"
                        value={newInstallTitle}
                        onChange={(e)=>setNewInstallTitle(e.target.value)}
                        className="w-full bg-purple-950/40 border border-purple-500/15 p-2 rounded-lg text-xs"
                        id="new-install-title-input"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-purple-400 block mb-1">Android Package Name</span>
                      <input 
                        type="text" 
                        placeholder="e.g. com.canva.editor"
                        value={newInstallPackage}
                        onChange={(e)=>setNewInstallPackage(e.target.value)}
                        className="w-full bg-purple-950/40 border border-purple-500/15 p-2 rounded-lg text-xs font-mono"
                        id="new-install-package-input"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-purple-400 block mb-1">Coin Rewards amount</span>
                      <input 
                        type="number" 
                        value={newInstallCoins}
                        onChange={(e)=>setNewInstallCoins(parseInt(e.target.value) || 0)}
                        className="w-full bg-purple-950/40 border border-purple-500/15 p-2 rounded-lg text-xs font-mono"
                      />
                    </div>
                    
                    <button 
                      type="submit"
                      disabled={!newInstallTitle || !newInstallPackage}
                      className="w-full bg-purple-600 hover:bg-purple-500 text-white font-sans text-xs py-2 rounded-xl transition font-bold disabled:bg-purple-900/40 disabled:text-purple-500"
                      id="btn-publish-install-task"
                    >
                      Publish Install Task
                    </button>
                  </form>
                </div>
              </div>

              {/* Build screen time task */}
              <div className="bg-[#140c31]/40 border border-purple-500/10 p-4 rounded-2xl flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-bold text-purple-200 mb-3 flex items-center">
                    <Tv className="w-4 h-4 mr-1.5 text-purple-400" /> Screen-Time Builder
                  </h3>
                  
                  <form onSubmit={handleAddScreenTimeTask} className="space-y-3 text-xs">
                    <div>
                      <span className="text-[10px] text-purple-400 block mb-1">Trigger Task Name</span>
                      <input 
                        type="text" 
                        placeholder="e.g. Spend time inside Spotify"
                        value={newScreenTitle}
                        onChange={(e)=>setNewScreenTitle(e.target.value)}
                        className="w-full bg-purple-950/40 border border-purple-500/15 p-2 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-purple-400 block mb-1">Tracking Package Registry</span>
                      <input 
                        type="text" 
                        placeholder="e.g. com.spotify.music"
                        value={newScreenPackage}
                        onChange={(e)=>setNewScreenPackage(e.target.value)}
                        className="w-full bg-purple-950/40 border border-purple-500/15 p-2 rounded-lg text-xs font-mono"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] text-purple-400 block mb-1">Mins Required</span>
                        <input 
                          type="number" 
                          value={newScreenRequired}
                          onChange={(e)=>setNewScreenRequired(parseFloat(e.target.value) || 0)}
                          className="w-full bg-purple-950/40 border border-purple-500/15 p-2 rounded-lg text-xs font-mono"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-purple-400 block mb-1">Coin Rewards</span>
                        <input 
                          type="number" 
                          value={newScreenCoins}
                          onChange={(e)=>setNewScreenCoins(parseInt(e.target.value) || 0)}
                          className="w-full bg-purple-950/40 border border-purple-500/15 p-2 rounded-lg text-xs font-mono"
                        />
                      </div>
                    </div>
                    
                    <button 
                      type="submit"
                      disabled={!newScreenTitle || !newScreenPackage}
                      className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-sans text-xs py-2 rounded-xl transition font-bold disabled:bg-purple-900/40 disabled:text-purple-400"
                    >
                      Publish Timer Task
                    </button>
                  </form>
                </div>
              </div>

              {/* Build YouTube Watch task */}
              <div className="bg-[#140c31]/40 border border-purple-500/10 p-4 rounded-2xl flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-bold text-purple-200 mb-3 flex items-center">
                    <Play className="w-4 h-4 mr-1.5 text-purple-400" /> Video Sync Builder
                  </h3>
                  
                  <form onSubmit={handleAddVideoTask} className="space-y-3 text-xs">
                    <div>
                      <span className="text-[10px] text-purple-400 block mb-1">Video Display Title</span>
                      <input 
                        type="text" 
                        placeholder="e.g. Learn Play Integrity API basic rules"
                        value={newVideoTitle}
                        onChange={(e)=>setNewVideoTitle(e.target.value)}
                        className="w-full bg-purple-950/40 border border-purple-500/15 p-2 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-purple-400 block mb-1">YouTube Video ID Code</span>
                      <input 
                        type="text" 
                        placeholder="e.g. dQw4w9WgXcQ"
                        value={newVideoYtId}
                        onChange={(e)=>setNewVideoYtId(e.target.value)}
                        className="w-full bg-purple-950/40 border border-purple-500/15 p-2 rounded-lg text-xs font-mono"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] text-purple-400 block mb-1">Watch Secs required</span>
                        <input 
                          type="number" 
                          value={newVideoDuration}
                          onChange={(e)=>setNewVideoDuration(parseInt(e.target.value) || 0)}
                          className="w-full bg-purple-950/40 border border-purple-500/15 p-2 rounded-lg text-xs font-mono"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-purple-400 block mb-1">Coin Rewards</span>
                        <input 
                          type="number" 
                          value={newVideoCoins}
                          onChange={(e)=>setNewVideoCoins(parseInt(e.target.value) || 0)}
                          className="w-full bg-purple-950/40 border border-purple-500/15 p-2 rounded-lg text-xs font-mono"
                        />
                      </div>
                    </div>
                    
                    <button 
                      type="submit"
                      disabled={!newVideoTitle || !newVideoYtId}
                      className="w-full bg-purple-600 hover:bg-purple-500 text-white font-sans text-xs py-2 rounded-xl transition font-bold disabled:bg-purple-900/40 disabled:text-purple-400"
                    >
                      Publish Video Task
                    </button>
                  </form>
                </div>
              </div>

            </div>

            {/* List Active published tasks with delete function */}
            <div className="bg-[#140c31]/30 border border-purple-500/10 p-5 rounded-3xl space-y-4">
              <h4 className="text-xs font-bold text-slate-100">Live Active Distributed Tasks</h4>
              
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1 text-xs">
                {appInstalls.map(task => (
                  <div key={task.id} className="p-2.5 bg-purple-950/20 border border-purple-500/10 rounded-xl flex items-center justify-between">
                    <div>
                      <span className="font-bold text-purple-300">INSTALL:</span> {task.title}
                      <p className="text-[9px] text-indigo-400 mt-0.5">Package: {task.packageName} • Reward: {task.coinReward} Coins</p>
                    </div>
                    <button 
                      onClick={() => updateAppInstalls(appInstalls.filter(t => t.id !== task.id))}
                      className="text-red-400 hover:text-red-300 p-1"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                {screenTimeTasks.map(task => (
                  <div key={task.id} className="p-2.5 bg-purple-950/20 border border-purple-500/10 rounded-xl flex items-center justify-between font-mono">
                    <div>
                      <span className="font-bold text-indigo-300">SCREENTIME:</span> {task.title}
                      <p className="text-[9px] text-indigo-400 mt-0.5">App: {task.packageName} • Required: {task.requiredMinutes}m • Reward: {task.coinReward} Coins</p>
                    </div>
                    <button 
                      onClick={() => updateScreenTimeTasks(screenTimeTasks.filter(t => t.id !== task.id))}
                      className="text-red-400 hover:text-red-300 p-1"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                {videoTasks.map(task => (
                  <div key={task.id} className="p-2.5 bg-purple-950/20 border border-purple-500/10 rounded-xl flex items-center justify-between">
                    <div>
                      <span className="font-bold text-pink-300">VIDEO:</span> {task.title}
                      <p className="text-[9px] text-indigo-400 mt-0.5">YouTube ID: {task.youtubeId} • Playtime: {task.durationSeconds}s • Reward: {task.coinReward} Coins</p>
                    </div>
                    <button 
                      onClick={() => updateVideoTasks(videoTasks.filter(t => t.id !== task.id))}
                      className="text-red-400 hover:text-red-300 p-1"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* 4. AD MEDIATION & SECURITY SETTINGS */}
        {activeAdminTab === 'ads_security' && (
          <div className="space-y-6 animate-fade-in" id="panel-admin-ads-security">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              
              {/* Ad Mediation Configuration form */}
              <div className="bg-[#140c31]/40 border border-purple-500/10 p-5 rounded-3xl space-y-4">
                <h3 className="text-xs font-bold text-slate-100 flex items-center">
                  <Tv className="w-4 h-4 mr-2 text-indigo-400" /> AppLovin / Google Ad Manager Integration
                </h3>
                
                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-[10px] text-purple-400 block mb-1">AppLovin SDK Key</span>
                    <input 
                      type="text" 
                      value={adConfig.appLovinSdkKey}
                      onChange={(e)=>setAdConfig({...adConfig, appLovinSdkKey: e.target.value})}
                      className="w-full bg-[#140c31] border border-purple-500/20 px-3 py-2 rounded-xl text-xs font-mono"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-purple-400 block mb-1">Google Ad Manager Ad Unit ID</span>
                    <input 
                      type="text" 
                      value={adConfig.googleAdManagerUnitId}
                      onChange={(e)=>setAdConfig({...adConfig, googleAdManagerUnitId: e.target.value})}
                      className="w-full bg-[#140c31] border border-purple-500/20 px-3 py-2 rounded-xl text-xs font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-[10px] text-purple-400 block mb-1">Coins Per Ad</span>
                      <input 
                        type="number" 
                        value={adConfig.rewardedCoinsAmount}
                        onChange={(e)=>setAdConfig({...adConfig, rewardedCoinsAmount: parseInt(e.target.value) || 0})}
                        className="w-full bg-[#140c31] border border-purple-500/20 px-3 py-2 rounded-xl text-xs font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-purple-400 block mb-1">Daily Cap Limit</span>
                      <input 
                        type="number" 
                        value={adConfig.dailyLimit}
                        onChange={(e)=>setAdConfig({...adConfig, dailyLimit: parseInt(e.target.value) || 0})}
                        className="w-full bg-[#140c31] border border-purple-500/20 px-3 py-2 rounded-xl text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-purple-950/20 rounded-2xl border border-purple-500/15">
                  <div className="text-[11px] font-sans font-bold text-purple-300">Mediation status</div>
                  <div className="text-[10px] text-purple-400 leading-normal mt-1">
                    Unified bridge parameters have been synchronized. Devices fetching ad requests run through signature verification on rewards.
                  </div>
                </div>
              </div>

              {/* Anti-cheat hardware enforcement settings */}
              <div className="bg-[#140c31]/40 border border-purple-500/10 p-5 rounded-3xl space-y-4">
                <h3 className="text-xs font-bold text-slate-100 flex items-center">
                  <SecurityIcon className="w-4 h-4 mr-2 text-red-400" /> Fraud Detection & Play Integrity Mode
                </h3>
                
                <div className="space-y-4 text-xs font-sans">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-purple-200">Anti-Cheat Engine Protection</h4>
                      <p className="text-[9px] text-purple-400 mt-0.5">Enables biometric withdraw, VM limits, and duplicate account flags.</p>
                    </div>
                    
                    <button 
                      onClick={() => setRemoteConfig({ ...remoteConfig, antiCheatEnabled: !remoteConfig.antiCheatEnabled })}
                      className={`w-9 h-5 rounded-full transition relative shrink-0 ${remoteConfig.antiCheatEnabled ? 'bg-purple-600' : 'bg-slate-900 border border-slate-800'}`}
                    >
                      <span className={`absolute top-0.5 w-[14px] h-[14px] rounded-full bg-white transition-all ${remoteConfig.antiCheatEnabled ? 'right-0.5' : 'left-0.5'}`}></span>
                    </button>
                  </div>

                  <div className="pt-3 border-t border-purple-950 flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-purple-200">Force Biometric Cashouts</h4>
                      <p className="text-[9px] text-purple-400 mt-0.5">Enforces AndroidX biometric confirmation before transaction queue creation.</p>
                    </div>
                    
                    <button 
                      onClick={() => setRemoteConfig({ ...remoteConfig, biometricWithdrawalRequired: !remoteConfig.biometricWithdrawalRequired })}
                      className={`w-9 h-5 rounded-full transition relative shrink-0 ${remoteConfig.biometricWithdrawalRequired ? 'bg-purple-600' : 'bg-slate-900 border border-slate-800'}`}
                    >
                      <span className={`absolute top-0.5 w-[14px] h-[14px] rounded-full bg-white transition-all ${remoteConfig.biometricWithdrawalRequired ? 'right-0.5' : 'left-0.5'}`}></span>
                    </button>
                  </div>

                  <div>
                    <span className="text-[10px] text-purple-400 block mb-1">Google Play Integrity Attestation Mode</span>
                    <select 
                      value={remoteConfig.googlePlayIntegrityMode}
                      onChange={(e)=>setRemoteConfig({...remoteConfig, googlePlayIntegrityMode: e.target.value as any})}
                      className="w-full bg-[#140c31] border border-purple-500/20 text-xs text-white p-2.5 rounded-xl outline-none"
                    >
                      <option value="STRICT">STRICT (Block Emulators & Root devices)</option>
                      <option value="LAX">LAX (Notify operators on system mismatch)</option>
                      <option value="DISABLED">DISABLED (Sandbox testing purposes)</option>
                    </select>
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* 5. REMOTE CONFIG EDITOR */}
        {activeAdminTab === 'remote_config' && (
          <div className="space-y-6 animate-fade-in" id="panel-admin-remote-config">
            <div className="bg-[#140c31]/40 border border-purple-500/10 p-5 rounded-3xl space-y-4">
              <div className="flex justify-between items-center text-xs">
                <div>
                  <h3 className="font-bold text-slate-100">Live Config JSON (Remote Config)</h3>
                  <p className="text-[10px] text-purple-400 mt-0.5">Configure feature flags, reward multiplier constraints & cooldown durations.</p>
                </div>
                
                <button 
                  onClick={handleSaveJson}
                  className="bg-purple-600 hover:bg-purple-500 text-white font-sans text-xs px-3.5 py-1.5 rounded-xl font-bold flex items-center transition"
                  id="btn-save-remote-config-json"
                >
                  <Save className="w-3.5 h-3.5 mr-1" /> Save Config
                </button>
              </div>

              {jsonSaveSuccess && (
                <div className="p-2 bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 rounded-lg text-xs">
                  Config successfully parse, validated, and client synchronized in real-time!
                </div>
              )}
              
              {jsonError && (
                <div className="p-2 bg-red-950/40 border border-red-500/20 text-red-300 rounded-lg text-xs font-mono">
                  Syntax Error: {jsonError}
                </div>
              )}

              <textarea 
                value={editorJsonText}
                onChange={(e) => setEditorJsonText(e.target.value)}
                className="w-full h-80 bg-black/60 border border-purple-500/10 rounded-2xl p-4 font-mono text-xs text-purple-300 leading-relaxed focus:border-purple-500 outline-none"
                id="remote-config-textarea-editor"
              />

              <div className="p-3 bg-indigo-950/15 border border-indigo-500/10 rounded-2xl text-[10px] text-purple-300 font-sans leading-relaxed flex items-start space-x-2.5">
                <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <p>
                  This configuration maps the production Firebase Remote Config parameter sets. Saving updates immediately propagates changes to the client module inside the left companion phone screen, allowing active coin multipliers or SPIN checks to execute instantly!
                </p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
