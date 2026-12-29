import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Clock,
  CloudSun,
  IndianRupee,
  Landmark,
  Loader2,
  Map,
  MapPin,
  Receipt,
  Search,
  Sparkles,
  Sprout,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import {
  getFxRates,
  getWeatherAndAqi,
  lookupIfsc,
  lookupPincode,
  MAJOR_INDIAN_CITIES,
} from '../services/indiaApis';

export type ToolId =
  | 'overview'
  | 'pincode'
  | 'weather'
  | 'currency'
  | 'utility'
  | 'ifsc'
  | 'mutualfunds'
  | 'gst'
  | 'ev'
  | 'lgd'
  | 'bharat';

interface ToolCardMeta {
  id: Exclude<ToolId, 'overview'>;
  title: string;
  subtitle: string;
  category: string;
  keywords: string[];
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}

export const TOOLS: ToolCardMeta[] = [
  {
    id: 'pincode',
    title: 'PIN Code & Post Office',
    subtitle: 'Check delivery status, district, division & branch for any 6-digit PIN.',
    category: 'Daily Essentials',
    keywords: ['pin', 'pincode', 'postal', 'post office', 'delivery', 'address', 'zip'],
    icon: MapPin,
    accent: 'bg-orange-50 text-orange-600',
  },
  {
    id: 'ifsc',
    title: 'Bank & IFSC Verifier',
    subtitle: 'Verify branch address, MICR & UPI/IMPS/NEFT/RTGS support before paying.',
    category: 'Money & Compliance',
    keywords: ['ifsc', 'bank', 'branch', 'micr', 'upi', 'neft', 'rtgs', 'imps', 'sbi', 'hdfc', 'icici'],
    icon: Landmark,
    accent: 'bg-teal-50 text-teal-700',
  },
  {
    id: 'mutualfunds',
    title: 'Mutual Fund NAV Tracker',
    subtitle: 'Search Indian AMFI schemes, latest NAV & 30-session performance trend.',
    category: 'Money & Compliance',
    keywords: ['mutual', 'fund', 'nav', 'sip', 'amfi', 'nifty', 'flexi', 'equity', 'parag'],
    icon: TrendingUp,
    accent: 'bg-emerald-50 text-emerald-700',
  },
  {
    id: 'gst',
    title: 'GST HSN & SAC Finder',
    subtitle: 'Look up official HSN goods & SAC service codes for GST invoicing.',
    category: 'Money & Compliance',
    keywords: ['gst', 'hsn', 'sac', 'tax', 'invoice', 'goods', 'service', 'cotton'],
    icon: Receipt,
    accent: 'bg-amber-50 text-amber-700',
  },
  {
    id: 'weather',
    title: 'Weather & Air Quality',
    subtitle: 'Live temperature, humidity & US AQI / PM2.5 across Indian cities.',
    category: 'Daily Essentials',
    keywords: ['weather', 'aqi', 'air', 'pollution', 'pm2.5', 'temperature', 'rain', 'climate'],
    icon: CloudSun,
    accent: 'bg-sky-50 text-sky-700',
  },
  {
    id: 'currency',
    title: 'INR Currency Converter',
    subtitle: 'Live INR exchange rates against USD, EUR, GBP, SGD, JPY & more.',
    category: 'Daily Essentials',
    keywords: ['inr', 'usd', 'eur', 'gbp', 'sgd', 'jpy', 'currency', 'fx', 'exchange', 'dollar', 'rupee'],
    icon: IndianRupee,
    accent: 'bg-indigo-50 text-indigo-700',
  },
  {
    id: 'ev',
    title: 'EV Charging Stations',
    subtitle: 'Find public EV chargers across Indian cities with operator & address.',
    category: 'Mobility & Bharat',
    keywords: ['ev', 'electric', 'charger', 'charging', 'station', 'tata power', 'vehicle'],
    icon: Zap,
    accent: 'bg-teal-50 text-teal-700',
  },
  {
    id: 'bharat',
    title: 'Crop MSP, GI & ISRO',
    subtitle: 'Official crop MSP benchmarks, India GI heritage tags & ISRO missions.',
    category: 'Mobility & Bharat',
    keywords: ['msp', 'crop', 'farmer', 'wheat', 'paddy', 'gi', 'heritage', 'isro', 'space', 'rocket'],
    icon: Sprout,
    accent: 'bg-orange-50 text-orange-600',
  },
  {
    id: 'lgd',
    title: 'India LGD Directory',
    subtitle: 'Official LGD codes for Indian states, districts, sub-districts & blocks.',
    category: 'Mobility & Bharat',
    keywords: ['lgd', 'state', 'district', 'subdistrict', 'block', 'census', 'tehsil', 'taluka'],
    icon: Map,
    accent: 'bg-amber-50 text-amber-700',
  },
  {
    id: 'utility',
    title: 'Word & Network Desk',
    subtitle: 'English dictionary with pronunciation plus public IP, ISP & timezone check.',
    category: 'Daily Essentials',
    keywords: ['word', 'dictionary', 'meaning', 'ip', 'isp', 'network', 'wifi', 'timezone'],
    icon: BookOpen,
    accent: 'bg-sky-50 text-sky-700',
  },
];

