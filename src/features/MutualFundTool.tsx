import React, { useEffect, useState } from 'react';
import { TrendingUp, Search, Building, Layers } from 'lucide-react';
import {
  getMutualFundDetail,
  type MutualFundDetail,
  type MutualFundSearchResult,
  searchMutualFunds,
} from '../services/indiaApis';
import { CopyButton, ErrorBanner, LoadingGrid, PageHeader, SamplePills } from '../components/ui';

function NavChart({ points }: { points: Array<{ date: string; nav: string }> }) {
  const recent = points.slice(0, 30).reverse();
  if (recent.length < 2) return null;

  const values = recent.map((p) => parseFloat(p.nav));
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const width = 560;
  const height = 160;
  const pad = 12;

  const coords = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * (width - pad * 2);
    const y = height - pad - ((v - min) / span) * (height - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const linePath = `M ${coords.join(' L ')}`;
  const areaPath = `${linePath} L ${(width - pad).toFixed(1)},${height - pad} L ${pad},${height - pad} Z`;

  return (
    <div className="mt-6 rounded-2xl border border-[#F0ECE4] bg-[#FAF9F6] p-4">
      <div className="mb-2 flex items-center justify-between text-xs font-medium text-zinc-500">
        <span>30-Session NAV Trend</span>
        <span className="font-mono">
          Range: ₹{min.toFixed(2)} – ₹{max.toFixed(2)}
        </span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-36 w-full overflow-visible">
        <defs>
          <linearGradient id="navFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0F766E" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0F766E" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#navFill)" />
        <path d={linePath} fill="none" stroke="#0F766E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="mt-1 flex justify-between font-mono text-[11px] text-zinc-400">
        <span>{recent[0].date}</span>
        <span>{recent[recent.length - 1].date}</span>
      </div>
    </div>
  );
}

export function MutualFundTool({ initialQuery }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery || 'Parag Parikh');
  const [results, setResults] = useState<MutualFundSearchResult[]>([]);
  const [selected, setSelected] = useState<MutualFundDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runSearch = async (val?: string) => {
    const q = (val ?? query).trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    setSelected(null);
    try {
      const list = await searchMutualFunds(q);
      setResults(list.slice(0, 12));
      if (list.length === 0) {
        setError(`No mutual fund schemes found matching "${q}".`);
      }
    } catch {
      setError('Failed to search Indian Mutual Funds.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      runSearch(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  const openScheme = async (schemeCode: number) => {
    setDetailLoading(true);
    setError(null);
    try {
      const detail = await getMutualFundDetail(schemeCode);
      setSelected(detail);
    } catch {
      setError('Unable to load NAV history for this scheme.');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch();
  };

  const latestNav = selected?.data?.[0];
  const prevNav = selected?.data?.[1];
  const navDiff =
    latestNav && prevNav ? parseFloat(latestNav.nav) - parseFloat(prevNav.nav) : null;

  return (
    <div className="space-y-8">
      <PageHeader
        category="Money & Compliance"
        title="Mutual Fund NAV & Trend Tracker"
        description="Search AMFI-registered Indian mutual funds, check today's Net Asset Value (NAV), and inspect recent performance."
        apiName="MFAPI.in"
      />

      <div className="tactile-card rounded-3xl p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <TrendingUp className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search scheme or AMC (e.g. Parag Parikh, Nifty 50, SBI Small Cap)"
              className="w-full rounded-2xl border border-[#E8E4DC] bg-[#FAF9F6] py-3.5 pr-4 pl-12 text-base font-medium text-zinc-900 placeholder:text-zinc-400 focus:border-teal-500 focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="tactile-btn inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-teal-700 px-7 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            <span>{loading ? 'Searching...' : 'Find Funds'}</span>
          </button>
        </form>

        <div className="mt-4">
          <SamplePills
            items={[
              { label: 'Parag Parikh Flexi Cap', value: 'Parag Parikh' },
              { label: 'UTI Nifty 50', value: 'UTI Nifty 50' },
              { label: 'HDFC Mid-Cap', value: 'HDFC Mid-Cap' },
              { label: 'SBI Small Cap', value: 'SBI Small Cap' },
            ]}
            onSelect={(v) => {
              setQuery(v);
              runSearch(v);
            }}
          />
        </div>
      </div>

      {error && <ErrorBanner message={error} />}
      {(loading || detailLoading) && <LoadingGrid count={3} />}

      {!detailLoading && selected && (
        <div className="tactile-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-teal-50 px-2.5 py-1 font-mono text-xs font-semibold text-teal-800">
                  Scheme #{selected.meta.scheme_code}
                </span>
                <span className="rounded-lg border border-[#E8E4DC] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-zinc-600">
                  {selected.meta.scheme_type}
                </span>
              </div>
              <h2 className="text-xl font-bold text-zinc-900 sm:text-2xl">
                {selected.meta.scheme_name}
              </h2>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium text-zinc-500">
                <span className="inline-flex items-center gap-1.5">
                  <Building className="h-3.5 w-3.5" />
                  {selected.meta.fund_house}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5" />
                  {selected.meta.scheme_category}
                </span>
              </div>
            </div>

            {latestNav && (
              <div className="rounded-2xl border border-[#E8E4DC] bg-[#FAF9F6] px-5 py-3 text-right">
                <div className="text-xs font-medium text-zinc-400">
                  Latest NAV ({latestNav.date})
                </div>
                <div className="mt-0.5 font-mono text-2xl font-bold text-zinc-900">
                  ₹ {parseFloat(latestNav.nav).toFixed(4)}
                </div>
                {navDiff !== null && (
                  <div
                    className={`font-mono text-xs font-semibold ${
                      navDiff >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {navDiff >= 0 ? '+' : ''}
                    {navDiff.toFixed(4)} vs prev
                  </div>
                )}
              </div>
            )}
          </div>

          <NavChart points={selected.data} />

          <div className="mt-4 flex justify-end">
            <CopyButton
              value={`${selected.meta.scheme_name} | NAV: ₹${latestNav?.nav || '-'} (${latestNav?.date || '-'})`}
              label="Copy NAV Summary"
            />
          </div>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold tracking-wide text-zinc-500 uppercase">
            Select a scheme to inspect NAV & trend
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {results.map((item) => {
              const isSelected = selected?.meta.scheme_code === item.schemeCode;
              return (
                <button
                  key={item.schemeCode}
                  type="button"
                  onClick={() => openScheme(item.schemeCode)}
                  className={`tactile-card tactile-card-interactive cursor-pointer rounded-2xl p-4 text-left ${
                    isSelected ? 'ring-2 ring-teal-600/70' : ''
                  }`}
                >
                  <div className="mb-1 font-mono text-xs font-semibold text-teal-700">
                    Code: {item.schemeCode}
                  </div>
                  <div className="text-sm font-semibold text-zinc-900">{item.schemeName}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
