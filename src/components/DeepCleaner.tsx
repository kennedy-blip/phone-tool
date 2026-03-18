import React, { useState, useEffect } from 'react';
import { CleanItem } from '../types';
import { formatBytes, getAllLocalStorageItems } from '../utils/deviceApi';

interface DeepCleanerProps {
  cleanItems: CleanItem[];
  scanStatus: 'idle' | 'scanning' | 'complete';
  onToggleItem: (itemId: string) => void;
  onClean: () => void;
  cacheCleared: number;
}

const DeepCleaner: React.FC<DeepCleanerProps> = ({
  cleanItems,
  scanStatus,
  onToggleItem,
  onClean,
  cacheCleared,
}) => {
  const [scanProgress, setScanProgress] = useState(0);
  const [cleanProgress, setCleanProgress] = useState(0);
  const [storageBreakdown, setStorageBreakdown] = useState<{ key: string; size: number }[]>([]);

  useEffect(() => {
    // Analyze actual localStorage usage
    const items = getAllLocalStorageItems();
    setStorageBreakdown(items.slice(0, 10).map(i => ({ key: i.key, size: i.size })));
  }, []);

  useEffect(() => {
    if (scanStatus === 'scanning') {
      setScanProgress(0);
      const interval = setInterval(() => {
        setScanProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 5;
        });
      }, 100);
      return () => clearInterval(interval);
    } else {
      setScanProgress(100);
    }
  }, [scanStatus]);

  useEffect(() => {
    if (scanStatus === 'scanning') {
      setCleanProgress(0);
      const interval = setInterval(() => {
        setCleanProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 2;
        });
      }, 50);
      return () => clearInterval(interval);
    }
  }, [scanStatus]);

  const selectedItems = cleanItems.filter(i => i.selected);
  const totalSelectedSize = selectedItems.reduce((sum, item) => sum + item.size, 0);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'cache': return '📦';
      case 'temp': return '🗑️';
      case 'logs': return '📋';
      case 'thumbnails': return '🖼️';
      case 'apk': return '📱';
      case 'residual': return '💾';
      default: return '📄';
    }
  };

  return (
    <div className="space-y-4">
      {/* Cleaning Animation */}
      {scanStatus === 'scanning' ? (
        <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-2xl p-6">
          <div className="flex flex-col items-center">
            <div className="relative w-24 h-24">
              <div className="absolute inset-0 border-4 border-white/20 rounded-full" />
              <div
                className="absolute inset-0 border-4 border-white rounded-full"
                style={{
                  clipPath: `polygon(50% 50%, 50% 0%, ${50 + 50 * Math.sin((cleanProgress / 100) * Math.PI * 2)}% ${50 - 50 * Math.cos((cleanProgress / 100) * Math.PI * 2)}%, 50% 50%)`,
                }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-4xl animate-pulse">🧹</span>
              </div>
            </div>
            <h2 className="text-xl font-semibold mt-4">Cleaning...</h2>
            <p className="text-emerald-100 text-sm mt-1">
              Removing junk files and freeing up space
            </p>
            <div className="w-full mt-4">
              <div className="h-3 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-all duration-200"
                  style={{ width: `${cleanProgress}%` }}
                />
              </div>
              <p className="text-xs text-emerald-100 mt-2 text-center">{cleanProgress}% Complete</p>
            </div>
          </div>
        </div>
      ) : (
        /* Ready State */
        <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Deep Clean</h2>
              <p className="text-slate-400 text-sm mt-1">
                Total to clean: <span className="text-emerald-400 font-semibold">{formatBytes(totalSelectedSize * 1024)}</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-emerald-400">{selectedItems.length}</p>
              <p className="text-xs text-slate-400">items selected</p>
            </div>
          </div>

          <button
            onClick={onClean}
            disabled={selectedItems.length === 0}
            className={`w-full mt-6 py-4 rounded-xl font-semibold transition-all ${
              selectedItems.length === 0
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:opacity-90 active:scale-98'
            }`}
          >
            {selectedItems.length === 0 ? 'Select Items to Clean' : `Clean ${formatBytes(totalSelectedSize * 1024)}`}
          </button>
        </div>
      )}

      {/* Storage Breakdown */}
      <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
        <h3 className="font-semibold mb-3">What Can Be Cleaned</h3>
        
        <div className="space-y-2">
          {cleanItems.map((item) => (
            <div
              key={item.id}
              onClick={() => onToggleItem(item.id)}
              className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                item.selected
                  ? 'bg-emerald-500/10 border-emerald-500/50'
                  : 'bg-slate-800/50 border-slate-700/50 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  item.selected ? 'bg-emerald-500/30' : 'bg-slate-700'
                }`}>
                  <span className="text-xl">{getCategoryIcon(item.category)}</span>
                </div>
                <div>
                  <h4 className="font-medium">{item.name}</h4>
                  <p className="text-xs text-slate-400">{item.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-slate-300">
                  {formatBytes(item.size * 1024)}
                </span>
                <div className={`w-6 h-6 rounded-md flex items-center justify-center ${
                  item.selected ? 'bg-emerald-500' : 'bg-slate-700'
                }`}>
                  {item.selected && <span className="text-white text-sm">✓</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actual Storage Usage */}
      {storageBreakdown.length > 0 && (
        <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
          <h3 className="font-semibold mb-3">Current Storage Usage</h3>
          <p className="text-xs text-slate-400 mb-3">Top localStorage entries</p>
          
          <div className="space-y-2">
            {storageBreakdown.map((item, index) => (
              <div key={index} className="flex items-center justify-between text-sm">
                <span className="text-slate-400 truncate max-w-[200px]">{item.key}</span>
                <span className="text-slate-300 font-medium">{formatBytes(item.size)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Total Cleared */}
      {cacheCleared > 0 && (
        <div className="bg-emerald-500/10 rounded-xl p-4 border border-emerald-500/30 text-center">
          <p className="text-emerald-400 font-semibold">
            Total Space Cleared: {formatBytes(cacheCleared)}
          </p>
        </div>
      )}

      {/* Tips */}
      <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
        <h3 className="font-medium mb-2">💡 Cleaning Tips</h3>
        <ul className="text-sm text-slate-400 space-y-1">
          <li>• Clear cache weekly for optimal performance</li>
          <li>• Remove unused apps to free more space</li>
          <li>• Restart your device after deep cleaning</li>
        </ul>
      </div>
    </div>
  );
};

export default DeepCleaner;