interface SmartSuggestion {
  key: string;
  toolId: Exclude<ToolId, 'overview'>;
  query?: string;
  badge: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}

const QUICK_EXAMPLES = [
  { label: '110001', hint: 'PIN' },
  { label: 'SBIN0000691', hint: 'IFSC' },
  { label: '100 USD', hint: 'FX' },
  { label: 'Bengaluru', hint: 'Weather' },
  { label: 'cotton', hint: 'HSN' },
  { label: 'Parag Parikh', hint: 'MF' },
];

const CATEGORIES = [
  'All',
  'Daily Essentials',
  'Money & Compliance',
  'Mobility & Bharat',
] as const;

const GUIDED_SCENARIOS: Array<{
  prompt: string;
  action: string;
  toolId: Exclude<ToolId, 'overview'>;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  query?: string;
}> = [
  {
    prompt: 'Transferring money?',
    action: 'Verify IFSC & UPI rails',
    toolId: 'ifsc',
    icon: Landmark,
    accent: 'bg-teal-50 text-teal-700',
  },
  {
    prompt: 'Sending a parcel?',
    action: 'Check PIN delivery status',
    toolId: 'pincode',
    icon: MapPin,
    accent: 'bg-orange-50 text-orange-600',
  },
  {
    prompt: 'Creating a GST invoice?',
    action: 'Find HSN / SAC code',
    toolId: 'gst',
    icon: Receipt,
    accent: 'bg-amber-50 text-amber-700',
  },
  {
    prompt: 'Driving an EV?',
    action: 'Locate chargers on map',
    toolId: 'ev',
    icon: Zap,
    accent: 'bg-emerald-50 text-emerald-700',
  },
];

