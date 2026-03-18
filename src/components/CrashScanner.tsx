import { useState } from 'react';
import { AppInfo } from '../types';

interface CrashScannerProps {
  apps: AppInfo[];
  scanStatus: 'idle' | 'scanning' | 'complete';
  onStartScan: () => void;
  onToggleApp: (appId: string) => void;
  onFixApp: (appId: string) => void;
  onFixAll: () => void;
}

const CrashScanner: React.FC<CrashScannerProps> = ({
  apps,
  scanStatus,
  onStartScan,
  onToggleApp,
  onFixApp,
  onFixAll,
}) => {
  const [selectedApp, setSelectedApp] = useState<string | null>(null);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running': return '🟢';
      case 'stopped': return '⚪';
      case 'crashed': return '🔴';
      default: return '⚪';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'text-emerald-400 bg-emerald-500/20';
      case 'stopped': return 'text-slate-400 bg-slate-500/20';
      case 'crashed': return 'text-red-400 bg-red-500/20';
      default: return 'text-slate-400 bg-slate-500/20';
    }
  };

  const runningApps = apps.filter(a => a.status === 'running').length;
  const crashedApps = apps.filter(a => a.status === 'crashed').length;
  const totalMemory = apps.reduce((sum, a) => sum + a.memory, 0);

  return (
    <div className="space-y-4">
      {/* Stats Overview */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-700/50 text-center">
          <p className="text-2xl font-bold text-emerald-400">{runningApps}</p>
          <p className="text-xs text-slate-400">Running</p>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-700/50 text-center">
          <p className="text-2xl font-bold text-red-400">{crashedApps}</p>
          <p className="text-xs text-slate-400">Crashed</p>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-700/50 text-center">
          <p className="text-2xl font-bold text-blue-400">{totalMemory.toFixed(0)}</p>
          <p className="text-xs text-slate-400">MB Used</p>
        </div>
      </div>

      {/* Scan Button */}
      <button
        onClick={onStartScan}
        disabled={scanStatus === 'scanning'}
        className={`w-full py-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${
          scanStatus === 'scanning'
            ? 'bg-slate-700 text-slate-400'
            : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:opacity-90 active:scale-98'
        }`}
      >
        {scanStatus === 'scanning' ? (
          <>
            <span className="animate-spin">⚙️</span>
            Scanning Apps...
          </>
        ) : (
          <>
            <span>🔍</span>
            Scan for Crashed Apps
          </>
        )}
      </button>

      {/* Apps List */}
      {apps.length > 0 && (
        <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Installed Apps ({apps.length})</h3>
            {crashedApps > 0 && (
              <button
                onClick={onFixAll}
                className="px-4 py-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg text-sm font-medium hover:bg-emerald-500/30 transition-colors"
              >
                Fix All Crashed
              </button>
            )}
          </div>

          <div className="space-y-2">
            {apps.map((app) => (
              <div
                key={app.id}
                className={`p-3 rounded-xl border transition-all cursor-pointer ${
                  selectedApp === app.id
                    ? 'bg-slate-700/50 border-indigo-500/50'
                    : 'bg-slate-800/50 border-slate-700/50 hover:border-slate-600'
                } ${app.status === 'crashed' ? 'border-red-500/30' : ''}`}
                onClick={() => setSelectedApp(selectedApp === app.id ? null : app.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-700 rounded-xl flex items-center justify-center text-lg">
                      📱
                    </div>
                    <div>
                      <h4 className="font-medium">{app.name}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(app.status)}`}>
                          {getStatusIcon(app.status)} {app.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{app.memory.toFixed(0)} MB</p>
                    <p className="text-xs text-slate-500">{app.size.toFixed(0)} MB</p>
                  </div>
                </div>

                {selectedApp === app.id && (
                  <div className="mt-3 pt-3 border-t border-slate-600">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-slate-400">Memory Usage</p>
                        <p className="font-medium">{app.memory.toFixed(1)} MB</p>
                      </div>
                      <div>
                        <p className="text-slate-400">App Size</p>
                        <p className="font-medium">{app.size.toFixed(1)} MB</p>
                      </div>
                      <div>
                        <p className="text-slate-400">Errors</p>
                        <p className={`font-medium ${app.errorCount > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                          {app.errorCount}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400">Last Used</p>
                        <p className="font-medium text-xs">
                          {new Date(app.lastUsed).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    
                    {app.status === 'crashed' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onFixApp(app.id);
                        }}
                        className="w-full mt-3 py-2 bg-blue-500/20 text-blue-400 rounded-lg font-medium hover:bg-blue-500/30 transition-colors"
                      >
                        Fix This App
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {apps.length === 0 && (
        <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50 text-center">
          <span className="text-5xl">📱</span>
          <h3 className="text-lg font-semibold text-slate-300 mt-3">No Apps Found</h3>
          <p className="text-slate-400 text-sm mt-1">Tap scan to detect installed apps</p>
        </div>
      )}
    </div>
  );
};

export default CrashScanner;
