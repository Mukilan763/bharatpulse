import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  CloudSun,
  Command,
  Compass,
  IndianRupee,
  Landmark,
  Map,
  MapPin,
  Menu,
  Palette,
  Receipt,
  Search,
  Sprout,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import { OverviewHome, TOOLS, type ToolId } from './features/OverviewHome';
import { emitToast, LoadingGrid } from './components/ui';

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

const THEMES: Array<{ id: ThemeId; label: string; bg: string; accent: string }> = [
  { id: 'light', label: 'Light', bg: '#F7F5F0', accent: '#EA580C' },
  { id: 'dark', label: 'Dark', bg: '#1E293B', accent: '#F97316' },
  { id: 'midnight', label: 'Midnight', bg: '#090F1E', accent: '#38BDF8' },
  { id: 'sand', label: 'Sand', bg: '#EBD9B4', accent: '#C2410C' },
  { id: 'monsoon', label: 'Monsoon', bg: '#CCFBF1', accent: '#0D9488' },
  { id: 'indigo', label: 'Indigo', bg: '#E0E7FF', accent: '#4F46E5' },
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
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [recentToolIds, setRecentToolIds] = useState<Array<Exclude<ToolId, 'overview'>>>(() => {
    try {
      const raw = localStorage.getItem('bharatpulse-recent');
      return raw ? (JSON.parse(raw) as Array<Exclude<ToolId, 'overview'>>) : [];
    } catch {
      return [];
    }
  });
  const paletteInputRef = useRef<HTMLInputElement>(null);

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

  // Listen for toast events and scroll position
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onToast = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      setToastMessage(detail);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setToastMessage(null), 2000);
    };
    const onScroll = () => setShowScrollTop(window.scrollY > 320);

    window.addEventListener('bp:toast', onToast);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('bp:toast', onToast);
      window.removeEventListener('scroll', onScroll);
      if (timer) clearTimeout(timer);
    };
  }, []);

  // Global Ctrl+K / Cmd+K Command Palette shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (paletteOpen) {
      setPaletteQuery('');
      setPaletteIndex(0);
      setTimeout(() => paletteInputRef.current?.focus(), 20);
    }
  }, [paletteOpen]);

  const selectTool = (id: ToolId, initialQuery?: string) => {
    setActiveTool(id);
    setToolQuery(initialQuery);
    setMobileMenuOpen(false);
    setPaletteOpen(false);
    if (id !== 'overview') {
      setRecentToolIds((prev) => {
        const next = [id, ...prev.filter((x) => x !== id)].slice(0, 4);
        try {
          localStorage.setItem('bharatpulse-recent', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const applyTheme = (nextTheme: ThemeId, label: string) => {
    setTheme(nextTheme);
    emitToast(`Theme: ${label}`);
  };

  const paletteMatches = useMemo(() => {
    const q = paletteQuery.trim();
    if (!q) return TOOLS.map((t) => ({ ...t, passQuery: undefined as string | undefined }));

    const lower = q.toLowerCase();
    // Smart intent detection inside Command Palette
    if (/^\d{6}$/.test(q)) {
      const pinTool = TOOLS.find((t) => t.id === 'pincode')!;
      return [{ ...pinTool, title: `Look up PIN ${q}`, passQuery: q }];
    }
    if (/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/.test(q)) {
      const ifscTool = TOOLS.find((t) => t.id === 'ifsc')!;
      return [{ ...ifscTool, title: `Verify IFSC ${q.toUpperCase()}`, passQuery: q.toUpperCase() }];
    }

    return TOOLS.filter(
      (t) =>
        t.title.toLowerCase().includes(lower) ||
        t.subtitle.toLowerCase().includes(lower) ||
        t.keywords.some((k) => k.includes(lower) || lower.includes(k))
    ).map((t) => ({ ...t, passQuery: undefined as string | undefined }));
  }, [paletteQuery]);

  const renderContent = () => {
    switch (activeTool) {
      case 'overview':
        return <OverviewHome onSelectTool={selectTool} recentToolIds={recentToolIds} />;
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
              onClick={() => applyTheme(t.id, t.label)}
              className={`tactile-btn flex cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-semibold ${
                active
                  ? 'border-orange-400 bg-orange-50/80 text-zinc-900'
                  : 'border-[#E8E4DC] bg-[#FAF9F6] text-zinc-600 hover:bg-[#EFECE4]'
              }`}
              aria-pressed={active}
            >
              <span
                className="h-3 w-3 shrink-0 rounded-full"
                style={{
                  background: `linear-gradient(135deg, ${t.bg} 52%, ${t.accent} 52%)`,
                  boxShadow: 'inset 0 0 0 1px var(--bp-swatch-ring)',
                }}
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
                    className={`h-4 w-4 transition-transform ${
                      isActive ? 'text-orange-400' : 'text-zinc-400'
                    }`}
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
      <header className="bp-glass sticky top-0 z-30 flex items-center justify-between border-b border-[#E8E4DC] px-5 py-3.5 lg:hidden">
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

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="tactile-btn cursor-pointer rounded-xl border border-[#E8E4DC] bg-white p-2 text-zinc-700"
            aria-label="Open quick jump"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="tactile-btn cursor-pointer rounded-xl border border-[#E8E4DC] bg-white p-2 text-zinc-700"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="bp-view-enter fixed inset-x-0 top-[61px] bottom-0 z-20 space-y-6 overflow-y-auto bg-[#F7F5F0] p-5 lg:hidden">
          <SidebarNav />
          <ThemeSwitcher />
        </div>
      )}

      {/* Global Ctrl+K Command Palette */}
      {paletteOpen && (
        <div
          className="bp-backdrop-enter fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-20 backdrop-blur-xs"
          onClick={() => setPaletteOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Quick Jump Command Palette"
        >
          <div
            className="bp-modal-enter tactile-card w-full max-w-xl overflow-hidden rounded-3xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-[#F0ECE4] px-5 py-4">
              <Search className="h-5 w-5 text-zinc-400" />
              <input
                ref={paletteInputRef}
                type="text"
                value={paletteQuery}
                onChange={(e) => {
                  setPaletteQuery(e.target.value);
                  setPaletteIndex(0);
                }}
                onKeyDown={(e) => {
                  if (!paletteMatches.length) return;
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setPaletteIndex((i) => (i + 1) % paletteMatches.length);
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setPaletteIndex((i) => (i - 1 + paletteMatches.length) % paletteMatches.length);
                  } else if (e.key === 'Enter') {
                    e.preventDefault();
                    const picked = paletteMatches[paletteIndex];
                    if (picked) selectTool(picked.id, picked.passQuery);
                  }
                }}
                placeholder="Jump to any utility, or type a 6-digit PIN / IFSC..."
                className="flex-1 bg-transparent text-sm font-medium text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setPaletteOpen(false)}
                className="rounded-lg border border-[#E8E4DC] px-2 py-0.5 font-mono text-[11px] text-zinc-400 hover:text-zinc-700"
              >
                ESC
              </button>
            </div>

            <ul className="max-h-80 divide-y divide-[#F4F1EA] overflow-y-auto p-2">
              {paletteMatches.map((item, idx) => {
                const Icon = item.icon;
                const active = idx === paletteIndex;
                return (
                  <li key={`${item.id}-${idx}`}>
                    <button
                      type="button"
                      onMouseEnter={() => setPaletteIndex(idx)}
                      onClick={() => selectTool(item.id, item.passQuery)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl px-3.5 py-3 text-left transition-colors ${
                        active ? 'bg-orange-50/70' : 'hover:bg-[#FAF9F6]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`rounded-xl p-2 ${item.accent}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-zinc-900">{item.title}</div>
                          <div className="text-xs text-zinc-500">{item.category}</div>
                        </div>
                      </div>
                      <ArrowRight
                        className={`h-4 w-4 ${active ? 'text-orange-600' : 'text-zinc-300'}`}
                      />
                    </button>
                  </li>
                );
              })}
              {paletteMatches.length === 0 && (
                <li className="px-4 py-8 text-center text-xs text-zinc-400">
                  No matching utilities found.
                </li>
              )}
            </ul>

            <div className="flex items-center justify-between border-t border-[#F0ECE4] bg-[#FAF9F6] px-5 py-2.5 text-[11px] font-medium text-zinc-400">
              <span>↑↓ Navigate · ↵ Open · Esc Close</span>
              <span className="font-mono text-[10px]">BharatPulse Quick Jump</span>
            </div>
          </div>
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
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {activeTool !== 'overview' ? (
                <button
                  type="button"
                  onClick={() => selectTool('overview')}
                  className="tactile-btn bp-glass inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-[#E8E4DC] px-3.5 py-1.5 text-xs font-semibold text-zinc-700 hover:border-orange-300"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Overview</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setPaletteOpen(true)}
                  className="tactile-btn bp-glass hidden cursor-pointer items-center gap-2 rounded-2xl border border-[#E8E4DC] px-3.5 py-1.5 text-xs font-medium text-zinc-500 hover:border-orange-300 sm:inline-flex"
                >
                  <Command className="h-3.5 w-3.5" />
                  <span>Quick Jump</span>
                  <kbd className="rounded bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-zinc-500 border border-[#E8E4DC]">
                    Ctrl K
                  </kbd>
                </button>
              )}
            </div>

            <div className="bp-glass no-scrollbar inline-flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto rounded-2xl border border-[#E8E4DC] px-3 py-1.5 shadow-2xs sm:flex-wrap">
              <Palette className="mr-1 h-3.5 w-3.5 shrink-0 text-zinc-400" />
              {THEMES.map((t) => {
                const active = theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => applyTheme(t.id, t.label)}
                    className={`tactile-btn inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-semibold ${
                      active
                        ? 'bg-zinc-900 text-white shadow-2xs'
                        : 'text-zinc-600 hover:bg-[#EFECE4]'
                    }`}
                    aria-pressed={active}
                  >
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{
                        background: `linear-gradient(135deg, ${t.bg} 52%, ${t.accent} 52%)`,
                        boxShadow: 'inset 0 0 0 1px var(--bp-swatch-ring)',
                      }}
                    />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div key={activeTool} className="bp-view-enter">
            <Suspense fallback={<LoadingGrid count={3} />}>
              {renderContent()}
            </Suspense>
          </div>
        </main>
      </div>

      {/* Floating Scroll-to-Top */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className={`bp-toast-enter tactile-btn bp-glass fixed right-5 z-40 cursor-pointer rounded-2xl border border-[#E8E4DC] p-3 text-zinc-700 shadow-lg hover:border-orange-300 ${
            toastMessage ? 'bottom-18' : 'bottom-5'
          }`}
          aria-label="Scroll to top"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      {/* Floating Tactile Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="bp-toast-enter bp-glass fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-2xl border border-[#E8E4DC] px-4 py-2.5 text-xs font-semibold text-zinc-900 shadow-xl"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default App;