export function OverviewHome({
  onSelectTool,
  recentToolIds = [],
}: {
  onSelectTool: (id: ToolId, initialQuery?: string) => void;
  recentToolIds?: Array<Exclude<ToolId, 'overview'>>;
}) {
  const [quickInput, setQuickInput] = useState('');
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [usdInr, setUsdInr] = useState<number | null>(null);
  const [inrRates, setInrRates] = useState<Record<string, number>>({});
  const [delhiTemp, setDelhiTemp] = useState<{ temp: number; aqi: number } | null>(null);

  const [liveAnswer, setLiveAnswer] = useState<SmartSuggestion | null>(null);
  const [liveLoading, setLiveLoading] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getFxRates('INR')
      .then((r) => {
        setInrRates(r.rates || {});
        if (r.rates?.USD) {
          setUsdInr(1 / r.rates.USD);
        }
      })
      .catch(() => {});
    getWeatherAndAqi(28.6139, 77.209)
      .then((w) => setDelhiTemp({ temp: w.temperature, aqi: w.usAqi }))
      .catch(() => {});
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const trimmed = quickInput.trim();

  // Live debounced API lookup for exact PIN / IFSC / Currency expressions
  useEffect(() => {
    if (!trimmed) {
      setLiveAnswer(null);
      setLiveLoading(false);
      return;
    }

    // 1. Instant Currency expression: e.g. "100 USD" or "50 EUR" or "USD"
    const fxMatch = trimmed.match(/^(\d+(?:\.\d+)?)?\s*(USD|EUR|GBP|SGD|JPY|AUD|CAD|CHF)$/i);
    if (fxMatch) {
      const qty = fxMatch[1] ? parseFloat(fxMatch[1]) : 1;
      const code = fxMatch[2].toUpperCase();
      const rateFromInr = inrRates[code];
      if (rateFromInr) {
        const inrAmount = qty / rateFromInr;
        setLiveAnswer({
          key: `fx-${code}-${qty}`,
          toolId: 'currency',
          badge: 'Instant FX',
          title: `${qty.toLocaleString('en-US')} ${code} = ₹ ${inrAmount.toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`,
          subtitle: `1 ${code} = ₹ ${(1 / rateFromInr).toFixed(2)} INR · Open INR Converter`,
          icon: IndianRupee,
          accent: 'bg-indigo-50 text-indigo-700',
        });
        setLiveLoading(false);
        return;
      }
    }

    // 2. 6-digit Indian PIN code
    if (/^\d{6}$/.test(trimmed)) {
      let active = true;
      setLiveLoading(true);
      const timer = setTimeout(() => {
        lookupPincode(trimmed)
          .then((offices) => {
            if (!active) return;
            const first = offices[0];
            setLiveAnswer({
              key: `pin-${trimmed}`,
              toolId: 'pincode',
              query: trimmed,
              badge: `PIN · ${offices.length} office${offices.length > 1 ? 's' : ''}`,
              title: `${first.Name} (${trimmed})`,
              subtitle: `${first.District}, ${first.State} · ${first.DeliveryStatus}`,
              icon: MapPin,
              accent: 'bg-orange-50 text-orange-600',
            });
          })
          .catch(() => {
            if (!active) return;
            setLiveAnswer({
              key: `pin-err-${trimmed}`,
              toolId: 'pincode',
              query: trimmed,
              badge: 'PIN Lookup',
              title: `Search PIN ${trimmed}`,
              subtitle: 'Open PIN Code Locator to inspect details',
              icon: MapPin,
              accent: 'bg-orange-50 text-orange-600',
            });
          })
          .finally(() => {
            if (active) setLiveLoading(false);
          });
      }, 220);

      return () => {
        active = false;
        clearTimeout(timer);
      };
    }

    // 3. 11-character IFSC code
    if (/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/.test(trimmed)) {
      let active = true;
      setLiveLoading(true);
      const code = trimmed.toUpperCase();
      const timer = setTimeout(() => {
        lookupIfsc(code)
          .then((bank) => {
            if (!active) return;
            const rails = [
              bank.UPI ? 'UPI' : null,
              bank.IMPS ? 'IMPS' : null,
              bank.NEFT ? 'NEFT' : null,
              bank.RTGS ? 'RTGS' : null,
            ]
              .filter(Boolean)
              .join(' · ');
            setLiveAnswer({
              key: `ifsc-${code}`,
              toolId: 'ifsc',
              query: code,
              badge: 'Verified IFSC',
              title: `${bank.BANK} — ${bank.BRANCH}`,
              subtitle: `${bank.CITY}, ${bank.STATE}${rails ? ` · ${rails}` : ''}`,
              icon: Landmark,
              accent: 'bg-teal-50 text-teal-700',
            });
          })
          .catch(() => {
            if (!active) return;
            setLiveAnswer({
              key: `ifsc-err-${code}`,
              toolId: 'ifsc',
              query: code,
              badge: 'IFSC Lookup',
              title: `Verify IFSC ${code}`,
              subtitle: 'Open Bank & IFSC Verifier',
              icon: Landmark,
              accent: 'bg-teal-50 text-teal-700',
            });
          })
          .finally(() => {
            if (active) setLiveLoading(false);
          });
      }, 220);

      return () => {
        active = false;
        clearTimeout(timer);
      };
    }

    setLiveAnswer(null);
    setLiveLoading(false);
  }, [trimmed, inrRates]);

  // Build ranked suggestions list
  const suggestions = useMemo<SmartSuggestion[]>(() => {
    const items: SmartSuggestion[] = [];
    if (liveAnswer) {
      items.push(liveAnswer);
    }

    if (!trimmed) return items;

    // Synchronous pattern routing so immediate Enter / Go never misroutes while liveAnswer loads
    if (!liveAnswer) {
      if (/^\d{6}$/.test(trimmed)) {
        items.push({
          key: `sync-pin-${trimmed}`,
          toolId: 'pincode',
          query: trimmed,
          badge: 'PIN Lookup',
          title: `Look up PIN ${trimmed}`,
          subtitle: 'Open PIN Code & Post Office',
          icon: MapPin,
          accent: 'bg-orange-50 text-orange-600',
        });
      } else if (/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/.test(trimmed)) {
        const code = trimmed.toUpperCase();
        items.push({
          key: `sync-ifsc-${code}`,
          toolId: 'ifsc',
          query: code,
          badge: 'IFSC Lookup',
          title: `Verify IFSC ${code}`,
          subtitle: 'Open Bank & IFSC Verifier',
          icon: Landmark,
          accent: 'bg-teal-50 text-teal-700',
        });
      } else if (/^(\d+(?:\.\d+)?)\s*(USD|EUR|GBP|SGD|JPY|AED|AUD|CAD)$/i.test(trimmed)) {
        items.push({
          key: `sync-fx-${trimmed}`,
          toolId: 'currency',
          badge: 'INR Converter',
          title: `Convert ${trimmed.toUpperCase()} to INR`,
          subtitle: 'Open INR Currency Converter',
          icon: IndianRupee,
          accent: 'bg-indigo-50 text-indigo-700',
        });
      }
    }

    const lower = trimmed.toLowerCase();

    // City matches for Weather & AQI
    const matchedCities = MAJOR_INDIAN_CITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(lower) || c.state.toLowerCase().includes(lower)
    ).slice(0, 2);

    for (const city of matchedCities) {
      items.push({
        key: `city-${city.name}`,
        toolId: 'weather',
        query: city.name,
        badge: 'City Weather & AQI',
        title: `${city.name}, ${city.state}`,
        subtitle: 'View live temperature, PM2.5, PM10 & US AQI',
        icon: CloudSun,
        accent: 'bg-sky-50 text-sky-700',
      });
    }

    // Tool keyword matches
    const matchedTools = TOOLS.filter(
      (t) =>
        t.title.toLowerCase().includes(lower) ||
        t.subtitle.toLowerCase().includes(lower) ||
        t.keywords.some((k) => k.includes(lower) || lower.includes(k))
    );

    for (const tool of matchedTools) {
      items.push({
        key: `tool-${tool.id}`,
        toolId: tool.id,
        query: undefined,
        badge: tool.category,
        title: tool.title,
        subtitle: tool.subtitle,
        icon: tool.icon,
        accent: tool.accent,
      });
    }

    // Contextual query pass-through suggestions when text doesn't match a specific tool
    if (items.length === 0 && trimmed.length >= 2) {
      items.push(
        {
          key: `search-mf-${trimmed}`,
          toolId: 'mutualfunds',
          query: trimmed,
          badge: 'Mutual Funds',
          title: `Search Mutual Funds for "${trimmed}"`,
          subtitle: 'Check AMFI scheme NAV and 30-session trend',
          icon: TrendingUp,
          accent: 'bg-emerald-50 text-emerald-700',
        },
        {
          key: `search-gst-${trimmed}`,
          toolId: 'gst',
          query: trimmed,
          badge: 'GST HSN',
          title: `Search GST HSN codes for "${trimmed}"`,
          subtitle: 'Look up goods classification codes',
          icon: Receipt,
          accent: 'bg-amber-50 text-amber-700',
        },
        {
          key: `search-city-${trimmed}`,
          toolId: 'weather',
          query: trimmed,
          badge: 'Weather & AQI',
          title: `Check Weather & AQI in "${trimmed}"`,
          subtitle: 'Search any Indian town or city',
          icon: CloudSun,
          accent: 'bg-sky-50 text-sky-700',
        }
      );
    }

    return items.slice(0, 6);
  }, [trimmed, liveAnswer]);

  useEffect(() => {
    setActiveIndex(0);
  }, [suggestions.length, trimmed]);

  const handleSelectSuggestion = (item: SmartSuggestion) => {
    setFocused(false);
    onSelectTool(item.toolId, item.query);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!suggestions.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocused(true);
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocused(true);
      setActiveIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === 'Escape') {
      setFocused(false);
    }
  };

  const handleQuickJump = (e: React.FormEvent) => {
    e.preventDefault();
    if (suggestions[activeIndex]) {
      handleSelectSuggestion(suggestions[activeIndex]);
      return;
    }
    if (!trimmed) return;
    onSelectTool('weather', trimmed);
  };

  const showDropdown = focused && (trimmed.length > 0 || liveLoading);
  const filteredTools = TOOLS.filter(
    (t) => selectedCategory === 'All' || t.category === selectedCategory
  );

  return (
    <div className="space-y-10">
      {/* Hero + Smart Command Search */}
      <section className="tactile-card relative overflow-hidden rounded-3xl p-6 sm:p-10">
        <div className="bp-hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
            <span>Built for Everyday India · Zero API Keys</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">
            One calm workspace for everyday Indian utilities.
          </h1>
          <p className="text-base leading-relaxed text-zinc-500">
            Type a PIN code, IFSC, currency amount (like <span className="font-mono text-zinc-700">100 USD</span>), city, or service — get instant answers or jump straight to the right tool.
          </p>
        </div>

        <div ref={searchContainerRef} className="relative mt-7">
          <form onSubmit={handleQuickJump} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={quickInput}
                onFocus={() => setFocused(true)}
                onChange={(e) => {
                  setQuickInput(e.target.value);
                  setFocused(true);
                }}
                onKeyDown={handleKeyDown}
                placeholder="PIN, IFSC, 100 USD, city, HSN, or fund..."
                className="w-full rounded-2xl border border-[#E8E4DC] bg-[#FAF9F6] py-3.5 pr-12 pl-12 text-sm font-medium text-zinc-900 placeholder:text-zinc-400 focus:border-orange-400 focus:bg-white focus:outline-none sm:text-base"
                aria-label="Smart utility search"
              />
              {quickInput && (
                <button
                  type="button"
                  onClick={() => {
                    setQuickInput('');
                    setLiveAnswer(null);
                  }}
                  className="tactile-btn absolute top-1/2 right-3.5 -translate-y-1/2 cursor-pointer rounded-full p-1 text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-700"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="tactile-btn inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-zinc-900 px-7 py-3.5 text-sm font-semibold text-white hover:bg-zinc-800"
            >
              <span>Go</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Smart Live Dropdown */}
          {showDropdown && (
            <div className="bp-dropdown-enter bp-glass absolute right-0 left-0 z-30 mt-2 overflow-hidden rounded-2xl border border-[#E8E4DC] shadow-xl">
              {liveLoading && (
                <div className="flex items-center gap-2.5 border-b border-[#F0ECE4] px-4 py-3 text-xs font-medium text-zinc-500">
                  <Loader2 className="h-4 w-4 animate-spin text-orange-600" />
                  <span>Fetching live preview...</span>
                </div>
              )}

              {suggestions.length > 0 && (
                <ul className="divide-y divide-[#F4F1EA]">
                  {suggestions.map((item, idx) => {
                    const Icon = item.icon;
                    const isSelected = idx === activeIndex;
                    return (
                      <li key={item.key}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => handleSelectSuggestion(item)}
                          className={`flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors ${
                            isSelected ? 'bg-orange-50/70' : 'hover:bg-[#FAF9F6]'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3.5">
                            <div className={`shrink-0 rounded-xl p-2.5 ${item.accent}`}>
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="truncate text-sm font-bold text-zinc-900">
                                  {item.title}
                                </span>
                                <span className="shrink-0 rounded-full border border-[#E8E4DC] bg-[#FAF9F6] px-2 py-0.5 text-[10px] font-semibold text-zinc-500">
                                  {item.badge}
                                </span>
                              </div>
                              <p className="truncate text-xs text-zinc-500">{item.subtitle}</p>
                            </div>
                          </div>
                          <ArrowRight
                            className={`h-4 w-4 shrink-0 transition-transform ${
                              isSelected ? 'translate-x-0.5 text-orange-600' : 'text-zinc-300'
                            }`}
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}

          {/* Quick-Try Examples */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-400">
              <Sparkles className="h-3 w-3" />
              Try:
            </span>
            {QUICK_EXAMPLES.map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => {
                  setQuickInput(ex.label);
                  setFocused(true);
                }}
                className="tactile-btn inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E8E4DC] bg-[#FAF9F6] px-3 py-1 text-xs font-medium text-zinc-700 hover:border-orange-300 hover:bg-orange-50/70"
              >
                <span className="font-mono font-semibold text-zinc-900">{ex.label}</span>
                <span className="rounded-full bg-[#EFECE4] px-1.5 py-0.5 text-[10px] font-semibold text-zinc-600">
                  {ex.hint}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Live Pulse Strip */}
        <div className="relative mt-6 flex flex-wrap gap-3 border-t border-[#F0ECE4] pt-5">
          <button
            type="button"
            onClick={() => onSelectTool('currency')}
            className="tactile-btn group inline-flex cursor-pointer items-center gap-2.5 rounded-2xl border border-[#E8E4DC] bg-[#FAF9F6] px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:border-orange-300"
          >
            <span className="bp-pulse-dot h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <span>1 USD = {usdInr ? `₹ ${usdInr.toFixed(2)}` : 'Loading...'}</span>
            <ArrowRight className="h-3.5 w-3.5 text-zinc-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-orange-600" />
          </button>

          <button
            type="button"
            onClick={() => onSelectTool('weather')}
            className="tactile-btn group inline-flex cursor-pointer items-center gap-2.5 rounded-2xl border border-[#E8E4DC] bg-[#FAF9F6] px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:border-orange-300"
          >
            <CloudSun className="h-4 w-4 text-orange-600" />
            <span>
              New Delhi:{' '}
              {delhiTemp
                ? `${Math.round(delhiTemp.temp)}°C · AQI ${Math.round(delhiTemp.aqi)}`
                : 'Loading...'}
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-zinc-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-orange-600" />
          </button>
        </div>

        {/* Recent Activity Resume Strip */}
        {recentToolIds.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-400">
              <Clock className="h-3.5 w-3.5" />
              Recent:
            </span>
            {recentToolIds.map((rid) => {
              const meta = TOOLS.find((t) => t.id === rid);
              if (!meta) return null;
              return (
                <button
                  key={rid}
                  type="button"
                  onClick={() => onSelectTool(rid)}
                  className="tactile-btn inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E8E4DC] bg-white px-3 py-1 text-xs font-semibold text-zinc-700 hover:border-orange-300"
                >
                  <span>{meta.title}</span>
                  <ArrowRight className="h-3 w-3 text-zinc-400" />
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Well-Directed Everyday Scenarios */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold tracking-wider text-zinc-400 uppercase">
          Common Everyday Tasks
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {GUIDED_SCENARIOS.map((sc, idx) => {
            const Icon = sc.icon;
            return (
              <button
                key={sc.toolId}
                type="button"
                onClick={() => onSelectTool(sc.toolId, sc.query)}
                style={{ '--stagger': idx } as React.CSSProperties}
                className="bp-card-stagger tactile-card tactile-card-interactive group flex h-full cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-left"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className={`shrink-0 rounded-xl p-2 ${sc.accent}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-medium text-zinc-400">{sc.prompt}</div>
                    <div className="mt-0.5 truncate text-sm font-bold text-zinc-900 group-hover:text-orange-700">
                      {sc.action}
                    </div>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-zinc-300 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-orange-600" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Spacious Guided Tool Grid with Category Filters */}
      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-bold tracking-wide text-zinc-500 uppercase">
              Choose a Utility
            </h2>
          </div>

          <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              const count =
                cat === 'All'
                  ? TOOLS.length
                  : TOOLS.filter((t) => t.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`tactile-btn shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                    active
                      ? 'bg-zinc-900 text-white shadow-2xs'
                      : 'border border-[#E8E4DC] bg-white text-zinc-600 hover:bg-[#EFECE4]'
                  }`}
                >
                  {cat} <span className="opacity-70">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        <div key={selectedCategory} className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredTools.map((tool, idx) => {
            const Icon = tool.icon;
            const isFullSpanAnchor =
              filteredTools.length % 3 === 1 && idx === filteredTools.length - 1;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onSelectTool(tool.id)}
                style={{ '--stagger': idx } as React.CSSProperties}
                className={`bp-card-stagger tactile-card tactile-card-interactive group flex cursor-pointer flex-col justify-between rounded-3xl p-6 text-left ${
                  isFullSpanAnchor
                    ? 'sm:col-span-2 xl:col-span-3 xl:flex-row xl:items-center xl:gap-6'
                    : ''
                }`}
              >
                <div className={isFullSpanAnchor ? 'xl:flex xl:items-center xl:gap-5' : ''}>
                  <div
                    className={`mb-4 flex items-center justify-between ${
                      isFullSpanAnchor ? 'xl:mb-0' : ''
                    }`}
                  >
                    <div
                      className={`rounded-2xl p-3 transition-transform duration-300 group-hover:scale-110 ${tool.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span
                      className={`text-[11px] font-semibold tracking-wide text-zinc-400 uppercase ${
                        isFullSpanAnchor ? 'xl:hidden' : ''
                      }`}
                    >
                      {tool.category}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-lg font-bold text-zinc-900 group-hover:text-orange-700">
                        {tool.title}
                      </h3>
                      {isFullSpanAnchor && (
                        <span className="hidden rounded-full border border-[#E8E4DC] bg-[#FAF9F6] px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-zinc-500 uppercase xl:inline-block">
                          {tool.category}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-zinc-500">
                      {tool.subtitle}
                    </p>
                  </div>
                </div>

                <div
                  className={`mt-5 inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-zinc-700 group-hover:text-orange-600 ${
                    isFullSpanAnchor ? 'xl:mt-0' : ''
                  }`}
                >
                  <span>Open utility</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
