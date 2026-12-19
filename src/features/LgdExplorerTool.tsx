import React, { useEffect, useState } from 'react';
import { Map, Search, Layers } from 'lucide-react';
import {
  getLgdStates,
  type LgdSearchResults,
  type LgdState,
  searchLgd,
} from '../services/indiaApis';
import { CopyButton, ErrorBanner, LoadingGrid, PageHeader, SamplePills } from '../components/ui';

export function LgdExplorerTool() {
  const [query, setQuery] = useState('Pune');
  const [states, setStates] = useState<LgdState[]>([]);
  const [searchResults, setSearchResults] = useState<LgdSearchResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [statesLoading, setStatesLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getLgdStates()
      .then((list) => setStates(list))
      .catch(() => {})
      .finally(() => setStatesLoading(false));
  }, []);

  const runSearch = async (val?: string) => {
    const q = (val ?? query).trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    try {
      const res = await searchLgd(q);
      setSearchResults(res);
    } catch {
      setError('Could not search India LGD directory right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSearch('Pune');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch();
  };

  const combinedResults = searchResults
    ? [
        ...searchResults.states,
        ...searchResults.districts,
        ...searchResults.subdistricts,
        ...searchResults.blocks,
      ]
    : [];

  return (
    <div className="space-y-8">
      <PageHeader
        category="Mobility & Bharat"
        title="India LGD States, Districts & Blocks"
        description="Search official Local Government Directory (LGD) codes for Indian states, districts, sub-districts, and development blocks."
        apiName="India LGD Index"
      />

      <div className="tactile-card rounded-3xl p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Map className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any district, tehsil/taluka, or block (e.g. Pune, Ernakulam, Varanasi)"
              className="w-full rounded-2xl border border-[#E8E4DC] bg-[#FAF9F6] py-3.5 pr-4 pl-12 text-base font-medium text-zinc-900 placeholder:text-zinc-400 focus:border-orange-400 focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="tactile-btn inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-orange-600 px-7 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-orange-700 disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            <span>{loading ? 'Searching...' : 'Search LGD'}</span>
          </button>
        </form>

        <div className="mt-4">
          <SamplePills
            items={[
              { label: 'Pune', value: 'Pune' },
              { label: 'Ernakulam', value: 'Ernakulam' },
              { label: 'Varanasi', value: 'Varanasi' },
              { label: 'Jaipur', value: 'Jaipur' },
            ]}
            onSelect={(v) => {
              setQuery(v);
              runSearch(v);
            }}
          />
        </div>
      </div>

      {error && <ErrorBanner message={error} />}
      {loading && <LoadingGrid count={3} />}

      {!loading && combinedResults.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold tracking-wide text-zinc-500 uppercase">
            Matching Administrative Units ({combinedResults.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {combinedResults.slice(0, 18).map((item, idx) => (
              <div
                key={`${item.level}-${item.code}-${idx}`}
                className="tactile-card tactile-card-interactive flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-orange-50 px-2.5 py-1 font-mono text-xs font-bold text-orange-800">
                      LGD #{item.code}
                    </span>
                    <span className="rounded-full border border-[#E8E4DC] bg-[#FAF9F6] px-2.5 py-0.5 text-[11px] font-semibold text-zinc-500 capitalize">
                      {item.level}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-zinc-900">{item.name}</h3>
                  {item.state_code && (
                    <p className="mt-1 text-xs text-zinc-500">
                      State Code: <span className="font-mono font-semibold">{item.state_code}</span>
                      {item.district_code && (
                        <>
                          {' '}
                          · District Code:{' '}
                          <span className="font-mono font-semibold">{item.district_code}</span>
                        </>
                      )}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex justify-end border-t border-[#F0ECE4] pt-3">
                  <CopyButton value={`${item.name} (LGD: ${item.code})`} label="Copy Code" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!statesLoading && states.length > 0 && (
        <div className="tactile-card rounded-3xl p-6 sm:p-8">
          <div className="mb-4 flex items-center gap-2">
            <Layers className="h-4 w-4 text-orange-600" />
            <h2 className="text-sm font-bold tracking-wide text-zinc-500 uppercase">
              All States & Union Territories ({states.length})
            </h2>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {states.map((st) => (
              <button
                key={st.code}
                type="button"
                onClick={() => {
                  setQuery(st.name);
                  runSearch(st.name);
                }}
                className="tactile-btn flex cursor-pointer items-center justify-between rounded-xl border border-[#E8E4DC] bg-[#FAF9F6] px-3.5 py-2.5 text-left hover:border-orange-300"
              >
                <span className="truncate text-xs font-semibold text-zinc-800">{st.name}</span>
                <span className="ml-2 shrink-0 font-mono text-[11px] font-bold text-zinc-400">
                  #{st.code}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
