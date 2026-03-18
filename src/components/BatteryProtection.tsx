import React, { useState, useEffect } from 'react';
import { ProtectionSetting } from '../types';

interface BatteryProtectionProps {
  settings: ProtectionSetting[];
  onToggle: (settingId: string) => void;
}

const BatteryProtection: React.FC<BatteryProtectionProps> = ({ settings, onToggle }) => {
  const [estimatedSavings, setEstimatedSavings] = useState(0);
  const [activeTips, setActiveTips] = useState<string[]>([]);

  useEffect(() => {
    const totalSavings = settings
      .filter(s => s.enabled)
      .reduce((sum, s) => sum + s.estimatedSavings, 0);
    setEstimatedSavings(totalSavings);

    const tips = settings
      .filter(s => s.enabled)
      .map(s => {
        switch (s.id) {
          case 'dark_mode': return '🌙 Dark mode reduces OLED power by up to 40%';
          case 'power_save': return '⚡ Power saving limits background sync';
          case 'sync': return '🔄 Reduced sync frequency saves battery';
          case 'location': return '📍 Location services disabled';
          case 'bluetooth': return '📶 Bluetooth auto-off enabled';
          case 'animations': return '✨ Animations reduced for better performance';
          case 'brightness': return '🔆 Auto brightness enabled';
          case 'haptic': return '📳 Haptic feedback reduced';
          default: return '';
        }
      });
    setActiveTips(tips);
  }, [settings]);

  const getIconForSetting = (setting: ProtectionSetting) => {
    return setting.icon;
  };

  return (
    <div className="space-y-4">
      {/* Protection Status */}
      <div className="bg-gradient-to-br from-green-600 to-emerald-600 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-green-100 text-sm">Battery Protection</p>
            <p className="text-3xl font-bold mt-1">{estimatedSavings}%</p>
            <p className="text-green-100 text-sm">estimated savings active</p>
          </div>
          <div className="relative">
            <svg className="w-20 h-20 transform -rotate-90">
              <circle
                cx="40" cy="40" r="35"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="6"
                fill="none"
              />
              <circle
                cx="40" cy="40" r="35"
                stroke="white"
                strokeWidth="6"
                fill="none"
                strokeDasharray={`${estimatedSavings * 2.2} 220`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl">🔋</span>
            </div>
          </div>
        </div>
      </div>

      {/* Protection Settings */}
      <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
        <h3 className="font-semibold mb-3">⚙️ Protection Settings</h3>
        
        <div className="space-y-2">
          {settings.map((setting) => (
            <div
              key={setting.id}
              className={`p-3 rounded-xl border transition-all ${
                setting.enabled
                  ? 'bg-emerald-500/10 border-emerald-500/30'
                  : 'bg-slate-800/50 border-slate-700/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{getIconForSetting(setting)}</span>
                  <div>
                    <h4 className="font-medium">{setting.name}</h4>
                    <p className="text-xs text-slate-400">{setting.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-emerald-400 font-medium">
                    +{setting.estimatedSavings}%
                  </span>
                  <button
                    onClick={() => onToggle(setting.id)}
                    className={`w-12 h-7 rounded-full transition-all relative ${
                      setting.enabled
                        ? 'bg-emerald-500'
                        : 'bg-slate-600'
                    }`}
                  >
                    <span
                      className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all shadow ${
                        setting.enabled ? 'left-6' : 'left-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Protections */}
      {activeTips.length > 0 && (
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
          <h3 className="font-semibold mb-3">✅ Active Protections</h3>
          <div className="space-y-2">
            {activeTips.map((tip, index) => (
              <div key={index} className="flex items-start gap-2 text-sm">
                <span className="text-emerald-400">✓</span>
                <span className="text-slate-300">{tip}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Battery Tips */}
      <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
        <h3 className="font-semibold mb-3">💡 Battery Optimization Tips</h3>
        <div className="grid grid-cols-1 gap-2">
          {[
            { icon: '🌡️', tip: 'Keep battery temperature between 20-35°C for optimal health' },
            { icon: '⚡', tip: 'Use fast charging only when necessary, slow charging is better for battery health' },
            { icon: '🔋', tip: 'Avoid letting battery drop below 20% regularly' },
            { icon: '📱', tip: 'Close background apps to reduce battery drain' },
            { icon: '🌙', tip: 'Use dark mode on OLED screens to save power' },
            { icon: '📶', tip: 'Turn off WiFi/Bluetooth when not in use' },
          ].map((item, index) => (
            <div key={index} className="flex items-start gap-2 p-2 bg-slate-700/30 rounded-lg">
              <span className="text-lg">{item.icon}</span>
              <p className="text-sm text-slate-300">{item.tip}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
        <h3 className="font-semibold mb-3">⚡ Quick Actions</h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              if (!settings.find(s => s.id === 'dark_mode')?.enabled) {
                onToggle('dark_mode');
              }
            }}
            className="p-3 bg-slate-700/50 rounded-xl text-sm font-medium hover:bg-slate-600/50 transition-colors flex items-center gap-2 justify-center"
          >
            <span>🌙</span> Dark Mode
          </button>
          <button
            onClick={() => {
              if (!settings.find(s => s.id === 'power_save')?.enabled) {
                onToggle('power_save');
              }
            }}
            className="p-3 bg-slate-700/50 rounded-xl text-sm font-medium hover:bg-slate-600/50 transition-colors flex items-center gap-2 justify-center"
          >
            <span>⚡</span> Power Save
          </button>
          <button
            onClick={() => {
              if (!settings.find(s => s.id === 'sync')?.enabled) {
                onToggle('sync');
              }
            }}
            className="p-3 bg-slate-700/50 rounded-xl text-sm font-medium hover:bg-slate-600/50 transition-colors flex items-center gap-2 justify-center"
          >
            <span>🔄</span> Reduce Sync
          </button>
          <button
            onClick={() => {
              if (!settings.find(s => s.id === 'brightness')?.enabled) {
                onToggle('brightness');
              }
            }}
            className="p-3 bg-slate-700/50 rounded-xl text-sm font-medium hover:bg-slate-600/50 transition-colors flex items-center gap-2 justify-center"
          >
            <span>🔆</span> Auto Bright
          </button>
        </div>
      </div>

      {/* Battery Health Info */}
      <div className="bg-amber-500/10 rounded-xl p-4 border border-amber-500/30">
        <div className="flex items-start gap-3">
          <span className="text-2xl">⚠️</span>
          <div>
            <h4 className="font-semibold text-amber-400">Battery Health Notice</h4>
            <p className="text-sm text-slate-300 mt-1">
              Battery health degrades over time. To maximize battery lifespan:
              avoid extreme temperatures, don't regularly charge to 100%, 
              and use original chargers. Consider replacing your battery 
              when health drops below 80%.
            </p>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
        <h3 className="font-medium mb-2">📊 Protection Summary</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-400">Active Settings</span>
            <span className="text-emerald-400 font-medium">
              {settings.filter(s => s.enabled).length} / {settings.length}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Estimated Battery Savings</span>
            <span className="text-blue-400 font-medium">{estimatedSavings}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Protection Level</span>
            <span className={`font-medium ${
              estimatedSavings >= 40 ? 'text-emerald-400' :
              estimatedSavings >= 20 ? 'text-amber-400' : 'text-slate-400'
            }`}>
              {estimatedSavings >= 40 ? '🛡️ Maximum' :
               estimatedSavings >= 20 ? '⚡ Moderate' : '📴 Minimal'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BatteryProtection;
