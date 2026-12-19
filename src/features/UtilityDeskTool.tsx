import React, { useEffect, useState } from 'react';
import { BookOpen, Globe, Search, Volume2, RefreshCw } from 'lucide-react';
import {
  type DictionaryEntry,
  getNetworkIpInfo,
  lookupDictionaryWord,
  type NetworkIpInfo,
} from '../services/indiaApis';
import { CopyButton, ErrorBanner, LoadingGrid, PageHeader, SamplePills } from '../components/ui';

export function UtilityDeskTool() {
  const [tab, setTab] = useState<'dictionary' | 'network'>('dictionary');

  // Dictionary state
  const [word, setWord] = useState('resilient');
  const [entries, setEntries] = useState<DictionaryEntry[]>([]);
  const [dictLoading, setDictLoading] = useState(false);
  const [dictError, setDictError] = useState<string | null>(null);

  // Network IP state
  const [ipInfo, setIpInfo] = useState<NetworkIpInfo | null>(null);
  const [ipLoading, setIpLoading] = useState(false);
  const [ipError, setIpError] = useState<string | null>(null);

  const searchWord = async (val?: string) => {
    const w = (val ?? word).trim();
    if (!w) return;
    setDictLoading(true);
    setDictError(null);
    try {
      const res = await lookupDictionaryWord(w);
      setEntries(res);
    } catch {
      setEntries([]);
      setDictError(`No dictionary entry found for "${w}".`);
    } finally {
      setDictLoading(false);
    }
  };

  const loadIp = async () => {
    setIpLoading(true);
    setIpError(null);
    try {
      const res = await getNetworkIpInfo();
      setIpInfo(res);
    } catch {
      setIpError('Could not fetch public IP and ISP details.');
    } finally {
      setIpLoading(false);
    }
  };

  useEffect(() => {
    searchWord('resilient');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (tab === 'network' && !ipInfo) {
      loadIp();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const handleWordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    searchWord();
  };

  const firstEntry = entries[0];
  const audioUrl = firstEntry?.phonetics.find((p) => p.audio)?.audio;

  const playAudio = () => {
    if (audioUrl) {
      new Audio(audioUrl).play().catch(() => {});
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        category="Daily Essentials"
        title="Word & Network Desk"
        description="Look up English definitions with audio pronunciation, or inspect your current public IP, ISP, and network location."
        apiName="Free Dictionary · IPWho.is"
      />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('dictionary')}
          className={`tactile-btn inline-flex cursor-pointer items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold ${
            tab === 'dictionary'
              ? 'bg-zinc-900 text-white shadow-xs'
              : 'border border-[#E8E4DC] bg-white text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>English Dictionary</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('network')}
          className={`tactile-btn inline-flex cursor-pointer items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold ${
            tab === 'network'
              ? 'bg-zinc-900 text-white shadow-xs'
              : 'border border-[#E8E4DC] bg-white text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          <Globe className="h-4 w-4" />
          <span>My IP & ISP Check</span>
        </button>
      </div>

      {tab === 'dictionary' && (
        <div className="space-y-6">
          <div className="tactile-card rounded-3xl p-6 sm:p-8">
            <form onSubmit={handleWordSubmit} className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <BookOpen className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={word}
                  onChange={(e) => setWord(e.target.value)}
                  placeholder="Enter any English word (e.g. resilient, frugal, serene)"
                  className="w-full rounded-2xl border border-[#E8E4DC] bg-[#FAF9F6] py-3.5 pr-4 pl-12 text-base font-medium text-zinc-900 placeholder:text-zinc-400 focus:border-orange-400 focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={dictLoading}
                className="tactile-btn inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-orange-600 px-7 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-orange-700 disabled:opacity-60"
              >
                <Search className="h-4 w-4" />
                <span>{dictLoading ? 'Looking up...' : 'Define'}</span>
              </button>
            </form>

            <div className="mt-4">
              <SamplePills
                items={[
                  { label: 'resilient', value: 'resilient' },
                  { label: 'pragmatic', value: 'pragmatic' },
                  { label: 'serendipity', value: 'serendipity' },
                  { label: 'ephemeral', value: 'ephemeral' },
                ]}
                onSelect={(v) => {
                  setWord(v);
                  searchWord(v);
                }}
              />
            </div>
          </div>

          {dictError && <ErrorBanner message={dictError} />}
          {dictLoading && <LoadingGrid count={2} />}

          {!dictLoading && firstEntry && (
            <div className="tactile-card rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F0ECE4] pb-5">
                <div>
                  <h2 className="text-3xl font-extrabold tracking-tight text-zinc-900">
                    {firstEntry.word}
                  </h2>
                  {firstEntry.phonetic && (
                    <p className="mt-1 font-mono text-sm text-zinc-500">{firstEntry.phonetic}</p>
                  )}
                </div>
                {audioUrl && (
                  <button
                    type="button"
                    onClick={playAudio}
                    className="tactile-btn inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E8E4DC] bg-[#FAF9F6] px-4 py-2 text-xs font-semibold text-zinc-700 hover:border-orange-300"
                  >
                    <Volume2 className="h-4 w-4 text-orange-600" />
                    <span>Pronounce</span>
                  </button>
                )}
              </div>

              <div className="space-y-5">
                {firstEntry.meanings.slice(0, 3).map((m, idx) => (
                  <div key={idx} className="space-y-2.5">
                    <span className="inline-block rounded-full bg-orange-50 px-3 py-0.5 text-xs font-bold text-orange-700 italic">
                      {m.partOfSpeech}
                    </span>
                    <ul className="space-y-2.5 pl-1">
                      {m.definitions.slice(0, 3).map((def, dIdx) => (
                        <li key={dIdx} className="text-sm leading-relaxed text-zinc-800">
                          <span className="mr-2 font-mono text-xs font-bold text-zinc-400">
                            {dIdx + 1}.
                          </span>
                          {def.definition}
                          {def.example && (
                            <p className="mt-1 pl-5 text-xs text-zinc-500 italic">
                              “{def.example}”
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'network' && (
        <div className="space-y-6">
          {ipError && <ErrorBanner message={ipError} />}
          {ipLoading && <LoadingGrid count={2} />}

          {!ipLoading && ipInfo && (
            <div className="tactile-card rounded-3xl p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F0ECE4] pb-6">
                <div>
                  <span className="text-xs font-semibold tracking-wide text-zinc-400 uppercase">
                    Public IP Address ({ipInfo.type})
                  </span>
                  <h2 className="mt-1 font-mono text-3xl font-extrabold text-zinc-900">
                    {ipInfo.ip}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <CopyButton value={ipInfo.ip} label="Copy IP" />
                  <button
                    type="button"
                    onClick={loadIp}
                    className="tactile-btn inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E8E4DC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Refresh</span>
                  </button>
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-2xl border border-[#F0ECE4] bg-[#FAF9F6] p-4">
                  <div className="text-xs text-zinc-400">Location</div>
                  <div className="mt-1 text-sm font-bold text-zinc-900">
                    {ipInfo.city}, {ipInfo.region}
                  </div>
                  <div className="text-xs text-zinc-500">{ipInfo.country}</div>
                </div>

                <div className="rounded-2xl border border-[#F0ECE4] bg-[#FAF9F6] p-4">
                  <div className="text-xs text-zinc-400">ISP / Network</div>
                  <div className="mt-1 text-sm font-bold text-zinc-900">
                    {ipInfo.connection?.isp || 'Unknown ISP'}
                  </div>
                  {ipInfo.connection?.asn && (
                    <div className="font-mono text-xs text-zinc-500">
                      AS{ipInfo.connection.asn}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-[#F0ECE4] bg-[#FAF9F6] p-4">
                  <div className="text-xs text-zinc-400">Timezone</div>
                  <div className="mt-1 text-sm font-bold text-zinc-900">
                    {ipInfo.timezone?.id || 'N/A'}
                  </div>
                  <div className="font-mono text-xs text-zinc-500">
                    UTC {ipInfo.timezone?.utc || ''}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
