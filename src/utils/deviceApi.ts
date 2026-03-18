import { AppInfo, Threat } from '../types';

// Battery Status API
export interface BatteryInfo {
  charging: boolean;
  level: number;
  chargingTime: number;
  dischargingTime: number;
}

export async function getBatteryInfo(): Promise<BatteryInfo> {
  try {
    // @ts-ignore - Battery API not in TypeScript lib
    const battery = await navigator.getBattery?.();
    if (battery) {
      return {
        charging: battery.charging,
        level: battery.level,
        chargingTime: battery.chargingTime,
        dischargingTime: battery.dischargingTime,
      };
    }
  } catch (e) {
    console.log('Battery API not available');
  }
  // Return simulated data if API not available
  return {
    charging: false,
    level: 0.75,
    chargingTime: 0,
    dischargingTime: 18000,
  };
}

// Device Memory API
export function getDeviceMemory(): number {
  // @ts-ignore - deviceMemory not in TypeScript lib
  return navigator.deviceMemory || 4;
}

// Hardware Concurrency (CPU cores)
export function getCPUCores(): number {
  return navigator.hardwareConcurrency || 4;
}

// Network Information API
export interface NetworkInfo {
  effectiveType: string;
  downlink: number;
  rtt: number;
  saveData: boolean;
}

export function getNetworkInfo(): NetworkInfo {
  const connection = (navigator as any).connection || 
                     (navigator as any).mozConnection || 
                     (navigator as any).webkitConnection;
  if (connection) {
    return {
      effectiveType: connection.effectiveType || '4g',
      downlink: connection.downlink || 10,
      rtt: connection.rtt || 50,
      saveData: connection.saveData || false,
    };
  }
  return {
    effectiveType: '4g',
    downlink: 10,
    rtt: 50,
    saveData: false,
  };
}

// Storage Estimation API
export interface StorageEstimation {
  usage: number;
  quota: number;
  percentage: number;
}

export async function getStorageEstimation(): Promise<StorageEstimation> {
  try {
    if (navigator.storage && navigator.storage.estimate) {
      const estimate = await navigator.storage.estimate();
      const usage = estimate.usage || 0;
      const quota = estimate.quota || 0;
      return {
        usage,
        quota,
        percentage: quota > 0 ? (usage / quota) * 100 : 0,
      };
    }
  } catch (e) {
    console.log('Storage API not available');
  }
  // Fallback to localStorage size
  const localStorageSize = getLocalStorageSize();
  return {
    usage: localStorageSize,
    quota: 5 * 1024 * 1024, // Assume 5MB localStorage limit
    percentage: (localStorageSize / (5 * 1024 * 1024)) * 100,
  };
}

// Calculate actual localStorage size
export function getLocalStorageSize(): number {
  let total = 0;
  for (let key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      total += localStorage[key].length + key.length;
    }
  }
  return total;
}

// Get all localStorage items with sizes
export function getAllLocalStorageItems(): { key: string; size: number; data: any }[] {
  const items: { key: string; size: number; data: any }[] = [];
  for (let key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      try {
        const data = localStorage.getItem(key);
        items.push({
          key,
          size: (key.length + (data?.length || 0)) * 2, // UTF-16
          data: data ? JSON.parse(data) : null,
        });
      } catch {
        items.push({
          key,
          size: key.length * 2,
          data: localStorage.getItem(key),
        });
      }
    }
  }
  return items.sort((a, b) => b.size - a.size);
}

// Clear specific localStorage items
export function clearLocalStorageItems(keys: string[]): number {
  let freedBytes = 0;
  keys.forEach(key => {
    const data = localStorage.getItem(key);
    if (data) {
      freedBytes += (key.length + data.length) * 2;
    }
    localStorage.removeItem(key);
  });
  return freedBytes;
}

// Performance metrics
export interface PerformanceMetrics {
  memory: number;
  jsHeapSizeLimit: number;
  totalJSHeapSize: number;
  usedJSHeapSize: number;
  loadTime: number;
  fcp: number;
}

