import { useState, useEffect, useCallback } from 'react';
import { AppState, FeatureType, CleanItem, SafeFile, ProtectionSetting, BatteryReading } from '../types';
import * as api from '../utils/deviceApi';

const DEFAULT_PROTECTION_SETTINGS: ProtectionSetting[] = [
  { id: 'dark_mode', name: 'Dark Mode', description: 'Reduces OLED power consumption', enabled: false, icon: '🌙', estimatedSavings: 8 },
  { id: 'power_save', name: 'Power Saving', description: 'Limits background processes', enabled: false, icon: '⚡', estimatedSavings: 15 },
  { id: 'sync', name: 'Background Sync', description: 'Reduces data sync frequency', enabled: true, icon: '🔄', estimatedSavings: 5 },
  { id: 'location', name: 'Location Services', description: 'Turn off when not needed', enabled: true, icon: '📍', estimatedSavings: 10 },
  { id: 'bluetooth', name: 'Bluetooth', description: 'Auto-off when idle', enabled: false, icon: '📶', estimatedSavings: 3 },
  { id: 'animations', name: 'Reduce Animations', description: 'Less GPU usage', enabled: false, icon: '✨', estimatedSavings: 5 },
  { id: 'brightness', name: 'Auto Brightness', description: 'Adaptive screen brightness', enabled: true, icon: '🔆', estimatedSavings: 12 },
  { id: 'haptic', name: 'Haptic Feedback', description: 'Reduce vibration', enabled: false, icon: '📳', estimatedSavings: 2 },
];

function generateCleanItems(): CleanItem[] {
  return [
    { id: 'cache1', name: 'App Cache Files', category: 'cache', size: Math.random() * 500 + 100, selected: true, description: 'Temporary app data' },
    { id: 'cache2', name: 'Browser Cache', category: 'cache', size: Math.random() * 300 + 50, selected: true, description: 'Web browser temporary files' },
    { id: 'cache3', name: 'System Cache', category: 'cache', size: Math.random() * 200 + 50, selected: true, description: 'Android system cache' },
    { id: 'temp1', name: 'Temporary Files', category: 'temp', size: Math.random() * 150 + 30, selected: true, description: 'Downloaded temp files' },
    { id: 'temp2', name: 'Log Files', category: 'logs', size: Math.random() * 100 + 20, selected: false, description: 'System log files' },
    { id: 'thumb', name: 'Thumbnails', category: 'thumbnails', size: Math.random() * 200 + 50, selected: true, description: 'Image thumbnails cache' },
    { id: 'residual', name: 'Residual Files', category: 'residual', size: Math.random() * 100 + 10, selected: false, description: 'Uninstalled app leftovers' },
  ];
}

