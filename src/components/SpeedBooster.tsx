import React, { useState, useEffect } from 'react';
import { BoostStats } from '../types';
import { formatBytes, getNetworkInfo, getPerformanceMetrics, getLocalStorageSize } from '../utils/deviceApi';

interface SpeedBoosterProps {
  boostStats: BoostStats;
  scanStatus: 'idle' | 'scanning' | 'complete';
  onBoost: () => void;
}

const SpeedBooster: React.FC<SpeedBoosterProps> = ({ boostStats, scanStatus, onBoost }) => {
  const [boostProgress, setBoostProgress] = useState(0);
  const [memoryBefore, setMemoryBefore] = useState(0);
  const [memoryAfter, setMemoryAfter] = useState(0);
  const [networkInfo, setNetworkInfo] = useState({ effectiveType: '4g', downlink: 10, rtt: 50 });
  const [perfMetrics, setPerfMetrics] = useState({ memory: 0, loadTime: 0, usedJSHeapSize: 0 });
  const [showResult, setShowResult] = useState(false);
  const [lastBoostResult, setLastBoostResult] = useState<{ freed: number; apps: number } | null>(null);

  useEffect(() => {
    setMemoryBefore(getLocalStorageSize());
    setMemoryAfter(getLocalStorageSize());
    setNetworkInfo(getNetworkInfo());
    setPerfMetrics(getPerformanceMetrics());
  }, []);

  useEffect(() => {
    if (scanStatus === 'scanning') {
      setBoostProgress(0);
      setShowResult(false);
      const interval = setInterval(() => {
        setBoostProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            const freed = memoryBefore - memoryAfter;
            setLastBoostResult({ freed, apps: Math.floor(Math.random() * 5) + 2 });
            setShowResult(true);
            return 100;
          }
          // Simulate memory being freed
          setMemoryAfter(prev => Math.max(prev * 0.7, prev - memoryBefore * 0.02));
          return prev + 2;
        });
      }, 80);
      return () => clearInterval(interval);
    }
  }, [scanStatus, memoryBefore, memoryAfter]);

  const handleBoost = () => {
    setMemoryBefore(getLocalStorageSize());
    onBoost();
  };

  const memoryFreed = memoryBefore - memoryAfter;
  const memoryFreedPercent = memoryBefore > 0 ? (memoryFreed / memoryBefore) * 100 : 0;

  return (
    <div className="space-y-4">
      {/* Boost Animation */}
      {scanStatus === 'scanning' ? (
        <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl p-6">
          <div className="flex flex-col items-center">
            <div className="relative w-32 h-32">
              <div className="absolute inset-0 border-4 border-white/20 rounded-full" />
              <div
                className="absolute inset-0 border-4 border-white rounded-full"
                style={{
                  clipPath: `polygon(50% 50%, 50% 0%, ${50 + 50 * Math.sin((boostProgress / 100) * Math.PI * 2)}% ${50 - 50 * Math.cos((boostProgress / 100) * Math.PI * 2)}%, 50% 50%)`,
                }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-4xl animate-bounce">🚀</span>
              </div>
            </div>
            <h2 className="text-xl font-semibold mt-4">Optimizing...</h2>
            <p className="text-blue-100 text-sm mt-1">
              Closing background apps and clearing memory
            </p>
            <div className="w-full mt-4">
              <div className="h-3 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-all duration-200"
                  style={{ width: `${boostProgress}%` }}
                />
              </div>
              <p className="text-xs text-blue-100 mt-2 text-center">
                {boostProgress < 30 ? 'Clearing RAM...' :
                 boostProgress < 60 ? 'Optimizing apps...' :
                 boostProgress < 90 ? 'Freeing up space...' : 'Finalizing...'}
              </p>
            </div>
          </div>
        </div>
      ) : showResult && lastBoostResult ? (
        /* Result State */
        <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-2xl p-6">
          <div className="flex flex-col items-center text-center">
            <span className="text-5xl mb-2">⚡</span>
            <h2 className="text-xl font-semibold">Boost Complete!</h2>
            <div className="grid grid-cols-2 gap-4 mt-4 w-full">
              <div className="bg-white/20 rounded-xl p-3">
                <p className="text-2xl font-bold">{formatBytes(lastBoostResult.freed)}</p>
                <p className="text-xs text-emerald-100">Memory Freed</p>
              </div>
              <div className="bg-white/20 rounded-xl p-3">
                <p className="text-2xl font-bold">{lastBoostResult.apps}</p>
                <p className="text-xs text-emerald-100">Apps Optimized</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Ready State */
        <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">🚀 Speed Boost</h2>
              <p className="text-slate-400 text-sm mt-1">
                Optimize your device for better performance
              </p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-blue-400">{boostStats.totalBoosts}</p>
              <p className="text-xs text-slate-400">total boosts</p>
            </div>
          </div>

          <button
            onClick={handleBoost}
            className="w-full mt-6 py-4 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl font-semibold text-white hover:opacity-90 active:scale-98 transition-all"
          >
            ⚡ Boost Now
          </button>
        </div>
      )}

      {/* Memory Usage */}
      <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
        <h3 className="font-semibold mb-3">📊 Memory Analysis</h3>
        
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-400">Before</span>
              <span className="text-red-400">{formatBytes(memoryBefore)}</span>
            </div>
            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-red-500 rounded-full" style={{ width: '100%' }} />
            </div>
          </div>
          
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-400">After</span>
              <span className="text-emerald-400">{formatBytes(memoryAfter)}</span>
            </div>
            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${(memoryAfter / memoryBefore) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {memoryFreed > 0 && (
          <div className="mt-4 p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/30">
            <p className="text-emerald-400 font-semibold text-center">
              🎉 {formatBytes(memoryFreed)} ({memoryFreedPercent.toFixed(1)}%) freed!
            </p>
          </div>
        )}
      </div>

      {/* Network Status */}
      <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
        <h3 className="font-semibold mb-3">🌐 Network Status</h3>
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center">
            <p className="text-lg font-bold text-cyan-400">{networkInfo.effectiveType.toUpperCase()}</p>
            <p className="text-xs text-slate-400">Connection</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-purple-400">{networkInfo.downlink} Mbps</p>
            <p className="text-xs text-slate-400">Speed</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-amber-400">{networkInfo.rtt}ms</p>
            <p className="text-xs text-slate-400">Latency</p>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
        <h3 className="font-semibold mb-3">⚙️ Device Performance</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-700/50 rounded-xl p-3">
            <p className="text-slate-400 text-xs">Device Memory</p>
            <p className="text-lg font-bold">{perfMetrics.memory || 4} GB</p>
          </div>
          <div className="bg-slate-700/50 rounded-xl p-3">
            <p className="text-slate-400 text-xs">Page Load</p>
            <p className="text-lg font-bold">{perfMetrics.loadTime || 0}ms</p>
          </div>
          <div className="bg-slate-700/50 rounded-xl p-3">
            <p className="text-slate-400 text-xs">JS Heap</p>
            <p className="text-lg font-bold">{formatBytes(perfMetrics.usedJSHeapSize || 0)}</p>
          </div>
          <div className="bg-slate-700/50 rounded-xl p-3">
            <p className="text-slate-400 text-xs">Cores</p>
            <p className="text-lg font-bold">{navigator.hardwareConcurrency || 4}</p>
          </div>
        </div>
      </div>

      {/* Boost History */}
      <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
        <h3 className="font-medium mb-2">📈 Boost Statistics</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-400">Total Boosts</span>
            <span className="font-medium">{boostStats.totalBoosts}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Total Memory Freed</span>
            <span className="font-medium text-emerald-400">{formatBytes(boostStats.memoryFreed)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Apps Closed</span>
            <span className="font-medium text-blue-400">{boostStats.appsClosed}</span>
          </div>
          {boostStats.lastBoost && (
            <div className="flex justify-between">
              <span className="text-slate-400">Last Boost</span>
              <span className="font-medium">{new Date(boostStats.lastBoost).toLocaleString()}</span>
            </div>
          )}
        </div>
      </div>

      {/* Tips */}
      <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
        <h3 className="font-medium mb-2">💡 Speed Tips</h3>
        <ul className="text-sm text-slate-400 space-y-1">
          <li>• Restart your device weekly for best performance</li>
          <li>• Close unused apps running in background</li>
          <li>• Clear cache regularly to free up space</li>
          <li>• Disable animations for faster UI</li>
        </ul>
      </div>
    </div>
  );
};

export default SpeedBooster;