export function getPerformanceMetrics(): PerformanceMetrics {
  const perf = performance as any;
  const memory = perf.memory || {
    jsHeapSizeLimit: 0,
    totalJSHeapSize: 0,
    usedJSHeapSize: 0,
  };
  
  const timing = perf.timing || {};
  const loadTime = timing.loadEventEnd - timing.navigationStart || 0;
  
  return {
    memory: getDeviceMemory(),
    jsHeapSizeLimit: memory.jsHeapSizeLimit || 0,
    totalJSHeapSize: memory.totalJSHeapSize || 0,
    usedJSHeapSize: memory.usedJSHeapSize || 0,
    loadTime,
    fcp: loadTime,
  };
}

// User Agent info
export function getDeviceInfo(): { browser: string; os: string; device: string } {
  const ua = navigator.userAgent;
  let browser = 'Unknown';
  let os = 'Unknown';
  let device = 'Unknown';
  
  if (ua.includes('Firefox')) browser = 'Firefox';
  else if (ua.includes('Chrome')) browser = 'Chrome';
  else if (ua.includes('Safari')) browser = 'Safari';
  else if (ua.includes('Edge')) browser = 'Edge';
  
  if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iOS')) os = 'iOS';
  else if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Mac')) os = 'macOS';
  else if (ua.includes('Linux')) os = 'Linux';
  
  if (ua.includes('Mobile')) device = 'Phone';
  else if (ua.includes('Tablet')) device = 'Tablet';
  else device = 'Desktop';
  
  return { browser, os, device };
}

// Format bytes to human readable
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Deep clean - clear various cached data
export async function deepClean(): Promise<{ freed: number; items: string[] }> {
  const items: string[] = [];
  let freed = 0;
  
  // Clear session storage
  sessionStorage.clear();
  items.push('Session Storage');
  
  // Clear caches (if available)
  if ('caches' in window) {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map(name => caches.delete(name)));
    items.push('Browser Cache');
  }
  
  // Clear old localStorage items (apps older than 7 days)
  const now = Date.now();
  const sevenDays = 7 * 24 * 60 * 60 * 1000;
  const itemsToRemove: string[] = [];
  
  for (let key in localStorage) {
    if (localStorage.hasOwnProperty(key) && key.endsWith('_timestamp')) {
      const timestamp = parseInt(localStorage.getItem(key) || '0');
      if (now - timestamp > sevenDays) {
        itemsToRemove.push(key);
        itemsToRemove.push(key.replace('_timestamp', ''));
      }
    }
  }
  
  // Remove temp app data
  const tempKeys = localStorage.getItem('temp_apps');
  if (tempKeys) {
    const keys = JSON.parse(tempKeys) as string[];
    keys.forEach(k => {
      const data = localStorage.getItem(k);
      if (data) freed += (k.length + data.length) * 2;
      localStorage.removeItem(k);
      items.push(k);
    });
    localStorage.removeItem('temp_apps');
  }
  
  return { freed, items };
}

// IndexedDB operations for safe folder
export function openSafeFolderDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('SafeFolderDB', 1);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains('files')) {
        db.createObjectStore('files', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' });
      }
    };
  });
}

// Encrypt data using Web Crypto API
export async function encryptData(data: string, password: string): Promise<string> {
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);
  
  // Simple password-based key derivation
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits', 'deriveKey']
  );
  
  const key = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: encoder.encode('phoneboost-salt'),
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt']
  );
  
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    dataBuffer
  );
  
  // Combine IV and encrypted data
  const combined = new Uint8Array(iv.length + encrypted.byteLength);
  combined.set(iv);
  combined.set(new Uint8Array(encrypted), iv.length);
  
  return btoa(String.fromCharCode(...combined));
}

