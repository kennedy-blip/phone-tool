import { useAppState } from './hooks/useAppState';
import Dashboard from './components/Dashboard';
import VirusScanner from './components/VirusScanner';
import CrashScanner from './components/CrashScanner';
import DeepCleaner from './components/DeepCleaner';
import BatteryMonitor from './components/BatteryMonitor';
import SafeFolder from './components/SafeFolder';
import SpeedBooster from './components/SpeedBooster';
import BatteryProtection from './components/BatteryProtection';
import { FeatureType } from './types';

const FEATURE_TITLES: Record<FeatureType, string> = {
  dashboard: 'Dashboard',
  virus: 'Virus Scanner',
  crash: 'App Recovery',
  clean: 'Deep Clean',
  battery: 'Battery Monitor',
  safe: 'Safe Folder',
  boost: 'Speed Boost',
  protect: 'Protection',
};

function App() {
  const {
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
  } = useAppState();

  const renderFeature = () => {
    switch (state.activeFeature) {
      case 'dashboard':
        return <Dashboard onNavigate={setActiveFeature} state={state} />;
      case 'virus':
        return (
          <VirusScanner
            scan={state.scan}
            onStartScan={startVirusScan}
            onFixThreat={fixThreat}
            onFixAll={fixAllThreats}
          />
        );
      case 'crash':
        return (
          <CrashScanner
            apps={state.scan.apps}
            scanStatus={state.scan.status}
            onStartScan={startCrashScan}
            onToggleApp={toggleAppSelection}
            onFixApp={fixApp}
            onFixAll={fixAllCrashedApps}
          />
        );
      case 'clean':
        return (
          <DeepCleaner
            cleanItems={state.scan.cleanItems}
            scanStatus={state.scan.status}
            onToggleItem={toggleCleanItem}
            onClean={performDeepClean}
            cacheCleared={state.storage.cacheCleared}
          />
        );
      case 'battery':
        return <BatteryMonitor battery={state.battery} />;
      case 'safe':
        return (
          <SafeFolder
            files={state.safeFiles}
            onAddFile={addSafeFile}
            onDeleteFile={deleteSafeFile}
          />
        );
      case 'boost':
        return (
          <SpeedBooster
            boostStats={state.boostStats}
            scanStatus={state.scan.status}
            onBoost={performSpeedBoost}
          />
        );
      case 'protect':
        return (
          <BatteryProtection
            settings={state.protectionSettings}
            onToggle={toggleProtection}
          />
        );
      default:
        return <Dashboard onNavigate={setActiveFeature} state={state} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-lg border-b border-slate-700/50">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {state.activeFeature !== 'dashboard' && (
              <button
                onClick={() => setActiveFeature('dashboard')}
                className="p-2 -ml-2 hover:bg-slate-700/50 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            )}
            <div>
              <h1 className="text-lg font-semibold text-white">{FEATURE_TITLES[state.activeFeature]}</h1>
              <p className="text-xs text-slate-400 capitalize">{state.device.os} • {state.device.browser}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-sm font-medium">
              {state.healthScore}% Healthy
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-4">
        {renderFeature()}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-lg border-t border-slate-700/50 safe-area-bottom">
        <div className="grid grid-cols-5 gap-1 p-2">
          {[
            { id: 'dashboard' as FeatureType, icon: '🏠', label: 'Home' },
            { id: 'virus' as FeatureType, icon: '🛡️', label: 'Virus' },
            { id: 'clean' as FeatureType, icon: '✨', label: 'Clean' },
            { id: 'battery' as FeatureType, icon: '🔋', label: 'Battery' },
            { id: 'boost' as FeatureType, icon: '🚀', label: 'Boost' },
          ].map(({ id, icon, label }) => (
            <button
              key={id}
              onClick={() => setActiveFeature(id)}
              className={`flex flex-col items-center py-2 px-1 rounded-lg transition-all ${
                state.activeFeature === id
                  ? 'bg-indigo-500/20 text-indigo-400'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <span className="text-xl">{icon}</span>
              <span className="text-[10px] mt-0.5">{label}</span>
            </button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-1 p-2 border-t border-slate-700/30">
          {[
            { id: 'crash' as FeatureType, icon: '📦', label: 'Apps' },
            { id: 'safe' as FeatureType, icon: '🔒', label: 'Safe' },
            { id: 'protect' as FeatureType, icon: '⚡', label: 'Protect' },
          ].map(({ id, icon, label }) => (
            <button
              key={id}
              onClick={() => setActiveFeature(id)}
              className={`flex flex-col items-center py-2 px-1 rounded-lg transition-all ${
                state.activeFeature === id
                  ? 'bg-indigo-500/20 text-indigo-400'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <span className="text-xl">{icon}</span>
              <span className="text-[10px] mt-0.5">{label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

export default App;
