/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Smartphone, Wallet, User, Bell, Settings, Coins, Flame, 
  ShieldCheck, Play, Award, RotateCw, Sparkles, Clock, 
  Tv, Lock, Fingerprint, Video, AlertTriangle, Check, X, ShieldAlert,
  ChevronRight, SmartphoneIcon, Info, Download, HelpCircle
} from 'lucide-react';
import { UserProfile, AppInstallTask, ScreenTimeTask, LevelUpTask, VideoTask, NotificationItem, WalletTransaction, RemoteConfiguration } from '../types';

interface UserPanelProps {
  user: UserProfile;
  updateUser: (updated: Partial<UserProfile>) => void;
  appInstalls: AppInstallTask[];
  updateAppInstalls: (tasks: AppInstallTask[]) => void;
  screenTimeTasks: ScreenTimeTask[];
  updateScreenTimeTasks: (tasks: ScreenTimeTask[]) => void;
  levelTasks: LevelUpTask[];
  updateLevelTasks: (tasks: LevelUpTask[]) => void;
  videoTasks: VideoTask[];
  updateVideoTasks: (tasks: VideoTask[]) => void;
  notifications: NotificationItem[];
  setNotifications: React.Dispatch<React.SetStateAction<NotificationItem[]>>;
  transactions: WalletTransaction[];
  setTransactions: React.Dispatch<React.SetStateAction<WalletTransaction[]>>;
  remoteConfig: RemoteConfiguration;
  addActivityLog: (details: string, type: string) => void;
  triggerSecurityBreach: (type: 'PLAY_INTEGRITY_FAIL' | 'CLOCK_TAMPERING_DETECTED' | 'CLONER_APP_DETECTED' | 'EMULATOR_DETECTED') => void;
}