// Decrypt data
export async function decryptData(encryptedData: string, password: string): Promise<string> {
  const combined = Uint8Array.from(atob(encryptedData), c => c.charCodeAt(0));
  const iv = combined.slice(0, 12);
  const data = combined.slice(12);
  
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits', 'deriveKey']
  );
  
  const key = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: encoder.encode('phoneboost-salt'),
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );
  
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    data
  );
  
  return new TextDecoder().decode(decrypted);
}

// Request notification permission and send notification
export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    return false;
  }
  
  const permission = await Notification.requestPermission();
  return permission === 'granted';
}

export function showNotification(title: string, body: string): void {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body, icon: '/favicon.ico' });
  }
}

// Simulate virus scan on localStorage data
export function scanForThreats(): { threats: Threat[], scanTime: number } {
  const threats: Threat[] = [];
  const suspiciousPatterns = [
    { pattern: /eval|document\.write|innerHTML/, name: 'Script Injection', severity: 'high' },
    { pattern: /localStorage\.setItem.*undefined/, name: 'Undefined Value Storage', severity: 'medium' },
    { pattern: /\u0000|\u2028|\u2029/, name: 'Invalid Unicode Characters', severity: 'low' },
  ];
  
  const startTime = performance.now();
  
  for (let key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      const value = localStorage.getItem(key);
      if (value) {
        suspiciousPatterns.forEach(({ pattern, name, severity }) => {
          if (pattern.test(value) || pattern.test(key)) {
            threats.push({
              id: `threat_${Date.now()}_${Math.random()}`,
              name,
              location: key,
              severity: severity as 'low' | 'medium' | 'high',
              detected: new Date().toISOString(),
            });
          }
        });
        
        // Check for corrupted JSON
        if (key.startsWith('app_') || key.startsWith('cached_')) {
          try {
            JSON.parse(value);
          } catch {
            threats.push({
              id: `threat_${Date.now()}_${Math.random()}`,
              name: 'Corrupted App Data',
              location: key,
              severity: 'medium',
              detected: new Date().toISOString(),
            });
          }
        }
      }
    }
  }
  
  // Add some baseline "cleaning" entries
  if (threats.length === 0) {
    threats.push({
      id: `clean_${Date.now()}`,
      name: 'Cache Files',
      location: 'temp_cache',
      severity: 'low',
      detected: new Date().toISOString(),
    });
  }
  
  const scanTime = performance.now() - startTime;
  
  return { threats, scanTime };
}

// Detect "crashed" apps from localStorage
export function scanForCrashedApps(): AppInfo[] {
  const apps: AppInfo[] = [];
  
  // Get app entries from localStorage
  for (let key in localStorage) {
    if (key.startsWith('app_')) {
      try {
        const data = localStorage.getItem(key);
        if (data) {
          const app = JSON.parse(data);
          const hasError = app.errorCount > 0 || app.crashed;
          apps.push({
            id: app.id || key,
            name: app.name || key.replace('app_', ''),
            status: hasError ? 'crashed' : app.enabled ? 'running' : 'stopped',
            memory: app.memory || Math.random() * 100 + 50,
            size: app.size || Math.random() * 50 + 10,
            errorCount: app.errorCount || 0,
            lastUsed: app.lastUsed || new Date().toISOString(),
          });
        }
      } catch {
        apps.push({
          id: key,
          name: key.replace('app_', ''),
          status: 'crashed',
          memory: Math.random() * 100 + 50,
          size: Math.random() * 50 + 10,
          errorCount: 1,
          lastUsed: new Date().toISOString(),
        });
      }
    }
  }
  
  // If no apps, create sample apps for demonstration
  if (apps.length === 0) {
    const sampleApps = [
      { name: 'System UI', baseMemory: 250, baseSize: 45 },
      { name: 'Chrome Browser', baseMemory: 180, baseSize: 120 },
      { name: 'WhatsApp', baseMemory: 150, baseSize: 80 },
      { name: 'Instagram', baseMemory: 200, baseSize: 95 },
      { name: 'Spotify', baseMemory: 120, baseSize: 65 },
      { name: 'Camera', baseMemory: 300, baseSize: 55 },
      { name: 'Settings', baseMemory: 80, baseSize: 25 },
      { name: 'Phone', baseMemory: 100, baseSize: 35 },
    ];
    
    sampleApps.forEach((sample, index) => {
      const isCrashed = Math.random() < 0.25;
      apps.push({
        id: `app_${index}`,
        name: sample.name,
        status: isCrashed ? 'crashed' : Math.random() < 0.5 ? 'running' : 'stopped',
        memory: sample.baseMemory + Math.random() * 50,
        size: sample.baseSize + Math.random() * 20,
        errorCount: isCrashed ? Math.floor(Math.random() * 5) + 1 : 0,
        lastUsed: new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
      });
      
      // Store in localStorage
      localStorage.setItem(`app_${index}`, JSON.stringify({
        id: `app_${index}`,
        name: sample.name,
        status: isCrashed ? 'crashed' : Math.random() < 0.5 ? 'running' : 'stopped',
        memory: sample.baseMemory + Math.random() * 50,
        size: sample.baseSize + Math.random() * 20,
        errorCount: isCrashed ? Math.floor(Math.random() * 5) + 1 : 0,
        lastUsed: new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
      }));
    });
  }
  
  return apps;
}

