import React from 'react';
import { AppState, FeatureType } from '../types';
import { formatBytes } from '../utils/deviceApi';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

interface DashboardProps {
  onNavigate: (feature: FeatureType) => void;
  state: AppState;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate, state }) => {
  const { battery, storage, scan, boostStats, healthScore, stats, protectionSettings } = state;
  
  const runningApps = scan.apps.filter(a => a.status === 'running').length;
  const crashedApps = scan.apps.filter(a => a.status === 'crashed').length;
  const threatsFound = scan.threats.length;
  const protectionEnabled = protectionSettings.filter(s => s.enabled).length;

  const features = [
    { id: 'virus' as FeatureType, icon: '🛡️', title: 'Virus Scan', desc: `${threatsFound} threats found`, color: 'from-red-500 to-orange-500' },
    { id: 'crash' as FeatureType, icon: '📦', title: 'App Recovery', desc: `${crashedApps} apps need fix`, color: 'from-yellow-500 to-amber-500' },
    { id: 'clean' as FeatureType, icon: '✨', title: 'Deep Clean', desc: 'Clear cache & junk', color: 'from-emerald-500 to-teal-500' },
    { id: 'boost' as FeatureType, icon: '🚀', title: 'Speed Boost', desc: `${boostStats.totalBoosts} boosts done`, color: 'from-blue-500 to-indigo-500' },
    { id: 'battery' as FeatureType, icon: '🔋', title: 'Battery', desc: `${Math.round(battery.level * 100)}% health`, color: 'from-purple-500 to-pink-500' },
    { id: 'safe' as FeatureType, icon: '🔒', title: 'Safe Folder', desc: `${state.safeFiles.length} files stored`, color: 'from-cyan-500 to-blue-500' },
    { id: 'protect' as FeatureType, icon: '⚡', title: 'Protection', desc: `${protectionEnabled} settings on`, color: 'from-green-500 to-emerald-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Health Score Card */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-indigo-200 text-sm">Device Health Score</p>
            <p className="text-4xl font-bold text-white mt-1">{healthScore}%</p>
            <p className="text-indigo-200 text-xs mt-1">
              {healthScore >= 80 ? 'Excellent' : healthScore >= 60 ? 'Good' : healthScore >= 40 ? 'Fair' : 'Poor'}
            </p>
          </div>
          <div className="relative w-24 h-24">
            <svg className="w-24 h-24 transform -rotate-90">
              <circle cx="48" cy="48" r="40" stroke="rgba(255,255,255,0.2)" strokeWidth="8" fill="none" />
              <circle
                cx="48" cy="48" r="40"
                stroke="white" strokeWidth="8" fill="none"
                strokeDasharray={`${healthScore * 2.51} 251`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl">{healthScore >= 80 ? '💚' : healthScore >= 60 ? '💛' : '❤️'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
              <span className="text-xl">🔋</span>
            </div>
            <div>
              <p className="text-slate-400 text-xs">Battery</p>
              <p className="text-lg font-semibold">{Math.round(battery.level * 100)}%</p>
            </div>
          </div>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <span className="text-xl">💾</span>
            </div>
            <div>
              <p className="text-slate-400 text-xs">Storage</p>
              <p className="text-lg font-semibold">{formatBytes(storage.used)}</p>
            </div>
          </div>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <span className="text-xl">📱</span>
            </div>
            <div>
              <p className="text-slate-400 text-xs">Running Apps</p>
              <p className="text-lg font-semibold">{runningApps}</p>
            </div>
          </div>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500/20 rounded-lg flex items-center justify-center">
              <span className="text-xl">🚀</span>
            </div>
            <div>
              <p className="text-slate-400 text-xs">Memory</p>
              <p className="text-lg font-semibold">{state.device.memory} GB</p>
            </div>
          </div>
        </div>
      </div>

      {/* Battery History Chart */}
      {battery.history.length > 1 && (
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
          <h3 className="text-sm font-medium text-slate-300 mb-3">Battery History</h3>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={battery.history}>
                <XAxis dataKey="time" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis domain={[0, 100]} stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                  labelStyle={{ color: '#94a3b8' }}
                />
                <Line
                  type="monotone"
                  dataKey="level"
                  stroke="#22d3ee"
                  strokeWidth={2}
                  dot={false}
                  name="Battery %"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Feature Grid */}
      <div>
        <h3 className="text-sm font-medium text-slate-300 mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-3">
          {features.map((feature) => (
            <button
              key={feature.id}
              onClick={() => onNavigate(feature.id)}
              className={`bg-gradient-to-br ${feature.color} p-4 rounded-xl text-left transition-transform active:scale-95`}
            >
              <span className="text-2xl">{feature.icon}</span>
              <h4 className="font-semibold text-white mt-2">{feature.title}</h4>
              <p className="text-white/80 text-xs mt-0.5">{feature.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Stats Summary */}
      <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
        <h3 className="text-sm font-medium text-slate-300 mb-3">Session Stats</h3>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-slate-400 text-sm">Threats Fixed</span>
            <span className="text-emerald-400 font-medium">{stats.threatsFixed}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400 text-sm">Apps Optimized</span>
            <span className="text-blue-400 font-medium">{stats.appsOptimized}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400 text-sm">Cache Cleared</span>
            <span className="text-purple-400 font-medium">{formatBytes(storage.cacheCleared)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400 text-sm">Total Boosts</span>
            <span className="text-amber-400 font-medium">{boostStats.totalBoosts}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
