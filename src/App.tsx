import React, { lazy, Suspense, useEffect, useState } from 'react';
import {
  BookOpen,
  CloudSun,
  Compass,
  IndianRupee,
  Landmark,
  Map,
  MapPin,
  Menu,
  Palette,
  Receipt,
  Sprout,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import { OverviewHome, type ToolId } from './features/OverviewHome';
import { LoadingGrid } from './components/ui';

const PincodeTool = lazy(() =>
  import('./features/PincodeTool').then((m) => ({ default: m.PincodeTool }))
);
const IfscTool = lazy(() =>
  import('./features/IfscTool').then((m) => ({ default: m.IfscTool }))
);
const CurrencyTool = lazy(() =>
  import('./features/CurrencyTool').then((m) => ({ default: m.CurrencyTool }))
);
const WeatherAqiTool = lazy(() =>
  import('./features/WeatherAqiTool').then((m) => ({ default: m.WeatherAqiTool }))
);
const MutualFundTool = lazy(() =>
  import('./features/MutualFundTool').then((m) => ({ default: m.MutualFundTool }))
);
const GstTool = lazy(() =>
  import('./features/GstTool').then((m) => ({ default: m.GstTool }))
);
const EvChargingTool = lazy(() =>
  import('./features/EvChargingTool').then((m) => ({ default: m.EvChargingTool }))
);
const BharatKnowledgeTool = lazy(() =>
  import('./features/BharatKnowledgeTool').then((m) => ({ default: m.BharatKnowledgeTool }))
);
const LgdExplorerTool = lazy(() =>
  import('./features/LgdExplorerTool').then((m) => ({ default: m.LgdExplorerTool }))
);
const UtilityDeskTool = lazy(() =>
  import('./features/UtilityDeskTool').then((m) => ({ default: m.UtilityDeskTool }))
);

type ThemeId = 'light' | 'dark' | 'midnight' | 'sand' | 'monsoon' | 'indigo';

const THEMES: Array<{ id: ThemeId; label: string; swatch: string }> = [
  { id: 'light', label: 'Light', swatch: '#F7F5F0' },
  { id: 'dark', label: 'Dark', swatch: '#0E1419' },
  { id: 'midnight', label: 'Midnight', swatch: '#070B14' },
  { id: 'sand', label: 'Sand', swatch: '#FBF4E8' },
  { id: 'monsoon', label: 'Monsoon', swatch: '#0D9488' },
  { id: 'indigo', label: 'Indigo', swatch: '#4F46E5' },
];

interface NavGroup {
  label: string;
  items: Array<{
    id: ToolId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Start Here',
    items: [{ id: 'overview', label: 'Overview', icon: Compass }],
  },
  {
    label: 'Daily Essentials',
    items: [
      { id: 'pincode', label: 'PIN Code & Post', icon: MapPin },
      { id: 'weather', label: 'Weather & AQI', icon: CloudSun },
      { id: 'currency', label: 'INR Converter', icon: IndianRupee },
      { id: 'utility', label: 'Word & Network', icon: BookOpen },
    ],
  },
  {
    label: 'Money & Compliance',
    items: [
      { id: 'ifsc', label: 'Bank & IFSC', icon: Landmark },
      { id: 'mutualfunds', label: 'Mutual Funds', icon: TrendingUp },
      { id: 'gst', label: 'GST HSN & SAC', icon: Receipt },
    ],
  },
  {
    label: 'Mobility & Bharat',
    items: [
      { id: 'ev', label: 'EV Chargers', icon: Zap },
      { id: 'lgd', label: 'LGD Directory', icon: Map },
      { id: 'bharat', label: 'MSP · GI · ISRO', icon: Sprout },
    ],
  },
];

export function App() {
  const [activeTool, setActiveTool] = useState<ToolId>('overview');
  const [toolQuery, setToolQuery] = useState<string | undefined>(undefined);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeId>(() => {
    try {
      const saved = localStorage.getItem('bharatpulse-theme') as ThemeId | null;
      return saved && THEMES.some((t) => t.id === saved) ? saved : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('bharatpulse-theme', theme);
    } catch {
      // ignore storage failures
    }
  }, [theme]);

  const selectTool = (id: ToolId, initialQuery?: string) => {
    setActiveTool(id);
    setToolQuery(initialQuery);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderContent = () => {
    switch (activeTool) {
      case 'overview':
        return <OverviewHome onSelectTool={selectTool} />;
      case 'pincode':
        return <PincodeTool initialQuery={toolQuery} />;
      case 'ifsc':
        return <IfscTool initialQuery={toolQuery} />;
      case 'currency':
        return <CurrencyTool />;
      case 'weather':
        return <WeatherAqiTool initialCity={toolQuery} />;
      case 'utility':
        return <UtilityDeskTool />;
      case 'mutualfunds':
        return <MutualFundTool initialQuery={toolQuery} />;
      case 'gst':
        return <GstTool initialQuery={toolQuery} />;
      case 'ev':
        return <EvChargingTool />;
      case 'lgd':
        return <LgdExplorerTool />;
      case 'bharat':
        return <BharatKnowledgeTool />;
    }
  };

  const ThemeSwitcher = () => (
    <div className="rounded-2xl border border-[#E8E4DC] bg-white/70 p-3.5">
      <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
        <Palette className="h-3.5 w-3.5" />
        <span>Theme</span>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {THEMES.map((t) => {
          const active = theme === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTheme(t.id)}
              className={`tactile-btn flex cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-semibold ${
                active
                  ? 'border-orange-400 bg-orange-50/80 text-zinc-900'
                  : 'border-[#E8E4DC] bg-[#FAF9F6] text-zinc-600 hover:bg-[#EFECE4]'
              }`}
              aria-pressed={active}
            >
              <span
                className="h-3 w-3 shrink-0 rounded-full border border-black/15"
                style={{ backgroundColor: t.swatch }}
              />
              <span className="truncate">{t.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  const SidebarNav = () => (
    <nav className="space-y-6">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <div className="mb-2 px-3 text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
            {group.label}
          </div>
          <div className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeTool === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTool(item.id)}
                  className={`tactile-btn flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold ${
                    isActive
                      ? 'bg-zinc-900 text-white shadow-xs'
                      : 'text-zinc-600 hover:bg-[#EFECE4] hover:text-zinc-900'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${isActive ? 'text-orange-400' : 'text-zinc-400'}`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-zinc-900">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E8E4DC] bg-[#F7F5F0]/90 px-5 py-3.5 backdrop-blur-md lg:hidden">
        <button
          type="button"
          onClick={() => selectTool('overview')}
          className="flex cursor-pointer items-center gap-2.5"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-600 text-sm font-extrabold text-white shadow-xs">
            BP
          </div>
          <div className="text-left">
            <div className="text-sm font-extrabold tracking-tight text-zinc-900">
              BharatPulse
            </div>
            <div className="text-[11px] font-medium text-zinc-500">India Utility Suite</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="tactile-btn cursor-pointer rounded-xl border border-[#E8E4DC] bg-white p-2 text-zinc-700"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-x-0 top-[61px] bottom-0 z-20 space-y-6 overflow-y-auto bg-[#F7F5F0] p-5 lg:hidden">
          <SidebarNav />
          <ThemeSwitcher />
        </div>
      )}

      <div className="mx-auto flex max-w-7xl gap-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-8 space-y-6">
            <button
              type="button"
              onClick={() => selectTool('overview')}
              className="flex w-full cursor-pointer items-center gap-3 px-2 text-left"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-600 text-base font-extrabold text-white shadow-sm">
                BP
              </div>
              <div>
                <div className="text-base font-extrabold tracking-tight text-zinc-900">
                  BharatPulse
                </div>
                <div className="text-xs font-medium text-zinc-500">Everyday India Suite</div>
              </div>
            </button>

            <SidebarNav />

            <ThemeSwitcher />

            <div className="rounded-2xl border border-[#E8E4DC] bg-white/70 p-4 text-xs leading-relaxed text-zinc-500">
              <div className="font-semibold text-zinc-700">Open Public APIs</div>
              <p className="mt-1">
                Powered by keyless endpoints curated from{' '}
                <span className="font-mono text-[11px] text-zinc-700">
                  public-apis/public-apis
                </span>
                .
              </p>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="min-w-0 flex-1 pb-12">
          <div className="mb-5 flex flex-wrap items-center justify-end gap-2">
            <div className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#E8E4DC] bg-white/70 px-3 py-1.5 shadow-2xs">
              <Palette className="mr-1 h-3.5 w-3.5 text-zinc-400" />
              {THEMES.map((t) => {
                const active = theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTheme(t.id)}
                    className={`tactile-btn inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-semibold ${
                      active
                        ? 'bg-zinc-900 text-white shadow-2xs'
                        : 'text-zinc-600 hover:bg-[#EFECE4]'
                    }`}
                    aria-pressed={active}
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/15"
                      style={{ backgroundColor: t.swatch }}
                    />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <Suspense fallback={<LoadingGrid count={3} />}>
            {renderContent()}
          </Suspense>
        </main>
      </div>
    </div>
  );
}

export default App;