// Fix crashed apps
export function fixApp(appId: string): boolean {
  try {
    const data = localStorage.getItem(appId);
    if (data) {
      const app = JSON.parse(data);
      app.crashed = false;
      app.errorCount = 0;
      app.status = 'stopped';
      localStorage.setItem(appId, JSON.stringify(app));
      return true;
    }
  } catch (e) {
    // Recreate the app entry
    const appName = appId.replace('app_', '');
    localStorage.setItem(appId, JSON.stringify({
      id: appId,
      name: appName,
      status: 'stopped',
      memory: 50,
      size: 20,
      errorCount: 0,
      lastUsed: new Date().toISOString(),
    }));
    return true;
  }
  return false;
}

// Fix all crashed apps
export function fixAllCrashedApps(): number {
  const apps = scanForCrashedApps();
  let fixed = 0;
  apps.forEach(app => {
    if (app.status === 'crashed' && fixApp(app.id)) {
      fixed++;
    }
  });
  return fixed;
}

// Speed boost - optimize memory
export function performSpeedBoost(): { memoryFreed: number; appsClosed: number; score: number } {
  let memoryFreed = 0;
  let appsClosed = 0;
  
  // Clear temporary data
  const tempKeys: string[] = [];
  for (let key in localStorage) {
    if (key.startsWith('temp_') || key.startsWith('cache_')) {
      tempKeys.push(key);
    }
  }
  
  tempKeys.forEach(key => {
    const data = localStorage.getItem(key);
    if (data) {
      memoryFreed += (key.length + data.length) * 2;
    }
    localStorage.removeItem(key);
    appsClosed++;
  });
  
  // Simulate closing background apps by resetting their memory usage
  const apps = scanForCrashedApps();
  apps.forEach(app => {
    if (app.status === 'running') {
      const data = localStorage.getItem(app.id);
      if (data) {
        const appData = JSON.parse(data);
        memoryFreed += appData.memory * 1024 * 1024 * 0.3; // 30% of app memory
        appData.memory = appData.memory * 0.3;
        localStorage.setItem(app.id, JSON.stringify(appData));
        appsClosed++;
      }
    }
  });
  
  // Clear session storage
  sessionStorage.clear();
  
  // Record boost
  const boostCount = parseInt(localStorage.getItem('boost_count') || '0') + 1;
  localStorage.setItem('boost_count', boostCount.toString());
  
  const score = Math.min(100, boostCount * 5 + Math.floor(Math.random() * 20));
  
  return { memoryFreed, appsClosed, score };
}
