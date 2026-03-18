export interface Threat {
  id: string;
  name: string;
  location: string;
  severity: 'low' | 'medium' | 'high';
  detected: string;
  fixed?: boolean;
}

export interface AppInfo {
  id: string;
  name: string;
  status: 'running' | 'stopped' | 'crashed';
  memory: number;
  size: number;
  errorCount: number;
  lastUsed: string;
  selected?: boolean;
}

export interface CleanItem {
  id: string;
  name: string;
  category: 'cache' | 'temp' | 'logs' | 'thumbnails' | 'apk' | 'residual';
  size: number;
  selected: boolean;
  description: string;
}

export interface SafeFile {
  id: string;
  name: string;
  type: 'image' | 'document' | 'video' | 'audio' | 'other';
  size: number;
  data: string;
  encrypted: boolean;
  createdAt: string;
  preview?: string;
}

export interface BoostStats {
  totalBoosts: number;
  memoryFreed: number;
  appsClosed: number;
  lastBoost: string | null;
}

export interface ProtectionSetting {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  icon: string;
  estimatedSavings: number;
}

export interface BatteryReading {
  time: string;
  level: number;
  charging: boolean;
}

export type FeatureType = 'dashboard' | 'virus' | 'crash' | 'clean' | 'battery' | 'safe' | 'boost' | 'protect';

export interface ScanState {
  status: 'idle' | 'scanning' | 'complete';
  threats: Threat[];
  apps: AppInfo[];
  cleanItems: CleanItem[];
  scanTime: number;
}

export interface AppState {
  activeFeature: FeatureType;
  scan: ScanState;
  battery: {
    level: number;
    charging: boolean;
    health: number;
    temperature: number;
    voltage: number;
    chargingTime: number;
    dischargingTime: number;
    history: BatteryReading[];
  };
  safeFiles: SafeFile[];
  boostStats: BoostStats;
  protectionSettings: ProtectionSetting[];
  storage: {
    used: number;
    total: number;
    cacheCleared: number;
  };
  stats: {
    threatsFixed: number;
    appsOptimized: number;
    lastVirusScan: string | null;
    lastCrashScan: string | null;
    lastDeepClean: string | null;
  };
  device: {
    memory: number;
    cores: number;
    os: string;
    browser: string;
  };
  healthScore: number;
}