export default function UserPanel({
  user,
  updateUser,
  appInstalls,
  updateAppInstalls,
  screenTimeTasks,
  updateScreenTimeTasks,
  levelTasks,
  updateLevelTasks,
  videoTasks,
  updateVideoTasks,
  notifications,
  setNotifications,
  transactions,
  setTransactions,
  remoteConfig,
  addActivityLog,
  triggerSecurityBreach
}: UserPanelProps) {
  const [activeTab, setActiveTab] = useState<'home' | 'wallet' | 'profile' | 'notifications' | 'settings'>('home');
  
  // Interactive mini-game modals
  const [spinModalOpen, setSpinModalOpen] = useState(false);
  const [spinAngle, setSpinAngle] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinWinner, setSpinWinner] = useState<number | null>(null);
  const [spinCooldownActive, setSpinCooldownActive] = useState(false);
  
  const [scratchModalOpen, setScratchModalOpen] = useState(false);
  const [scratchRevealed, setScratchRevealed] = useState(false);
  const [scratchReward, setScratchReward] = useState(100);
  const [scratchCooldownActive, setScratchCooldownActive] = useState(false);
  const scratchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  
  // Video Tasks simulation
  const [activeVideoToWatch, setActiveVideoToWatch] = useState<VideoTask | null>(null);
  const [videoPlayProgress, setVideoPlayProgress] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoTimer, setVideoTimer] = useState<NodeJS.Timeout | null>(null);

  // Install Simulator state
  const [selectedInstall, setSelectedInstall] = useState<AppInstallTask | null>(null);
  const [installProgress, setInstallProgress] = useState(0);
  const [isInstalling, setIsInstalling] = useState(false);

  // Biometrics withdrawal validation screen
  const [biometricsModalOpen, setBiometricsModalOpen] = useState(false);
  const [biometricTargetAmount, setBiometricTargetAmount] = useState<number | null>(null);
  const [biometricTargetMethod, setBiometricTargetMethod] = useState<'PAYPAL' | 'PIX' | 'GIFT_CARD' | 'CRYPTO'>('PAYPAL');
  const [biometricRecipient, setBiometricRecipient] = useState('');
  
  // Ad event panel state
  const [adModalOpen, setAdModalOpen] = useState(false);
  const [adEventsLog, setAdEventsLog] = useState<string[]>([]);
  const [adLoaderPercent, setAdLoaderPercent] = useState(0);
  const [adPlaying, setAdPlaying] = useState(false);
  const [adCompleteEnabled, setAdCompleteEnabled] = useState(false);

  // Scratch card canvas draw setup
  useEffect(() => {
    if (scratchModalOpen && scratchCanvasRef.current) {
      const canvas = scratchCanvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#4b2e83';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#9333ea';
        ctx.font = 'bold 16px "Inter", sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText('SCRATCH TO REVEAL 🔮', canvas.width / 2, canvas.height / 2 + 5);
        setScratchRevealed(false);
      }
    }
  }, [scratchModalOpen]);

  // Screen time tracking and active task updates simulations
  useEffect(() => {
    const timer = setInterval(() => {
      // Simulate slow auto-progression of screen-time activities if anti-cheat is disabled or enabled
      if (!user.isBanned) {
        const isEmulating = user.virtualDeviceDetected;
        const multiplier = isEmulating ? 2.5 : 1.0; // Cheaters progress faster to trigger cheat scores!
        
        const updatedScreenTasks = screenTimeTasks.map(task => {
          if (task.status === 'IN_PROGRESS') {
            const increment = 0.1 * multiplier;
            const newProg = Math.min(task.progressMinutes + increment, task.requiredMinutes);
            const completed = newProg >= task.requiredMinutes;
            return {
              ...task,
              progressMinutes: parseFloat(newProg.toFixed(1)),
              status: completed ? 'COMPLETED' as const : 'IN_PROGRESS' as const
            };
          }
          return task;
        });

        // Detect if the progression was excessively fast (virtual emulator trigger)
        if (isEmulating && Math.random() < 0.1) {
          triggerSecurityBreach('EMULATOR_DETECTED');
        }

        updateScreenTimeTasks(updatedScreenTasks);
      }
    }, 12000);

    return () => clearInterval(timer);
  }, [screenTimeTasks, user.virtualDeviceDetected, user.isBanned]);

  // Video progress tracker timing
  useEffect(() => {
    if (isVideoPlaying && activeVideoToWatch) {
      const interval = setInterval(() => {
        setVideoPlayProgress(prev => {
          const nextVal = prev + 1;
          if (nextVal >= activeVideoToWatch.durationSeconds) {
            setIsVideoPlaying(false);
            clearInterval(interval);
            
            // Mark task as completed
            const updated = videoTasks.map(v => 
              v.id === activeVideoToWatch.id ? { ...v, progressSeconds: v.durationSeconds, status: 'COMPLETED' as const } : v
            );
            updateVideoTasks(updated);
            addActivityLog(`Completed Video Task: "${activeVideoToWatch.title}"`, 'REWARD');
            
            // Log notification
            const newNotif: NotificationItem = {
              id: 'v_not_' + Date.now(),
              title: 'Video Complete! 📺',
              body: `You watched "${activeVideoToWatch.title}". Earned ${activeVideoToWatch.coinReward} Coins.`,
              timestamp: Date.now(),
              read: false,
              type: 'REWARD'
            };
            setNotifications(prevNotis => [newNotif, ...prevNotis]);
            
            return activeVideoToWatch.durationSeconds;
          }
          return nextVal;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isVideoPlaying, activeVideoToWatch, videoTasks]);

  // Install Tasks simulator loop
  useEffect(() => {
    if (isInstalling && installProgress < 100) {
      const interval = setInterval(() => {
        setInstallProgress(prev => {
          const next = prev + 20;
          if (next >= 100) {
            setIsInstalling(false);
            clearInterval(interval);
            if (selectedInstall) {
              const updated = appInstalls.map(item => 
                item.id === selectedInstall.id ? { ...item, status: 'INSTALLED' as const } : item
              );
              updateAppInstalls(updated);
              addActivityLog(`Broadcast Received: Installed package ${selectedInstall.packageName}`, 'SYSTEM');
              
              // Push notification
              const newNotif: NotificationItem = {
                id: 'inst_' + Date.now(),
                title: 'Package Broadcast Verified ✅',
                body: `Package ${selectedInstall.packageName} was securely verified and linked to task.`,
                timestamp: Date.now(),
                read: false,
                type: 'SYSTEM'
              };
              setNotifications(prevNotis => [newNotif, ...prevNotis]);
            }
          }
          return next;
        });
      }, 600);
      return () => clearInterval(interval);
    }
  }, [isInstalling, installProgress, selectedInstall, appInstalls]);

  // Scratch card handle logic
  const handleScratchMove = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (scratchRevealed || !scratchCanvasRef.current) return;
    const canvas = scratchCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;
    
    if ('touches' in e) {
      if (e.touches.length === 0) return;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    // Check how much surface has been clear
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let transparentPixels = 0;
    // Inspect alpha channel in a fast strided sampling block
    for (let i = 3; i < imgData.data.length; i += 16) {
      if (imgData.data[i] === 0) {
        transparentPixels++;
      }
    }
    const ratio = transparentPixels / (imgData.data.length / 16);
    if (ratio > 0.45) {
      setScratchRevealed(true);
      setScratchCooldownActive(true);
      const coinsWon = scratchReward;
      updateUser({ coins: user.coins + coinsWon });
      addActivityLog(`Scratch Card Win: Credited +${coinsWon} Coins.`, 'REWARD');

      // Trigger standard notifier alert
      const newNotif: NotificationItem = {
        id: 'scratch_' + Date.now(),
        title: 'Scratch Card Winner! 🔮',
        body: `Congratulations, you scratched away the silver veil and won ${coinsWon} Coins!`,
        timestamp: Date.now(),
        read: false,
        type: 'REWARD'
      };
      setNotifications(prevN => [newNotif, ...prevN]);
    }
  };

  // Spin wheel execution
  const triggerSpinWheel = () => {
    if (isSpinning || spinCooldownActive) return;
    setIsSpinning(true);
    setSpinWinner(null);
    
    // Choose result slices: 50, 100, 200, 10, 500, 150
    const rewards = [50, 100, 200, 10, 500, 150];
    const randomIndex = Math.floor(Math.random() * rewards.length);
    const degreesPerSlice = 60;
    const offset = randomIndex * degreesPerSlice + (degreesPerSlice / 2);
    
    // Multiple full spins (5 spins * 360) + target offset
    const finalRot = 1800 + offset;
    setSpinAngle(finalRot);

    setTimeout(() => {
      setIsSpinning(false);
      const chosenCoins = rewards[randomIndex];
      setSpinWinner(chosenCoins);
      setSpinCooldownActive(true);
      updateUser({ coins: user.coins + chosenCoins });
      addActivityLog(`Lucky Wheel Result: Won +${chosenCoins} Coins.`, 'REWARD');

      // Sync notification state
      const newNotif: NotificationItem = {
        id: 'spin_' + Date.now(),
        title: 'Lucky Spin Winner! 🎡',
        body: `You spun the cosmic wheel and landed on the ${chosenCoins} Coins slice!`,
        timestamp: Date.now(),
        read: false,
        type: 'REWARD'
      };
      setNotifications(prev => [newNotif, ...prev]);
    }, 4500);
  };

  // Claim install task reward
  const claimInstallCoins = (task: AppInstallTask) => {
    const updated = appInstalls.map(t => t.id === task.id ? { ...t, status: 'CLAIMED' as const } : t);
    updateAppInstalls(updated);
    updateUser({ coins: user.coins + task.coinReward });
    addActivityLog(`Claimed Install Reward: +${task.coinReward} Coins for ${task.title}.`, 'REWARD');
  };

  // Claim screen-time task reward
  const claimScreenTimeCoins = (task: ScreenTimeTask) => {
    const updated = screenTimeTasks.map(t => t.id === task.id ? { ...t, status: 'CLAIMED' as const } : t);
    updateScreenTimeTasks(updated);
    updateUser({ coins: user.coins + task.coinReward });
    addActivityLog(`Claimed Screen-Time Reward: +${task.coinReward} Coins for ${task.title}.`, 'REWARD');
  };

  // Claim level up task reward
  const claimLevelTimeCoins = (task: LevelUpTask) => {
    const updated = levelTasks.map(t => t.id === task.id ? { ...t, status: 'CLAIMED' as const } : t);
    updateLevelTasks(updated);
    updateUser({ coins: user.coins + task.coinReward });
    addActivityLog(`Claimed Level-Up Reward: +${task.coinReward} Coins for ${task.title}.`, 'REWARD');
  };

  // Claim video reward
  const claimVideoCoins = (task: VideoTask) => {
    const updated = videoTasks.map(v => v.id === task.id ? { ...v, status: 'CLAIMED' as const } : v);
    updateVideoTasks(updated);
    updateUser({ coins: user.coins + task.coinReward });
    addActivityLog(`Claimed Video Watch Reward: +${task.coinReward} Coins for "${task.title}".`, 'REWARD');
  };

  // Process unified ad revenue tracking simulator
  const loadAndPlayAd = () => {
    if (adLoaderPercent > 0 || adPlaying) return;
    setAdModalOpen(true);
    setAdEventsLog(['Initialising ad request...', 'Detecting Mediation providers...', 'Targeting high-eCPM demand streams...']);
    setAdLoaderPercent(5);
    
    // Simulate AppLovin / GAM initialization loader
    const interval = setInterval(() => {
      setAdLoaderPercent(prev => {
        const next = prev + 15;
        if (next >= 100) {
          clearInterval(interval);
          setAdPlaying(true);
          setAdEventsLog(logs => [...logs, 'SDK Callbacks Success.', 'Ad unit mounted safely.', 'Video buffering...', 'Playing rewarded media assets (15 seconds)']);
          
          // Ad runtime sequence
          setTimeout(() => {
            setAdCompleteEnabled(true);
            setAdEventsLog(logs => [...logs, 'Playback reached 100% video milestone.', 'Validation handshake complete. Reward enabled!']);
          }, 4000);
          return 100;
        }
        return next;
      });
    }, 300);
  };

  // Claim callback verified ad reward
  const finishWatchingAd = () => {
    setAdModalOpen(false);
    setAdLoaderPercent(0);
    setAdPlaying(false);
    setAdCompleteEnabled(false);
    
    const rewardCoins = 50;
    updateUser({ coins: user.coins + rewardCoins });
    addActivityLog(`Ad Mediate Reward Validated: +${rewardCoins} Coins credited via Secure Handshake.`, 'REWARD');
    
    const newNotif: NotificationItem = {
      id: 'ad_' + Date.now(),
      title: 'Ad Reward Audited! 📺',
      body: `Validated AppLovin/GAM event. ${rewardCoins} Coins registered in wallet ledger.`,
      timestamp: Date.now(),
      read: false,
      type: 'REWARD'
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // Wallet Cashout Initiator
  const initiateCashout = (method: 'PAYPAL' | 'PIX' | 'GIFT_CARD' | 'CRYPTO', coinsRequired: number, usd: number) => {
    if (user.coins < coinsRequired) {
      alert('Insufficient coin balances for this cashout amount.');
      return;
    }
    if (user.isBanned) {
      alert('Account activity is restricted due to security flag policy.');
      return;
    }

    if (remoteConfig.biometricWithdrawalRequired) {
      // Prompt biometrics unlock layer 
      setBiometricTargetAmount(coinsRequired);
      setBiometricTargetMethod(method);
      setBiometricsModalOpen(true);
    } else {
      executeCashoutFinalize(method, coinsRequired, usd);
    }
  };

  // Safe Cashout register
  const executeCashoutFinalize = (method: string, coins: number, usd: number) => {
    updateUser({ coins: user.coins - coins });
    
    const newTx: WalletTransaction = {
      id: 'tx_sec_' + Math.floor(Math.random() * 90000 + 10000),
      userId: user.uid,
      amountCoins: coins,
      amountUsd: usd,
      paymentMethod: method as any,
      recipientAddress: biometricRecipient || user.email,
      status: 'PENDING',
      timestamp: Date.now()
    };

    setTransactions(prev => [newTx, ...prev]);
    addActivityLog(`Cashout Request Issued: ${usd} USD withdrew via ${method}`, 'REWARD');
    
    const newNotif: NotificationItem = {
      id: 'tx_n_' + Date.now(),
      title: 'Cashout Pending Secure Audit ⏳',
      body: `Your withdrawal of ${usd} USD via ${method} is submitted to admin panel for review.`,
      timestamp: Date.now(),
      read: false,
      type: 'INFO'
    };
    setNotifications(prev => [newNotif, ...prev]);
    
    // Clear modals
    setBiometricsModalOpen(false);
    setBiometricRecipient('');
  };

  return (
    <div className="relative mx-auto max-w-[380px] w-full min-h-[760px] rounded-[42px] border-[8px] border-[#221c3b] bg-[#0c081d] shadow-[0_0_50px_rgba(139,92,246,0.3)] flex flex-col overflow-hidden text-white font-sans purple-glow">
      
      {/* Phone Notch/Header Spacer */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-[22px] bg-[#221c3b] rounded-b-2xl z-50 flex items-center justify-center">
        <div className="w-12 h-1 bg-[#0c081d] rounded-full mr-3"></div>
        <div className="w-2.5 h-2.5 bg-[#0c081d] rounded-full"></div>
      </div>

      {/* Top Phone Layout Margin */}
      <div className="pt-8 px-4 pb-2 flex items-center justify-between text-xs text-purple-300 bg-gradient-to-b from-[#140b2a] to-transparent shrink-0">
        <div className="font-mono text-[10px]">UTC {new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })}</div>
        <div className="flex items-center space-x-2">
          {user.isBanned && <span className="bg-red-500/20 text-red-300 px-1 rounded flex items-center text-[9px] font-semibold"><ShieldAlert className="w-2.5 h-2.5 mr-0.5" /> BANNED</span>}
          {!user.isBanned && (
            <span className="bg-purple-900/40 px-2 py-0.5 rounded-full flex items-center space-x-1 border border-purple-500/20 text-[10px]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Secure API</span>
            </span>
          )}
        </div>
      </div>

      {/* User Dashboard Coin Balance Header */}
      <div className="px-4 pb-4 bg-gradient-to-b from-[#140b2a]/80 to-[#0c081d] select-none text-center">
        <div className="inline-flex items-center space-x-2 bg-purple-950/40 border border-purple-500/30 px-3 py-1 rounded-full backdrop-blur">
          <Coins className="w-4 h-4 text-amber-400 fill-amber-400" />
          <span className="font-mono font-bold text-lg text-amber-300">{user.coins.toLocaleString()}</span>
          <span className="text-purple-300 text-xs">Coins</span>
        </div>
        <div className="mt-2 text-xs text-purple-200/70 flex justify-center items-center space-x-2 font-mono">
          <span>Level {user.level}</span>
          <span className="text-purple-600">•</span>
          <span>FP: {user.hardwareFingerprint.slice(0, 8)}</span>
        </div>
      </div>

      {/* Primary Scrollable Core Viewport */}
      {user.isBanned ? (
        <div className="flex-1 px-6 flex flex-col items-center justify-center text-center space-y-4">
          <div className="p-4 bg-red-950/50 rounded-full border border-red-500/30 text-red-500">
            <AlertTriangle className="w-12 h-12" />
          </div>
          <h2 className="text-xl font-bold font-sans tracking-tight text-red-200">Terminal Access Terminated</h2>
          <p className="text-sm text-purple-300/80 leading-relaxed font-sans">
            Your connection has been flag audited by the Play Integrity & SHA-256 binary validation framework. Multiple clones or system tampering was encountered.
          </p>
          <div className="font-mono text-xs bg-red-950/20 text-red-400 border border-red-900/30 p-2 rounded w-full">
            REF_ERR: ACCESS_ABUSE_CLONE_DETECTED
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-4">
          
          {/* A. HOME VIEW */}
          {activeTab === 'home' && (
            <div className="space-y-4 animate-fade-in">
              
              {/* Rewards Dashboard Bento Block */}
              <div className="grid grid-cols-2 gap-3" id="user-bento-rewards">
                <button 
                  onClick={() => setSpinModalOpen(true)}
                  className="p-3 rounded-2xl glass-panel text-left flex flex-col justify-between h-24 hover:border-purple-500/50 hover:bg-purple-950/20 group"
                  id="btn-spin-wheel"
                >
                  <div className="bg-purple-900/50 p-1.5 rounded-lg w-fit group-hover:scale-110 transition">
                    <RotateCw className="w-4 h-4 text-purple-300" />
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold">Lucky Spin</h3>
                    <p className="text-[10px] text-purple-400">Cooldown: ACTIVE</p>
                  </div>
                </button>

                <button 
                  onClick={() => setScratchModalOpen(true)}
                  className="p-3 rounded-2xl glass-panel text-left flex flex-col justify-between h-24 hover:border-purple-500/50 hover:bg-purple-950/20 group"
                  id="btn-scratch-card"
                >
                  <div className="bg-purple-900/50 p-1.5 rounded-lg w-fit group-hover:scale-110 transition">
                    <Sparkles className="w-4 h-4 text-pink-400" />
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold">Scratch Card</h3>
                    <p className="text-[10px] text-purple-400">Scratch & earn 🔮</p>
                  </div>
                </button>
              </div>

              {/* Mediated Ad Integration Trigger */}
              <div className="glass-panel rounded-2xl p-4 flex items-center justify-between hover:border-purple-500/30">
                <div className="flex items-center space-x-3">
                  <div className="bg-indigo-950/80 p-2 rounded-xl text-indigo-400 border border-indigo-500/20">
                    <Tv className="w-5 h-5 text-indigo-300" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold font-sans">AppLovin / GAM Rewards</h4>
                    <p className="text-[10px] text-purple-300/70 font-sans">Play mediated video +50 Coins</p>
                  </div>
                </div>
                <button 
                  onClick={loadAndPlayAd}
                  className="bg-purple-600 hover:bg-purple-500 text-white font-sans text-xs px-3 py-1.5 rounded-xl font-medium transition select-none"
                  id="btn-play-mediation-ad"
                >
                  Start Ad
                </button>
              </div>

              {/* 1. App Installation Tasks */}
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-purple-200">Device Install Operations</span>
                  <span className="font-mono text-[10px] text-purple-400">{appInstalls.filter(t=>t.status==='CLAIMED').length}/{appInstalls.length} Done</span>
                </div>
                
                <div className="space-y-2.5" id="user-installed-app-list">
                  {appInstalls.map(task => (
                    <div key={task.id} className="p-3 bg-purple-950/20 border border-purple-500/15 rounded-2xl flex items-center justify-between">
                      <div className="flex items-center space-x-3 min-w-0">
                        <div className="bg-indigo-950/60 p-2 rounded-xl text-purple-300 flex-shrink-0">
                          <Download className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h5 className="text-xs font-semibold text-purple-100 truncate">{task.title}</h5>
                          <p className="text-[10px] text-purple-400 truncate">{task.packageName}</p>
                        </div>
                      </div>

                      <div className="shrink-0 flex items-center space-x-2">
                        {task.status === 'PENDING' && (
                          <button 
                            onClick={() => {
                              setSelectedInstall(task);
                              setInstallProgress(0);
                              setIsInstalling(true);
                            }}
                            className="bg-purple-800 hover:bg-purple-700 text-purple-100 text-[10px] font-bold px-2.5 py-1 rounded-lg transition"
                          >
                            +{task.coinReward}
                          </button>
                        )}
                        {task.status === 'INSTALLED' && (
                          <button 
                            onClick={() => {
                              // Direct status mock call to VERIFIED
                              const updated = appInstalls.map(t => t.id === task.id ? { ...t, status: 'VERIFIED' as const } : t);
                              updateAppInstalls(updated);
                              addActivityLog(`SHA-256 package check completed on: ${task.packageName}`, 'SYSTEM');
                            }}
                            className="bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg transition"
                          >
                            Verify Signatures
                          </button>
                        )}
                        {task.status === 'VERIFIED' && (
                          <button 
                            onClick={() => claimInstallCoins(task)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg flex items-center"
                          >
                            <Coins className="w-3 h-3 mr-1" /> Claim
                          </button>
                        )}
                        {task.status === 'CLAIMED' && (
                          <span className="text-emerald-400 text-xs font-bold border border-emerald-500/20 px-2 py-0.5 rounded-lg bg-emerald-950/20 flex items-center">
                            <Check className="w-3.5 h-3.5 mr-0.5" /> Checked
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 2. Screen-Time tracking Tasks */}
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-purple-200">Active Screen-Time Tasks</span>
                  <span className="font-mono text-[10px] text-purple-400">Real-Time Tracker</span>
                </div>
                
                <div className="space-y-2.5">
                  {screenTimeTasks.map(task => {
                    const completed = task.progressMinutes >= task.requiredMinutes;
                    const percent = Math.min(100, Math.floor((task.progressMinutes / task.requiredMinutes) * 100));

                    return (
                      <div key={task.id} className="p-3 bg-purple-950/20 border border-purple-500/15 rounded-2xl space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2.5">
                            <div className="bg-purple-900/40 p-1.5 rounded-lg text-amber-400">
                              <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
                            </div>
                            <div>
                              <h5 className="text-xs font-semibold">{task.title}</h5>
                              <p className="text-[9px] text-purple-400">Package: {task.packageName}</p>
                            </div>
                          </div>

                          <div className="shrink-0">
                            {task.status === 'COMPLETED' ? (
                              <button 
                                onClick={() => claimScreenTimeCoins(task)}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg flex items-center"
                              >
                                <Coins className="w-3 h-3 mr-1" /> Claim +{task.coinReward}
                              </button>
                            ) : task.status === 'CLAIMED' ? (
                              <span className="text-emerald-400 text-[10px] font-bold border border-emerald-500/20 px-2 py-0.5 rounded bg-emerald-950/20">Claimed</span>
                            ) : (
                              <div className="text-[10px] text-amber-400 font-mono font-semibold bg-amber-950/20 px-2 py-0.5 border border-amber-500/25 rounded">
                                {task.progressMinutes} / {task.requiredMinutes} Mins
                              </div>
                            )}
                          </div>
                        </div>

                        {task.status !== 'CLAIMED' && (
                          <div className="space-y-1">
                            <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-purple-500 to-amber-400 transition-all duration-300" style={{ width: `${percent}%` }}></div>
                            </div>
                            <div className="flex justify-between text-[8px] text-purple-400 font-mono">
                              <span>0 Mins</span>
                              <span>{percent}% Complete</span>
                              <span>{task.requiredMinutes} Mins</span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. Level-Based Tasks */}
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-purple-200">Level-Based Milestones</span>
                  <Award className="w-4 h-4 text-amber-500" />
                </div>
                
                <div className="space-y-2.5">
                  {levelTasks.map(task => (
                    <div key={task.id} className="p-3 bg-purple-950/20 border border-purple-500/15 rounded-2xl flex items-center justify-between">
                      <div className="min-w-0">
                        <h5 className="text-xs font-semibold truncate">{task.title}</h5>
                        <p className="text-[9px] text-purple-400">Requires Level {task.targetLevel} (Current: {task.currentLevel})</p>
                      </div>

                      <div className="shrink-0 flex items-center space-x-2">
                        {task.status === 'IN_PROGRESS' && (
                          <button 
                            onClick={() => {
                              // Fast level completion triggers
                              const updated = levelTasks.map(t => t.id === task.id ? { ...t, currentLevel: t.targetLevel, status: 'COMPLETED' as const } : t);
                              updateLevelTasks(updated);
                              addActivityLog(`Level up milestone reached for: ${task.packageName}`, 'SYSTEM');
                            }}
                            className="bg-purple-900 border border-purple-700 hover:bg-purple-800 text-purple-300 text-[9px] font-bold px-2 py-1 rounded-lg transition"
                          >
                            Sim LevelUp
                          </button>
                        )}
                        {task.status === 'COMPLETED' && (
                          <button 
                            onClick={() => claimLevelTimeCoins(task)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg flex items-center"
                          >
                            <Coins className="w-3 h-3 mr-1" /> Claim +{task.coinReward}
                          </button>
                        )}
                        {task.status === 'CLAIMED' && (
                          <span className="text-emerald-400 text-xs font-bold border border-emerald-500/20 px-2 py-0.5 rounded bg-emerald-950/20 flex items-center">
                            <Check className="w-3 h-3 mr-1" /> Credited
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Video Tasks Container */}
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-purple-200">Video Progression Checkpoints</span>
                  <span className="font-mono text-[10px] text-purple-400">YouTube Iframe API</span>
                </div>
                
                <div className="space-y-2.5" id="user-video-tasks-list">
                  {videoTasks.map(task => (
                    <div key={task.id} className="p-3 bg-purple-950/20 border border-purple-500/15 rounded-2xl flex items-center justify-between">
                      <div className="flex items-center space-x-3 min-w-0">
                        <div className="relative w-12 h-10 rounded-lg overflow-hidden bg-black flex-shrink-0">
                          <img src={task.thumbnailUrl} alt="Thumbnail" referrerPolicy="no-referrer" className="w-full h-full object-cover opacity-60" />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Play className="w-3 h-3 text-white fill-white" />
                          </div>
                        </div>
                        <div className="min-w-0">
                          <h5 className="text-xs font-semibold truncate text-purple-100">{task.title}</h5>
                          <p className="text-[9px] text-purple-400">Duration: {task.durationSeconds}s (~{task.coinReward} Coins)</p>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {task.status === 'PENDING' && (
                          <button 
                            onClick={() => {
                              setActiveVideoToWatch(task);
                              setVideoPlayProgress(0);
                              setIsVideoPlaying(true);
                            }}
                            className="bg-purple-600 hover:bg-purple-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg transition"
                          >
                            Watch
                          </button>
                        )}
                        {task.status === 'WATCHING' && (
                          <span className="text-amber-400 font-mono text-[10px]">Watching...</span>
                        )}
                        {task.status === 'COMPLETED' && (
                          <button 
                            onClick={() => claimVideoCoins(task)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg"
                          >
                            Claim
                          </button>
                        )}
                        {task.status === 'CLAIMED' && (
                          <span className="text-emerald-400 text-[10px] font-bold">Finished</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* B. WALLET VIEW */}
          {activeTab === 'wallet' && (
            <div className="space-y-4 animate-fade-in" id="wallet-screen-container">
              <div className="p-4 bg-gradient-to-r from-purple-900/60 to-indigo-900/60 border border-purple-500/30 rounded-3xl text-center">
                <p className="text-xs text-purple-300">Equivalent Available Exchange Balance</p>
                <div className="my-1.5 text-2xl font-bold tracking-tight text-emerald-300 font-mono">
                  ${(user.coins / 1000).toFixed(2)} USD
                </div>
                <p className="text-[10px] text-purple-400 font-mono">Secure ledger ID: {user.uid}</p>
              </div>

              {/* Cashout Options list */}
              <div>
                <h4 className="text-xs font-semibold text-purple-200 mb-2">Select Cashed Exchange Gateway</h4>
                
                <div className="space-y-2.5">
                  {[
                    { id: 'pay_paypal', tag: 'PAYPAL', label: 'PayPal Instant Cashout', desc: 'Secure automated processing (Min 2,000 Coins)', coins: 2000, value: 2.00, icon: 'Wallet' },
                    { id: 'pay_pix', tag: 'PIX', label: 'PIX Direct Transfers', desc: 'Br-real bank routing payload (Min 5,000 Coins)', coins: 5000, value: 5.00, icon: 'Tv' },
                    { id: 'pay_crypto', tag: 'CRYPTO', label: 'Crypto Network Payouts', desc: 'Solana or Ethereum wallet transfer (Min 10,000 Coins)', coins: 10000, value: 10.00, icon: 'Coins' }
                  ].map(option => (
                    <button 
                      key={option.id}
                      onClick={() => initiateCashout(option.tag as any, option.coins, option.value)}
                      className="w-full p-3 bg-purple-950/20 border border-purple-500/15 rounded-2xl flex items-center justify-between text-left hover:border-purple-500/50 hover:bg-purple-950/40 transition"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="bg-purple-900/40 p-2 rounded-xl text-purple-300">
                          {option.tag === 'CRYPTO' ? <Coins className="w-5 h-5 text-purple-300" /> : <Wallet className="w-5 h-5 text-indigo-300" />}
                        </div>
                        <div>
                          <h5 className="text-xs font-bold">{option.label}</h5>
                          <p className="text-[9px] text-purple-400">{option.desc}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs font-bold text-emerald-300 font-mono">${option.value.toFixed(2)}</div>
                        <div className="text-[9px] text-purple-400">{option.coins} Coins</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Transactions logs */}
              <div>
                <h4 className="text-xs font-semibold text-purple-200 mb-2">Cashout History Log</h4>
                <div className="space-y-2 bg-purple-950/10 border border-purple-500/10 p-2 rounded-2xl max-h-40 overflow-y-auto">
                  {transactions.length === 0 ? (
                    <p className="text-[10px] text-purple-400 text-center py-4">No historic withdrawals found on record.</p>
                  ) : (
                    transactions.map(tx => (
                      <div key={tx.id} className="flex items-center justify-between border-b border-purple-950/40 pb-2 mb-2 last:border-none last:pb-0 last:mb-0 text-xs">
                        <div>
                          <div className="font-bold">{tx.paymentMethod} Payment</div>
                          <div className="text-[8px] text-purple-400 font-mono">{new Date(tx.timestamp).toLocaleDateString()} • {tx.recipientAddress}</div>
                        </div>
                        <div className="text-right font-mono">
                          <div className="text-[10px] text-amber-300">-{tx.amountCoins} Coins</div>
                          <div className={`text-[9px] ${tx.status === 'COMPLETED' ? 'text-emerald-400' : tx.status === 'REJECTED' ? 'text-red-400' : 'text-amber-400'}`}>
                            {tx.status}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* C. PROFILE VIEW */}
          {activeTab === 'profile' && (
            <div className="space-y-4 animate-fade-in" id="profile-screen-container">
              <div className="flex flex-col items-center text-center p-3">
                <div className="relative w-16 h-16 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 p-0.5 shadow-[0_0_15px_rgba(147,51,234,0.4)]">
                  <div className="w-full h-full rounded-full bg-[#0c081d] flex items-center justify-center">
                    <User className="w-8 h-8 text-purple-300" />
                  </div>
                  <div className="absolute bottom-0 right-0 bg-purple-500 text-white rounded-full p-1 border-2 border-[#0c081d]">
                    <Award className="w-3.5 h-3.5 text-amber-300" />
                  </div>
                </div>
                
                <h3 className="mt-3 text-sm font-bold">{user.displayName}</h3>
                <p className="text-[10px] text-purple-400 font-mono mt-0.5">{user.email}</p>
                <div className="mt-2 bg-gradient-to-r from-purple-950/80 to-indigo-950/80 px-4 py-1.5 rounded-full border border-purple-500/20 text-[10px] text-purple-300">
                  Secured Device Key: <span className="font-mono text-amber-300">{user.hardwareFingerprint.slice(0, 10)}...</span>
                </div>
              </div>

              {/* Security parameters */}
              <div className="p-4 bg-purple-950/15 border border-purple-500/10 rounded-2xl space-y-2.5">
                <h4 className="text-xs font-semibold text-purple-300">Integrity Parameters Check</h4>
                
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between pb-1 border-b border-purple-950/30">
                    <span className="text-purple-400">Play Integrity Attestation:</span>
                    <span className="text-emerald-400 font-mono font-semibold">MEETS_STRONG</span>
                  </div>
                  <div className="flex justify-between pb-1 border-b border-purple-950/30">
                    <span className="text-purple-400">Fingerprint Encryption Hash:</span>
                    <span className="text-purple-300 font-mono">0x8f435...c0</span>
                  </div>
                  <div className="flex justify-between pb-1 border-b border-purple-950/30">
                    <span className="text-purple-400">Device Simulator check:</span>
                    <span className={user.virtualDeviceDetected ? 'text-red-400 font-semibold' : 'text-emerald-400 font-mono'}>
                      {user.virtualDeviceDetected ? 'DETECTORS_TRIGGERED' : 'PASS'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-purple-400">Duplicate Cloner signature:</span>
                    <span className={user.clonerDetected ? 'text-red-400 font-semibold' : 'text-emerald-400 font-mono'}>
                      {user.clonerDetected ? 'CLONE_FOUND' : 'PASS'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Developer Bypass Sandbox */}
              <div className="p-3 bg-indigo-950/20 border border-indigo-500/20 rounded-2xl space-y-2">
                <div className="flex items-center space-x-2 text-indigo-400">
                  <ShieldCheck className="w-4 h-4" />
                  <span className="text-[10px] font-bold font-mono tracking-tight text-indigo-300">SANDBOX SIMULATOR HARNESS</span>
                </div>
                <p className="text-[9px] text-purple-300/80 leading-normal">
                  Inject simulated attacks to inspect how the dynamic anti-cheat rules auto-lock user sessions.
                </p>
                <div className="grid grid-cols-2 gap-2 text-[9px] font-mono">
                  <button 
                    onClick={() => {
                      updateUser({ virtualDeviceDetected: true });
                      triggerSecurityBreach('EMULATOR_DETECTED');
                    }}
                    className="p-1 px-1.5 bg-red-950/40 hover:bg-red-950/60 border border-red-500/20 text-red-300 rounded text-center transition"
                  >
                    Sim Emulator VM
                  </button>
                  <button 
                    onClick={() => {
                      updateUser({ clonerDetected: true });
                      triggerSecurityBreach('CLONER_APP_DETECTED');
                    }}
                    className="p-1 px-1.5 bg-red-950/40 hover:bg-red-950/60 border border-red-500/20 text-red-300 rounded text-center transition"
                  >
                    Sim Cloner Space
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* D. NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="space-y-3 animate-fade-in" id="notifications-screen-container">
              <div className="flex justify-between items-center px-1">
                <h4 className="text-xs font-semibold text-purple-200">System Notification Stream</h4>
                <button 
                  onClick={() => {
                    const marked = notifications.map(n => ({ ...n, read: true }));
                    setNotifications(marked);
                  }}
                  className="text-purple-400 hover:text-purple-300 text-[10px] font-mono"
                >
                  Mark all read
                </button>
              </div>

              <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                {notifications.length === 0 ? (
                  <p className="text-[10px] text-purple-400 text-center py-6">You have no alerts.</p>
                ) : (
                  notifications.map(notif => (
                    <div 
                      key={notif.id} 
                      className={`p-3 rounded-2xl border transition ${
                        notif.read ? 'bg-purple-950/10 border-purple-500/10 text-purple-300/80' : 'bg-purple-950/25 border-purple-500/25 text-white'
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <div className={`p-1.5 rounded-lg shrink-0 ${
                          notif.type === 'REWARD' ? 'bg-emerald-950 text-emerald-400' :
                          notif.type === 'SECURITY' ? 'bg-red-950 text-red-400' :
                          'bg-purple-900 text-purple-300'
                        }`}>
                          {notif.type === 'REWARD' ? <Coins className="w-3.5 h-3.5" /> : 
                           notif.type === 'SECURITY' ? <AlertTriangle className="w-3.5 h-3.5" /> : 
                           <Bell className="w-3.5 h-3.5" />}
                        </div>
                        <div className="min-w-0">
                          <h6 className="text-xs font-semibold leading-snug">{notif.title}</h6>
                          <p className="text-[10px] text-purple-400 mt-0.5 leading-normal">{notif.body}</p>
                          <span className="text-[8px] text-purple-500/80 font-mono block mt-1">
                            {new Date(notif.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* E. SETTINGS VIEW */}
          {activeTab === 'settings' && (
            <div className="space-y-4 animate-fade-in" id="settings-screen-container">
              <div className="p-3 bg-purple-950/10 border border-purple-500/10 space-y-4 rounded-2xl">
                <h4 className="text-xs font-semibold text-purple-200">Core Security Credentials</h4>
                
                <div className="space-y-4 text-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="font-medium text-purple-200">Biometric Verification</h5>
                      <p className="text-[9px] text-purple-400 leading-normal">Require fingerprint authentication before withdrawals.</p>
                    </div>
                    <button 
                      onClick={() => updateUser({ biometricsEnabled: !user.biometricsEnabled })}
                      className={`w-9 h-5 rounded-full transition relative shrink-0 ${user.biometricsEnabled ? 'bg-purple-600' : 'bg-purple-950/50 border border-purple-500/20'}`}
                    >
                      <span className={`absolute top-0.5 w-[14px] h-[14px] rounded-full bg-white transition-all ${user.biometricsEnabled ? 'right-0.5' : 'left-0.5'}`}></span>
                    </button>
                  </div>

                  <div className="pt-2 border-t border-purple-950 flex items-center justify-between">
                    <div>
                      <h5 className="font-medium text-purple-200">Telemetry Hardware ID</h5>
                      <p className="text-[9px] text-purple-400 font-mono">{user.hardwareFingerprint}</p>
                    </div>
                    <Fingerprint className="w-4 h-4 text-purple-400" />
                  </div>
                </div>
              </div>

              <div className="p-3 bg-purple-950/10 border border-purple-500/10 space-y-2 rounded-2xl text-[10px] leading-relaxed text-purple-300">
                <h4 className="font-semibold text-purple-200 text-xs">Platform Specifications</h4>
                <p><strong>Applet ID:</strong> b539f060-3435-4233-a4aa-438e96bd95e8</p>
                <p><strong>Database Type:</strong> Firebase Cloud Firestore</p>
                <p><strong>Ad Mediation:</strong> Max/GAM Adapter (Active)</p>
                <p><strong>Play Integrity:</strong> Strong Attestation Engaged</p>
              </div>
            </div>
          )}

        </div>
      )}

      {/* FIXED CORE MODALS BLOCK */}

      {/* 1. Spin Wheel Modal Screen */}
      {spinModalOpen && (
        <div className="absolute inset-0 bg-black/90 backdrop-blur-md z-[100] flex flex-col items-center justify-center p-6 text-center select-none" id="spin-wheel-modal">
          <button 
            onClick={() => setSpinModalOpen(false)}
            className="absolute top-8 right-6 p-1 bg-purple-950/40 rounded-full border border-purple-500/40 text-purple-300"
            id="close-spin-modal"
          >
            <X className="w-5 h-5" />
          </button>

          <h3 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">LUCKY WHEEL</h3>
          <p className="text-[10px] text-purple-300/80 mb-6 font-mono">Antispeed-tamper verified checks</p>

          <div className="relative w-64 h-64 mb-6 flex items-center justify-center">
            {/* Pointer marker */}
            <div className="absolute -top-1.5 w-6 h-6 bg-amber-400 border-2 border-white rounded-b-full z-40 shadow-lg" style={{ clipPath: 'polygon(50% 100%, 0 0, 100% 0)' }}></div>
            
            {/* Spinning Wheel */}
            <div 
              style={{ 
                transform: `rotate(${spinAngle}deg)`,
                transition: isSpinning ? 'transform 4.5s cubic-bezier(0.1, 0.8, 0.1, 1)' : 'none'
              }}
              className="w-full h-full rounded-full border-[6px] border-purple-600 bg-purple-950 shadow-[0_0_30px_rgba(168,85,247,0.5)] relative overflow-hidden"
            >
              {/* Circular SVG Wheel segments */}
              <svg viewBox="0 0 100 100" className="w-full h-full rotate-[90deg]">
                {/* Segments: 50, 100, 200, 10, 500, 150 */}
                {[
                  { deg: 0, text: '50 🪙', color: '#1a103c' },
                  { deg: 60, text: '100 🪙', color: '#31105e' },
                  { deg: 120, text: '200 🪙', color: '#4c128c' },
                  { deg: 180, text: '10 🪙', color: '#1a103c' },
                  { deg: 240, text: '500 🪙', color: '#581c87' },
                  { deg: 300, text: '150 🪙', color: '#4c128c' }
                ].map((s, idx) => (
                  <g key={idx} transform={`rotate(${s.deg} 50 50)`}>
                    <path d="M 50,50 L 50,0 A 50,50 0 0,1 93.3,25 Z" fill={s.color} stroke="rgba(255,255,255,0.06)" />
                    <text x="68" y="24" transform="rotate(30 68 24)" fill="#ffffff" fontSize="4.5" fontWeight="bold" textAnchor="middle" className="font-sans">
                      {s.text}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
            
            {/* Core spinner knob */}
            <div className="absolute w-12 h-12 rounded-full bg-purple-950 border-4 border-amber-400 flex items-center justify-center shadow-lg z-30">
              <Sparkles className="w-5 h-5 text-amber-400" />
            </div>
          </div>

          <div className="space-y-4 w-full px-4">
            {spinWinner !== null && (
              <div className="p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-2xl animate-bounce">
                <span className="text-xs text-purple-300 block">Payout claim Success!</span>
                <span className="text-sm font-bold text-emerald-400">+{spinWinner} Coins registered</span>
              </div>
            )}

            <button 
              disabled={isSpinning || spinCooldownActive}
              onClick={triggerSpinWheel}
              className={`w-full py-3 rounded-2xl font-bold font-sans transition select-none ${
                isSpinning ? 'bg-purple-900 border border-purple-800 text-purple-400' :
                spinCooldownActive ? 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed' :
                'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-md hover:shadow-purple-500/30'
              }`}
            >
              {isSpinning ? 'Spun validation active...' : spinCooldownActive ? 'Spun Cooldown engaged' : 'Spin Wheel'}
            </button>
            {spinCooldownActive && (
              <p className="text-[10px] text-purple-400 font-mono">Anti clock tamper check enforced (4hr Cooldown simulates immediately upon reset)</p>
            )}
          </div>
        </div>
      )}

      {/* 2. Interactive Scratch Card Modal */}
      {scratchModalOpen && (
        <div className="absolute inset-0 bg-black/90 backdrop-blur-md z-[100] flex flex-col items-center justify-center p-6 text-center select-none" id="scratch-modal-box">
          <button 
            onClick={() => setScratchModalOpen(false)}
            className="absolute top-8 right-6 p-1 bg-purple-950/40 rounded-full border border-purple-500/40 text-purple-300"
            id="close-scratch-modal"
          >
            <X className="w-5 h-5" />
          </button>

          <h3 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">COSMIC SCRATCH</h3>
          <p className="text-[10px] text-purple-300/80 mb-6 font-mono font-bold">Brush transparency checked</p>

          <div className="relative w-64 h-64 rounded-3xl border-4 border-purple-600 overflow-hidden bg-purple-950 flex items-center justify-center mb-6 shadow-2xl">
            {/* Underlying prize container */}
            <div className="absolute flex flex-col items-center text-center p-4">
              <Coins className="w-10 h-10 text-amber-400 fill-amber-400 drop-shadow-md animate-bounce" />
              <h4 className="text-sm text-purple-300 font-mono font-semibold mt-2">PRIZE REVEALED</h4>
              <div className="text-2xl font-black font-sans tracking-wide text-amber-300">+{scratchReward} COINS</div>
              <p className="text-[9px] text-purple-500 font-mono mt-1">Transaction logged</p>
            </div>

            {/* Scraping Canvas Foil Overlay */}
            <canvas 
              ref={scratchCanvasRef}
              width={256}
              height={256}
              onMouseMove={handleScratchMove}
              onTouchMove={handleScratchMove}
              className={`absolute top-0 left-0 w-full h-full scratch-canvas transition-opacity duration-500 ${scratchRevealed ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
              id="scratchcard-canvas-element"
            />
          </div>

          <div className="space-y-3 w-full px-4">
            {scratchRevealed && (
              <div className="p-3 bg-emerald-950/30 border border-emerald-500/20 rounded-2xl">
                <span className="text-xs text-emerald-400 font-bold block">Foil Integrity cleared &gt; 50%</span>
                <span className="text-[10px] text-purple-300">Reward successfully added to user ledger!</span>
              </div>
            )}
            
            <button 
              onClick={() => {
                setScratchReward(Math.floor(Math.random() * 300) + 100);
                // Force scratch-foil repainting
                const canvas = scratchCanvasRef.current;
                if (canvas) {
                  const ctx = canvas.getContext('2d');
                  if (ctx) {
                    ctx.globalCompositeOperation = 'source-over';
                    ctx.fillStyle = '#4b2e83';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.fillStyle = '#ffffff';
                    ctx.fillText('SCRATCH TO REVEAL 🔮', canvas.width / 2, canvas.height / 2 + 5);
                  }
                }
                setScratchRevealed(false);
              }}
              className="w-full py-2 bg-purple-900 border border-purple-700 font-sans hover:bg-purple-800 text-purple-100 text-xs rounded-xl font-bold transition select-none"
            >
              Reset Foil
            </button>
          </div>
        </div>
      )}

      {/* 3. YouTube/Video progress Modal */}
      {activeVideoToWatch && (
        <div className="absolute inset-0 bg-black/95 z-[120] flex flex-col justify-between p-6">
          <div className="flex justify-between items-center bg-purple-950/40 p-2.5 rounded-2xl border border-purple-500/10">
            <div className="min-w-0 pr-2">
              <h4 className="text-xs font-bold leading-snug truncate text-purple-200">Checking YouTube Iframe API</h4>
              <p className="text-[9px] text-purple-400 font-mono">Progress: {videoPlayProgress}s / {activeVideoToWatch.durationSeconds}s</p>
            </div>
            <button 
              onClick={() => {
                setActiveVideoToWatch(null);
                setIsVideoPlaying(false);
              }}
              className="p-1 text-purple-400 hover:text-purple-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Virtual YouTube Player view */}
          <div className="w-full aspect-video rounded-2xl overflow-hidden border border-purple-500/20 bg-purple-950/80 relative flex items-center justify-center">
            {/* Virtual video content mockup */}
            <div className="absolute inset-0 bg-cover bg-center opacity-30" style={{ backgroundImage: `url(${activeVideoToWatch.thumbnailUrl})` }} />
            
            <div className="relative text-center z-10 px-4 space-y-3">
              <Video className="w-10 h-10 text-purple-400 mx-auto animate-pulse" />
              <div className="text-[11px] text-purple-300 leading-normal max-w-xs mx-auto">
                {isVideoPlaying ? 'Active tracking session running...' : 'Playback is currently paused.'}
              </div>
              <div className="flex justify-center space-x-3">
                <button 
                  onClick={() => setIsVideoPlaying(!isVideoPlaying)}
                  className="bg-purple-600 hover:bg-purple-500 text-white text-xs font-mono font-semibold px-4 py-1.5 rounded-lg transition"
                >
                  {isVideoPlaying ? 'Pause Video' : 'Resume Playback'}
                </button>
              </div>
            </div>

            {/* Bottom Timed progress lines */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-purple-950">
              <div className="h-full bg-red-500 transition-all duration-1000" style={{ width: `${(videoPlayProgress / activeVideoToWatch.durationSeconds) * 100}%` }}></div>
            </div>
          </div>

          <div className="p-4 bg-purple-950/20 border border-purple-500/10 rounded-3xl text-center text-xs leading-normal space-y-1 select-none">
            <span className="font-bold text-amber-300 block">Rewards lock status</span>
            <span className="text-purple-300/80 font-sans text-[10px]">
              You will get {activeVideoToWatch.coinReward} Coins. Closing early or using speed-bypasses blocks confirmation.
            </span>
          </div>
        </div>
      )}

      {/* 4. App install simulation loader */}
      {selectedInstall && isInstalling && (
        <div className="absolute inset-0 bg-black/85 backdrop-blur-sm z-[110] flex flex-col items-center justify-center p-6 text-center">
          <div className="p-4 bg-purple-950/50 border border-purple-500/20 rounded-full animate-bounce text-purple-400">
            <Smartphone className="w-10 h-10 text-purple-300" />
          </div>
          <h4 className="text-md font-bold mt-4">Simulating Android Broadcast</h4>
          <p className="text-[10px] bg-purple-950 text-purple-400 px-3 py-1 rounded font-mono mt-1">Intent.ACTION_PACKAGE_ADDED</p>
          
          <div className="w-48 h-2 bg-purple-950 rounded-full overflow-hidden mt-6">
            <div className="h-full bg-purple-500" style={{ width: `${installProgress}%` }}></div>
          </div>
          <p className="text-[10px] text-purple-300 mt-2 font-mono">{installProgress}% complete</p>
        </div>
      )}

      {/* 5. Biometric Withdrawal Security screen */}
      {biometricsModalOpen && biometricTargetAmount !== null && (
        <div className="absolute inset-0 bg-black/95 z-[150] flex flex-col items-center justify-center p-6 text-center" id="biometrics-unlock-modal">
          <div className="p-4 bg-purple-950/40 rounded-full border border-purple-500/30 text-purple-300 animate-pulse">
            <Fingerprint className="w-16 h-16 text-purple-400" />
          </div>
          
          <h4 className="text-lg font-bold font-sans mt-6">Authorize Withdrawal</h4>
          <p className="text-[11px] text-purple-300/80 mt-1.5 leading-relaxed max-w-xs">
            Confirming withdrawal request of <span className="text-emerald-300 font-bold">${(biometricTargetAmount / 1000).toFixed(2)} USD</span> ({biometricTargetAmount.toLocaleString()} Coins) via <span className="text-purple-300 font-bold font-mono">{biometricTargetMethod}</span>
          </p>

          <input 
            type="text" 
            placeholder={`Enter target ${biometricTargetMethod} Address / Email`}
            value={biometricRecipient}
            onChange={(e) => setBiometricRecipient(e.target.value)}
            className="w-full bg-[#140b2a] border border-purple-500/30 font-sans rounded-2xl p-3 text-xs leading-none text-white my-6 outline-none text-center focus:border-purple-500"
            id="biometrics-payout-recipient-input"
          />

          <div className="flex space-x-3 w-full">
            <button 
              onClick={() => {
                setBiometricsModalOpen(false);
                setBiometricRecipient('');
              }}
              className="flex-1 bg-slate-900 border border-slate-800 text-slate-400 py-3 rounded-2xl text-xs font-semibold"
            >
              Cancel
            </button>
            <button 
              disabled={!biometricRecipient}
              onClick={() => {
                executeCashoutFinalize(biometricTargetMethod, biometricTargetAmount, biometricTargetAmount / 1000);
              }}
              className="flex-1 bg-purple-600 hover:bg-purple-500 text-white py-3 rounded-2xl text-xs font-semibold disabled:bg-purple-900/40 disabled:text-purple-500"
              id="confirm-biometric-verification"
            >
              Authenticate PIN
            </button>
          </div>
          <p className="text-[8px] text-purple-500 font-mono mt-4">Verified by com.purple.engine.BiometricAuthModule</p>
        </div>
      )}

      {/* 6. Mediate Ad Loader Screen */}
      {adModalOpen && (
        <div className="absolute inset-0 bg-black/95 z-[160] flex flex-col justify-between p-6 select-none" id="mediation-ad-unit-modal">
          <div className="text-center space-y-1">
            <div className="bg-purple-950/40 border border-purple-500/15 py-1 px-3 rounded-full text-[9px] font-mono text-purple-400 w-fit mx-auto">
              Unified Mediation API: {remoteConfig.adMediationProvider} ACTIVE
            </div>
            <h4 className="text-md font-bold mt-2">Connecting AppLovin MAX / Google Ad Manager</h4>
          </div>

          <div className="flex-1 my-6 flex flex-col justify-center items-center">
            {adPlaying ? (
              <div className="space-y-4">
                <Video className="w-12 h-12 text-pink-500 fill-pink-500/30 mx-auto animate-pulse" />
                <p className="text-[11px] text-purple-300 font-mono leading-relaxed max-w-sm mx-auto">
                  Rewarded Ad stream running. Callback security handshake is protecting reward allocation logic.
                </p>
              </div>
            ) : (
              <div className="space-y-4 w-full">
                <div className="w-12 h-12 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin mx-auto" />
                <p className="text-[10px] text-indigo-300 font-mono">Loading dynamic eCPM placement payloads...</p>
              </div>
            )}

            <div className="mt-6 w-full max-h-24 bg-black/60 p-2.5 rounded-xl border border-purple-500/10 text-[8px] font-mono text-left text-purple-400 overflow-y-auto space-y-1">
              {adEventsLog.map((log, idx) => (
                <div key={idx} className="truncate">&gt; {log}</div>
              ))}
            </div>
          </div>

          <div className="flex space-x-3 shrink-0">
            <button 
              onClick={() => {
                setAdModalOpen(false);
                setAdLoaderPercent(0);
                setAdPlaying(false);
                setAdCompleteEnabled(false);
              }}
              className="flex-1 bg-slate-900 border border-slate-800 text-slate-400 py-2.5 rounded-xl text-xs font-semibold"
            >
              Skip Ad
            </button>
            <button 
              disabled={!adCompleteEnabled}
              onClick={finishWatchingAd}
              className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition ${
                adCompleteEnabled ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-slate-900/60 text-slate-600 border border-slate-800'
              }`}
              id="confirm-ad-completion-reward"
            >
              Claim +50 Coins
            </button>
          </div>
        </div>
      )}

      {/* FOOTER TAB SELECT navigation elements */}
      <div className="h-[62px] border-t border-[#221c3b] bg-[#0c081d]/90 backdrop-blur shrink-0 flex items-center justify-around px-2 z-40 select-none pb-1">
        {[
          { tab: 'home' as const, icon: Smartphone, label: 'Earnings' },
          { tab: 'wallet' as const, icon: Wallet, label: 'Wallet' },
          { tab: 'profile' as const, icon: User, label: 'Integrity' },
          { tab: 'notifications' as const, icon: Bell, badge: notifications.filter(n=>!n.read).length, label: 'Alerts' },
          { tab: 'settings' as const, icon: Settings, label: 'Config' }
        ].map(item => {
          const Icon = item.icon;
          const isAct = activeTab === item.tab;
          
          return (
            <button
              key={item.tab}
              onClick={() => setActiveTab(item.tab)}
              className={`flex flex-col items-center justify-center relative w-12 h-12 rounded-xl transition ${isAct ? 'text-purple-400' : 'text-purple-300/60 hover:text-purple-300'}`}
              id={`nav-tab-${item.tab}`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {item.badge ? (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[14px] h-[14px] rounded-full bg-purple-600 text-[8px] font-bold text-white flex items-center justify-center border border-[#0c081d] px-0.5">
                    {item.badge}
                  </span>
                ) : null}
              </div>
              <span className="text-[8px] mt-1 font-medium font-sans">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
