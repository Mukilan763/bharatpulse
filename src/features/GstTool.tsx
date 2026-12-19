import React, { useEffect, useState } from 'react';
import { Receipt, Search } from 'lucide-react';
import { type GstCodeItem, lookupSacCode, searchGstHsn } from '../services/indiaApis';
import { CopyButton, ErrorBanner, LoadingGrid, PageHeader, SamplePills } from '../components/ui';

export function GstTool({ initialQuery }: { initialQuery?: string }) {
  const [tab, setTab] = useState<'hsn' | 'sac'>('hsn');
  const [query, setQuery] = useState(initialQuery || 'cotton');
  const [items, setItems] = useState<GstCodeItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runSearch = async (val?: string, forceTab?: 'hsn' | 'sac') => {
    const q = (val ?? query).trim();
    const activeTab = forceTab ?? tab;
    if (!q) return;
    setLoading(true);
    setError(null);
    try {
      if (activeTab === 'hsn') {
        const res = await searchGstHsn(q);
        setItems(res);
        if (res.length === 0) {
          setError(`No HSN codes found for "${q}". Try broader keywords like "cotton", "rice", "steel", or a 4-digit HSN code.`);
        }
      } else {
        const sac = await lookupSacCode(q);
        setItems(sac ? [sac] : []);
        if (!sac) setError(`No SAC service code found for "${q}".`);
      }
    } catch {
      setItems([]);
      setError('Could not find matching GST classification code.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      const isSac = /^99\d{4}$/.test(initialQuery.trim());
      const nextTab = isSac ? 'sac' : 'hsn';
      setTab(nextTab);
      setQuery(initialQuery);
      runSearch(initialQuery, nextTab);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch();
  };

  return (
    <div className="space-y-8">
      <PageHeader
        category="Money & Compliance"
        title="GST HSN & SAC Code Lookup"
        description="Quickly find official HSN goods codes and SAC service classification codes for GST invoicing and tax filings."
        apiName="India GST HSN & SAC"
      />

      <div className="tactile-card rounded-3xl p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setTab('hsn');
              setQuery('cotton');
              setItems([]);
              setError(null);
            }}
            className={`tactile-btn cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === 'hsn'
                ? 'bg-zinc-900 text-white shadow-xs'
                : 'bg-[#FAF9F6] text-zinc-600 hover:bg-zinc-100'
            }`}
          >
            HSN (Goods) Search
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('sac');
              setQuery('995411');
              setItems([]);
              setError(null);
            }}
            className={`tactile-btn cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === 'sac'
                ? 'bg-zinc-900 text-white shadow-xs'
                : 'bg-[#FAF9F6] text-zinc-600 hover:bg-zinc-100'
            }`}
          >
            SAC (Services) Code Lookup
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Receipt className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                tab === 'hsn'
                  ? 'Search goods or HSN code (e.g. cotton, coffee, 5201)'
                  : 'Enter 6-digit SAC code (e.g. 995411, 998314)'
              }
              className="w-full rounded-2xl border border-[#E8E4DC] bg-[#FAF9F6] py-3.5 pr-4 pl-12 text-base font-medium text-zinc-900 placeholder:text-zinc-400 focus:border-orange-400 focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="tactile-btn inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-orange-600 px-7 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-orange-700 disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            <span>{loading ? 'Looking up...' : 'Lookup Code'}</span>
          </button>
        </form>

        <div className="mt-4">
          {tab === 'hsn' ? (
            <SamplePills
              items={[
                { label: 'cotton', value: 'cotton' },
                { label: 'coffee', value: 'coffee' },
                { label: 'rice', value: 'rice' },
                { label: '5201 (Raw Cotton)', value: '5201' },
              ]}
              onSelect={(v) => {
                setQuery(v);
                runSearch(v, 'hsn');
              }}
            />
          ) : (
            <SamplePills
              items={[
                { label: '995411 (Construction)', value: '995411' },
                { label: '998314 (IT Design)', value: '998314' },
                { label: '998313 (IT Consulting)', value: '998313' },
              ]}
              onSelect={(v) => {
                setQuery(v);
                runSearch(v, 'sac');
              }}
            />
          )}
        </div>
      </div>

      {error && <ErrorBanner message={error} />}
      {loading && <LoadingGrid count={3} />}

      {!loading && items.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {items.slice(0, 20).map((item) => (
            <div
              key={`${item.type}-${item.code}`}
              className="tactile-card tactile-card-interactive flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-orange-50 px-3 py-1 font-mono text-sm font-bold text-orange-800">
                    {item.code}
                  </span>
                  <span className="rounded-full border border-[#E8E4DC] bg-[#FAF9F6] px-2.5 py-0.5 text-[11px] font-semibold text-zinc-500 uppercase">
                    {item.type}
                  </span>
                </div>
                <p className="text-sm leading-relaxed font-medium text-zinc-800">
                  {item.description}
                </p>
              </div>
              <div className="mt-4 flex justify-end border-t border-[#F0ECE4] pt-3">
                <CopyButton value={item.code} label="Copy Code" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
