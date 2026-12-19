import React, { useEffect, useState } from 'react';
import { MapPin, Search, Building2, CheckCircle2, XCircle } from 'lucide-react';
import { lookupPincode, lookupPostOfficeByName, type PostOffice } from '../services/indiaApis';
import { CopyButton, ErrorBanner, LoadingGrid, PageHeader, SamplePills } from '../components/ui';

export function PincodeTool({ initialQuery }: { initialQuery?: string }) {
  const [mode, setMode] = useState<'pin' | 'name'>('pin');
  const [query, setQuery] = useState(initialQuery || '110001');
  const [results, setResults] = useState<PostOffice[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const runSearch = async (val?: string, forceMode?: 'pin' | 'name') => {
    const q = (val ?? query).trim();
    const activeMode = forceMode ?? mode;
    if (!q) return;
    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      const data =
        activeMode === 'pin' ? await lookupPincode(q) : await lookupPostOfficeByName(q);
      setResults(data);
    } catch (err) {
      setResults([]);
      setError(err instanceof Error ? err.message : 'Unable to fetch PIN code details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      const nextMode = /^\d{6}$/.test(initialQuery.trim()) ? 'pin' : 'name';
      setMode(nextMode);
      setQuery(initialQuery);
      runSearch(initialQuery, nextMode);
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
        category="Daily Essentials"
        title="PIN Code & Post Office Locator"
        description="Verify any 6-digit Indian PIN code or search by locality to check delivery status, division, district, and state."
        apiName="India Post (PostalPinCode)"
      />

      <div className="tactile-card rounded-3xl p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('pin');
              setQuery('110001');
            }}
            className={`tactile-btn cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold ${
              mode === 'pin'
                ? 'bg-zinc-900 text-white shadow-xs'
                : 'bg-[#FAF9F6] text-zinc-600 hover:bg-zinc-100'
            }`}
          >
            Search by 6-digit PIN
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('name');
              setQuery('Indiranagar');
            }}
            className={`tactile-btn cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold ${
              mode === 'name'
                ? 'bg-zinc-900 text-white shadow-xs'
                : 'bg-[#FAF9F6] text-zinc-600 hover:bg-zinc-100'
            }`}
          >
            Search by Area / Post Office
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <MapPin className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                mode === 'pin'
                  ? 'Enter 6-digit PIN code (e.g. 560001)'
                  : 'Enter post office or locality (e.g. Bandra)'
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
            <span>{loading ? 'Searching...' : 'Locate'}</span>
          </button>
        </form>

        <div className="mt-4">
          {mode === 'pin' ? (
            <SamplePills
              items={[
                { label: '110001 · New Delhi', value: '110001' },
                { label: '400001 · Mumbai', value: '400001' },
                { label: '560001 · Bengaluru', value: '560001' },
                { label: '600001 · Chennai', value: '600001' },
                { label: '700001 · Kolkata', value: '700001' },
              ]}
              onSelect={(v) => {
                setQuery(v);
                runSearch(v, 'pin');
              }}
            />
          ) : (
            <SamplePills
              items={[
                { label: 'Indiranagar', value: 'Indiranagar' },
                { label: 'Bandra', value: 'Bandra' },
                { label: 'Connaught Place', value: 'Connaught Place' },
                { label: 'T Nagar', value: 'T Nagar' },
              ]}
              onSelect={(v) => {
                setQuery(v);
                runSearch(v, 'name');
              }}
            />
          )}
        </div>
      </div>

      {error && <ErrorBanner message={error} />}
      {loading && <LoadingGrid count={6} />}

      {!loading && results.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-wide text-zinc-500 uppercase">
              Found {results.length} Post Office{results.length > 1 ? 's' : ''}
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((po, i) => {
              const isDelivery = po.DeliveryStatus === 'Delivery';
              return (
                <div
                  key={`${po.Name}-${po.Pincode}-${i}`}
                  className="tactile-card tactile-card-interactive flex flex-col justify-between rounded-2xl p-6"
                >
                  <div>
                    <div className="mb-3 flex items-start justify-between gap-2">
                      <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#FAF9F6] px-2.5 py-1 font-mono text-xs font-semibold text-zinc-700 border border-[#E8E4DC]">
                        {po.Pincode}
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                          isDelivery
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {isDelivery ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" />
                        )}
                        {po.DeliveryStatus}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-zinc-900">{po.Name}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-zinc-500">
                      <Building2 className="h-3.5 w-3.5" />
                      {po.BranchType}
                    </p>

                    <dl className="mt-4 space-y-1.5 border-t border-[#F0ECE4] pt-4 text-xs">
                      <div className="flex justify-between gap-2">
                        <dt className="text-zinc-400">District</dt>
                        <dd className="font-semibold text-zinc-800">{po.District}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-zinc-400">State</dt>
                        <dd className="font-semibold text-zinc-800">{po.State}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-zinc-400">Division</dt>
                        <dd className="font-medium text-zinc-600">{po.Division}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-4 flex justify-end border-t border-[#F0ECE4] pt-3">
                    <CopyButton
                      value={`${po.Name}, ${po.District}, ${po.State} - ${po.Pincode}`}
                      label="Copy Address"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!loading && !searched && (
        <div className="rounded-3xl border border-dashed border-[#DFDAD0] bg-white/50 p-10 text-center text-sm text-zinc-500">
          Enter any 6-digit PIN code above or click a quick sample pill to see post offices immediately.
        </div>
      )}
    </div>
  );
}
