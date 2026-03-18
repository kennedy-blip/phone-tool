import { ResponsiveContainer, Tooltip, AreaChart, Area } from 'recharts';

interface BatteryProps {
  battery: {
    level: number;
    charging: boolean;
    health: number;
    temperature: number;
    voltage: number;
    chargingTime: number;
    dischargingTime: number;
    history: { time: string; level: number; charging: boolean }[];
  };
}

const BatteryMonitor: React.FC<BatteryProps> = ({ battery }) => {
  const getTimeRemaining = () => {
    if (battery.charging) {
      if (battery.chargingTime === Infinity || battery.chargingTime === 0) {
        return 'Calculating...';
      }
      const hours = Math.floor(battery.chargingTime / 3600);
      const mins = Math.floor((battery.chargingTime % 3600) / 60);
      return `${hours}h ${mins}m to full`;
    } else {
      if (battery.dischargingTime === Infinity || battery.dischargingTime === 0) {
        return 'Calculating...';
      }
      const hours = Math.floor(battery.dischargingTime / 3600);
      const mins = Math.floor((battery.dischargingTime % 3600) / 60);
      return `${hours}h ${mins}m remaining`;
    }
  };

  const getBatteryColor = () => {
    if (battery.level > 60) return '#22c55e';
    if (battery.level > 40) return '#eab308';
    if (battery.level > 20) return '#f97316';
    return '#ef4444';
  };

  const getHealthColor = () => {
    if (battery.health > 80) return 'text-emerald-400';
    if (battery.health > 60) return 'text-amber-400';
    return 'text-red-400';
  };

  return (
    <div className="space-y-4">
      {/* Main Battery Display */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700/50">
        <div className="flex items-center justify-center">
          <div className="relative">
            {/* Battery Outline */}
            <div className="flex items-center">
              <div
                className="w-32 h-52 rounded-2xl border-4 border-slate-600 flex flex-col justify-end overflow-hidden"
                style={{ borderColor: getBatteryColor() }}
              >
                {/* Battery Fill */}
                <div
                  className="w-full rounded-b-lg transition-all duration-500 flex items-center justify-center"
                  style={{
                    height: `${battery.level * 100}%`,
                    backgroundColor: getBatteryColor(),
                  }}
                >
                  <span className="text-white font-bold text-lg mb-2">
                    {Math.round(battery.level * 100)}%
                  </span>
                </div>
              </div>
              {/* Battery Cap */}
              <div
                className="w-4 h-12 rounded-r-lg ml-[-2px]"
                style={{ backgroundColor: getBatteryColor() }}
              />
            </div>

            {/* Charging Indicator */}
            {battery.charging && (
              <div className="absolute -top-2 -right-2 bg-amber-500 rounded-full p-2 animate-pulse">
                <span className="text-lg">⚡</span>
              </div>
            )}
          </div>
        </div>

        <div className="text-center mt-4">
          <p className="text-lg font-semibold">
            {battery.charging ? '🔌 Charging' : '🔋 On Battery'}
          </p>
          <p className="text-slate-400 text-sm mt-1">{getTimeRemaining()}</p>
        </div>
      </div>

      {/* Battery Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">❤️</span>
            <span className="text-slate-400 text-sm">Health</span>
          </div>
          <p className={`text-2xl font-bold ${getHealthColor()}`}>{battery.health}%</p>
          <p className="text-xs text-slate-500 mt-1">
            {battery.health > 80 ? 'Excellent' : battery.health > 60 ? 'Good' : 'Replace Soon'}
          </p>
        </div>

        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">🌡️</span>
            <span className="text-slate-400 text-sm">Temperature</span>
          </div>
          <p className={`text-2xl font-bold ${battery.temperature > 40 ? 'text-red-400' : 'text-blue-400'}`}>
            {battery.temperature}°C
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {battery.temperature > 40 ? 'Overheating!' : 'Normal range'}
          </p>
        </div>

        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">⚡</span>
            <span className="text-slate-400 text-sm">Voltage</span>
          </div>
          <p className="text-2xl font-bold text-purple-400">{battery.voltage.toFixed(2)}V</p>
          <p className="text-xs text-slate-500 mt-1">
            {battery.voltage > 4.2 ? 'Overvoltage' : 'Normal'}
          </p>
        </div>

        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">🔄</span>
            <span className="text-slate-400 text-sm">Cycles</span>
          </div>
          <p className="text-2xl font-bold text-cyan-400">{battery.charging ? '~450' : '~450'}</p>
          <p className="text-xs text-slate-500 mt-1">of 1000 max</p>
        </div>
      </div>

      {/* Battery History Chart */}
      {battery.history.length > 1 && (
        <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
          <h3 className="font-semibold mb-3">Battery History</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={battery.history}>
                <defs>
                  <linearGradient id="batteryGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                  labelStyle={{ color: '#94a3b8' }}
                />
                <Area
                  type="monotone"
                  dataKey="level"
                  stroke="#22d3ee"
                  strokeWidth={2}
                  fill="url(#batteryGradient)"
                  name="Battery %"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Battery Tips */}
      <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
        <h3 className="font-medium mb-3">🔋 Battery Tips</h3>
        <ul className="text-sm text-slate-400 space-y-2">
          <li className="flex items-start gap-2">
            <span>💡</span>
            <span>Keep battery between 20-80% for optimal longevity</span>
          </li>
          <li className="flex items-start gap-2">
            <span>🌡️</span>
            <span>Avoid extreme temperatures while charging</span>
          </li>
          <li className="flex items-start gap-2">
            <span>⚡</span>
            <span>Use original charger for best results</span>
          </li>
          <li className="flex items-start gap-2">
            <span>🔌</span>
            <span>Unplug when fully charged to reduce heat</span>
          </li>
        </ul>
      </div>

      {/* Charging Status */}
      <div className={`rounded-xl p-4 border ${
        battery.charging
          ? 'bg-amber-500/10 border-amber-500/30'
          : 'bg-slate-800/50 border-slate-700/50'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{battery.charging ? '⚡' : '🔌'}</span>
            <div>
              <p className="font-medium">
                {battery.charging ? 'Charging Active' : 'On Battery Power'}
              </p>
              <p className="text-xs text-slate-400">
                {battery.charging
                  ? `Will charge in ${Math.round((1 - battery.level) * battery.chargingTime / 60)} minutes`
                  : `Battery will last approximately ${Math.round(battery.level * battery.dischargingTime / 3600)} hours`
                }
              </p>
            </div>
          </div>
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${
            battery.charging
              ? 'bg-amber-500/20 text-amber-400'
              : 'bg-slate-700 text-slate-300'
          }`}>
            {battery.charging ? '⚡ ' + Math.round((1 - battery.level) * 60) + 'm' : '🔋 ' + Math.round(battery.level * 100) + '%'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BatteryMonitor;