export function useAppState() {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('phoneboost_state');
    const deviceInfo = api.getDeviceInfo();
    
    return saved ? JSON.parse(saved) : {
      activeFeature: 'dashboard' as FeatureType,
      scan: {
        status: 'idle' as const,
        threats: [],
        apps: [],
        cleanItems: generateCleanItems(),
        scanTime: 0,
      },
      battery: {
        level: 0.75,
        charging: false,
        health: 92,
        temperature: 32,
        voltage: 4.2,
        chargingTime: 0,
        dischargingTime: 18000,
        history: [],
      },
      safeFiles: [],
      boostStats: {
        totalBoosts: 0,
        memoryFreed: 0,
        appsClosed: 0,
        lastBoost: null,
      },
      protectionSettings: DEFAULT_PROTECTION_SETTINGS,
      storage: {
        used: 0,
        total: 5 * 1024 * 1024,
        cacheCleared: 0,
      },
      stats: {
        threatsFixed: 0,
        appsOptimized: 0,
        lastVirusScan: null,
        lastCrashScan: null,
        lastDeepClean: null,
      },
      device: {
        memory: api.getDeviceMemory(),
        cores: api.getCPUCores(),
        os: deviceInfo.os,
        browser: deviceInfo.browser,
      },
      healthScore: 85,
    };
  });

  // Save state to localStorage
  useEffect(() => {
    localStorage.setItem('phoneboost_state', JSON.stringify(state));
  }, [state]);

  // Real-time battery monitoring
  useEffect(() => {
    const updateBattery = async () => {
      const batteryInfo = await api.getBatteryInfo();
      const reading: BatteryReading = {
        time: new Date().toLocaleTimeString(),
        level: batteryInfo.level,
        charging: batteryInfo.charging,
      };
      
      setState(prev => ({
        ...prev,
        battery: {
          ...prev.battery,
          level: batteryInfo.level,
          charging: batteryInfo.charging,
          chargingTime: batteryInfo.chargingTime,
          dischargingTime: batteryInfo.dischargingTime,
          history: [...prev.battery.history.slice(-19), reading],
        },
      }));
    };

    updateBattery();
    const interval = setInterval(updateBattery, 30000);
    return () => clearInterval(interval);
  }, []);

  // Update storage info
  useEffect(() => {
    const updateStorage = async () => {
      const est = await api.getStorageEstimation();
      setState(prev => ({
        ...prev,
        storage: {
          ...prev.storage,
          used: est.usage,
          total: est.quota,
        },
      }));
    };
    updateStorage();
  }, []);

  const setActiveFeature = useCallback((feature: FeatureType) => {
    setState(prev => ({ ...prev, activeFeature: feature }));
  }, []);

  // Real virus scanning
  const startVirusScan = useCallback(async () => {
    setState(prev => ({
      ...prev,
      scan: { ...prev.scan, status: 'scanning', threats: [] },
    }));

    // Simulate progressive scanning
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(r => setTimeout(r, 200));
      if (i === 100) {
        const result = api.scanForThreats();
        setState(prev => ({
          ...prev,
          scan: {
            status: 'complete',
            threats: result.threats,
            apps: prev.scan.apps,
            cleanItems: prev.scan.cleanItems,
            scanTime: result.scanTime,
          },
          stats: { ...prev.stats, lastVirusScan: new Date().toISOString() },
        }));
      }
    }
  }, []);

  // Fix threats
  const fixThreat = useCallback((threatId: string) => {
    setState(prev => {
      const newThreats = prev.scan.threats.filter(t => t.id !== threatId);
      return {
        ...prev,
        scan: { ...prev.scan, threats: newThreats },
        stats: { ...prev.stats, threatsFixed: prev.stats.threatsFixed + 1 },
        healthScore: Math.min(100, prev.healthScore + 2),
      };
    });
  }, []);

  const fixAllThreats = useCallback(() => {
    const count = state.scan.threats.length;
    setState(prev => ({
      ...prev,
      scan: { ...prev.scan, threats: [] },
      stats: { ...prev.stats, threatsFixed: prev.stats.threatsFixed + count },
      healthScore: Math.min(100, prev.healthScore + count * 2),
    }));
  }, [state.scan.threats.length]);

  // Real crash scanning
  const startCrashScan = useCallback(async () => {
    setState(prev => ({
      ...prev,
      scan: { ...prev.scan, status: 'scanning', apps: [] },
    }));

    const apps = api.scanForCrashedApps();
    
    for (let i = 0; i <= 100; i += 20) {
      await new Promise(r => setTimeout(r, 300));
      if (i === 100) {
        setState(prev => ({
          ...prev,
          scan: {
            status: 'complete',
            threats: prev.scan.threats,
            apps: apps,
            cleanItems: prev.scan.cleanItems,
            scanTime: prev.scan.scanTime,
          },
          stats: { ...prev.stats, lastCrashScan: new Date().toISOString() },
        }));
      }
    }
  }, []);

  const toggleAppSelection = useCallback((appId: string) => {
    setState(prev => ({
      ...prev,
      scan: {
        ...prev.scan,
        apps: prev.scan.apps.map(app =>
          app.id === appId ? { ...app, selected: !app.selected } : app
        ),
      },
    }));
  }, []);

  const fixApp = useCallback((appId: string) => {
    api.fixApp(appId);
    setState(prev => ({
      ...prev,
      scan: {
        ...prev.scan,
        apps: prev.scan.apps.map(app =>
          app.id === appId ? { ...app, status: 'stopped' as const, errorCount: 0, crashed: false } : app
        ),
      },
      stats: { ...prev.stats, appsOptimized: prev.stats.appsOptimized + 1 },
      healthScore: Math.min(100, prev.healthScore + 1),
    }));
  }, []);

  const fixAllCrashedApps = useCallback(() => {
    const crashedApps = state.scan.apps.filter(a => a.status === 'crashed');
    api.fixAllCrashedApps();
    setState(prev => ({
      ...prev,
      scan: {
        ...prev.scan,
        apps: prev.scan.apps.map(app =>
          app.status === 'crashed' ? { ...app, status: 'stopped' as const, errorCount: 0 } : app
        ),
      },
      stats: { ...prev.stats, appsOptimized: prev.stats.appsOptimized + crashedApps.length },
      healthScore: Math.min(100, prev.healthScore + crashedApps.length),
    }));
  }, [state.scan.apps]);

  // Deep cleaning
  const toggleCleanItem = useCallback((itemId: string) => {
    setState(prev => ({
      ...prev,
      scan: {
        ...prev.scan,
        cleanItems: prev.scan.cleanItems.map(item =>
          item.id === itemId ? { ...item, selected: !item.selected } : item
        ),
      },
    }));
  }, []);

  const performDeepClean = useCallback(async () => {
    const selectedItems = state.scan.cleanItems.filter(i => i.selected);
    const sizeToFree = selectedItems.reduce((sum, item) => sum + item.size, 0);
    
    setState(prev => ({ ...prev, scan: { ...prev.scan, status: 'scanning' } }));
    
    // Simulate cleaning process
    for (let i = 0; i <= 100; i += 5) {
      await new Promise(r => setTimeout(r, 50));
    }
    
    // Actually clear data
    await api.deepClean();
    
    setState(prev => ({
      ...prev,
      scan: {
        status: 'complete',
        threats: prev.scan.threats,
        apps: prev.scan.apps,
        cleanItems: generateCleanItems(),
        scanTime: 0,
      },
      storage: {
        ...prev.storage,
        used: Math.max(0, prev.storage.used - sizeToFree * 1024),
        cacheCleared: prev.storage.cacheCleared + sizeToFree * 1024,
      },
      stats: { ...prev.stats, lastDeepClean: new Date().toISOString() },
      healthScore: Math.min(100, prev.healthScore + 5),
    }));
  }, [state.scan.cleanItems]);

  // Speed boost
  const performSpeedBoost = useCallback(async () => {
    setState(prev => ({ ...prev, scan: { ...prev.scan, status: 'scanning' } }));
    
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(r => setTimeout(r, 150));
    }
    
    const result = api.performSpeedBoost();
    
    setState(prev => ({
      ...prev,
      scan: { ...prev.scan, status: 'complete' },
      boostStats: {
        totalBoosts: prev.boostStats.totalBoosts + 1,
        memoryFreed: prev.boostStats.memoryFreed + result.memoryFreed,
        appsClosed: prev.boostStats.appsClosed + result.appsClosed,
        lastBoost: new Date().toISOString(),
      },
      healthScore: Math.min(100, prev.healthScore + 3),
    }));
  }, []);

  // Safe folder
  const addSafeFile = useCallback((file: SafeFile) => {
    setState(prev => ({
      ...prev,
      safeFiles: [...prev.safeFiles, file],
    }));
  }, []);

  const deleteSafeFile = useCallback((fileId: string) => {
    setState(prev => ({
      ...prev,
      safeFiles: prev.safeFiles.filter(f => f.id !== fileId),
    }));
  }, []);

  // Protection settings
  const toggleProtection = useCallback((settingId: string) => {
    setState(prev => ({
      ...prev,
      protectionSettings: prev.protectionSettings.map(s =>
        s.id === settingId ? { ...s, enabled: !s.enabled } : s
      ),
    }));
    
    // Apply dark mode actually
    if (settingId === 'dark_mode') {
      document.documentElement.classList.toggle('dark');
    }
  }, []);

  return {
    state,
    setActiveFeature,
    startVirusScan,
    fixThreat,
    fixAllThreats,
    startCrashScan,
    toggleAppSelection,
    fixApp,
    fixAllCrashedApps,
    toggleCleanItem,
    performDeepClean,
    performSpeedBoost,
    addSafeFile,
    deleteSafeFile,
    toggleProtection,
  };
}
