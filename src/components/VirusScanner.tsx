import { useState } from 'react';
import { ScanState } from '../types';

interface VirusScannerProps {
  scan: ScanState;
  onStartScan: () => void;
  onFixThreat: (id: string) => void;
  onFixAll: () => void;
}

const VirusScanner: React.FC<VirusScannerProps> = ({ scan, onStartScan, onFixThreat, onFixAll }) => {
  const [selectedThreat, setSelectedThreat] = useState<string | null>(null);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'text-red-400 bg-red-500/20';
      case 'medium': return 'text-amber-400 bg-amber-500/20';
      case 'low': return 'text-blue-400 bg-blue-500/20';
      default: return 'text-slate-400 bg-slate-500/20';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high': return '🔴';
      case 'medium': return '🟡';
      case 'low': return '🔵';
      default: return '⚪';
    }
  };

  return (
    <div className="space-y-4">
      {/* Scanner Animation */}
      <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50">
        <div className="flex flex-col items-center">
          <div className="relative w-32 h-32">
            {scan.status === 'scanning' ? (
              <>
                <div className="absolute inset-0 border-4 border-indigo-500/30 rounded-full" />
                <div className="absolute inset-0 border-4 border-transparent border-t-indigo-500 rounded-full animate-spin" />
                <div className="absolute inset-2 border-4 border-transparent border-t-purple-500 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-4xl">🛡️</span>
                </div>
              </>
            ) : scan.threats.length > 0 ? (
              <>
                <div className="absolute inset-0 bg-red-500/20 rounded-full flex items-center justify-center">
                  <span className="text-5xl">⚠️</span>
                </div>
              </>
            ) : scan.status === 'complete' ? (
              <>
                <div className="absolute inset-0 bg-emerald-500/20 rounded-full flex items-center justify-center">
                  <span className="text-5xl">✅</span>
                </div>
              </>
            ) : (
              <>
                <div className="absolute inset-0 border-4 border-slate-600 rounded-full" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-5xl">🛡️</span>
                </div>
              </>
            )}
          </div>
          
          <h2 className="text-xl font-semibold mt-4">
            {scan.status === 'scanning' ? 'Scanning...' :
             scan.threats.length > 0 ? `${scan.threats.length} Threats Found` :
             scan.status === 'complete' ? 'Scan Complete' : 'Ready to Scan'}
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            {scan.status === 'scanning' ? 'Analyzing localStorage and system data...' :
             scan.threats.length > 0 ? 'Review and fix detected threats' :
             scan.status === 'complete' ? 'Your device is secure' : 'Tap to start virus scan'}
          </p>
          
          {scan.status === 'scanning' && (
            <div className="w-full mt-4">
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-300"
                  style={{ width: '100%' }}
                />
              </div>
              <p className="text-xs text-slate-500 mt-2 text-center">Checking {scan.status === 'scanning' ? 'system files, apps, and data...' : ''}</p>
            </div>
          )}
          
          {scan.scanTime > 0 && (
            <p className="text-xs text-slate-500 mt-2">Scan completed in {scan.scanTime.toFixed(2)}ms</p>
          )}
        </div>
        
        <button
          onClick={onStartScan}
          disabled={scan.status === 'scanning'}
          className={`w-full mt-6 py-3 rounded-xl font-semibold transition-all ${
            scan.status === 'scanning'
              ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:opacity-90 active:scale-98'
          }`}
        >
          {scan.status === 'scanning' ? 'Scanning...' : 'Start Full Scan'}
        </button>
      </div>

      {/* Threats List */}
      {scan.threats.length > 0 && (
        <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Detected Threats ({scan.threats.length})</h3>
            <button
              onClick={onFixAll}
              className="px-4 py-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg text-sm font-medium hover:bg-emerald-500/30 transition-colors"
            >
              Fix All
            </button>
          </div>
          
          <div className="space-y-2">
            {scan.threats.map((threat) => (
              <div
                key={threat.id}
                className={`p-3 rounded-xl border transition-all cursor-pointer ${
                  selectedThreat === threat.id
                    ? 'bg-slate-700/50 border-indigo-500/50'
                    : 'bg-slate-800/50 border-slate-700/50 hover:border-slate-600'
                }`}
                onClick={() => setSelectedThreat(selectedThreat === threat.id ? null : threat.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <span className="text-xl mt-0.5">{getSeverityIcon(threat.severity)}</span>
                    <div>
                      <h4 className="font-medium text-white">{threat.name}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">{threat.location}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${getSeverityColor(threat.severity)}`}>
                          {threat.severity.toUpperCase()}
                        </span>
                        <span className="text-xs text-slate-500">
                          {new Date(threat.detected).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onFixThreat(threat.id);
                    }}
                    className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-sm font-medium hover:bg-blue-500/30 transition-colors"
                  >
                    Fix
                  </button>
                </div>
                
                {selectedThreat === threat.id && (
                  <div className="mt-3 pt-3 border-t border-slate-600">
                    <p className="text-xs text-slate-400">
                      <strong>Location:</strong> {threat.location}<br />
                      <strong>Detected:</strong> {new Date(threat.detected).toLocaleString()}<br />
                      <strong>Severity:</strong> {threat.severity === 'high' ? 'Immediate action recommended' :
                                                   threat.severity === 'medium' ? 'Action recommended' :
                                                   'Low risk, monitor closely'}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {scan.status === 'complete' && scan.threats.length === 0 && (
        <div className="bg-emerald-500/10 rounded-2xl p-6 border border-emerald-500/30 text-center">
          <span className="text-5xl">🎉</span>
          <h3 className="text-lg font-semibold text-emerald-400 mt-3">All Clean!</h3>
          <p className="text-slate-400 text-sm mt-1">No threats detected on your device</p>
        </div>
      )}

      {/* Scan Info */}
      <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
        <h3 className="font-medium mb-3">What We Scan</h3>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex items-center gap-2 text-slate-400">
            <span>📁</span> Local Storage Data
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <span>🗂️</span> Cached Files
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <span>📱</span> App Data
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <span>🔐</span> Security Patterns
          </div>
        </div>
      </div>
    </div>
  );
};

export default VirusScanner;
