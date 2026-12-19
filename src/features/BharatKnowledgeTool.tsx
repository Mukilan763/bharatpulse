import { useEffect, useState } from 'react';
import { Sprout, Award, Rocket } from 'lucide-react';
import {
  getGiTags,
  getIsroData,
  getMspCurrent,
  type GiTagItem,
  type IsroLauncher,
  type IsroSpacecraft,
  type MspCrop,
} from '../services/indiaApis';
import { ErrorBanner, LoadingGrid, PageHeader } from '../components/ui';

export function BharatKnowledgeTool() {
  const [subTab, setSubTab] = useState<'msp' | 'gi' | 'isro'>('msp');
  const [seasonFilter, setSeasonFilter] = useState<'all' | 'kharif' | 'rabi'>('all');
  const [mspList, setMspList] = useState<MspCrop[]>([]);
  const [giList, setGiList] = useState<GiTagItem[]>([]);
  const [spacecrafts, setSpacecrafts] = useState<IsroSpacecraft[]>([]);
  const [launchers, setLaunchers] = useState<IsroLauncher[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    if (subTab === 'msp') {
      getMspCurrent()
        .then((res) => active && setMspList(res))
        .catch(() => active && setError('Unable to load MSP benchmarks.'))
        .finally(() => active && setLoading(false));
    } else if (subTab === 'gi') {
      getGiTags(30, 0)
        .then((res) => active && setGiList(res))
        .catch(() => active && setError('Unable to load India GI tags.'))
        .finally(() => active && setLoading(false));
    } else {
      getIsroData()
        .then((res) => {
          if (active) {
            setSpacecrafts(res.spacecrafts);
            setLaunchers(res.launchers);
          }
        })
        .catch(() => active && setError('Unable to load ISRO mission archive.'))
        .finally(() => active && setLoading(false));
    }

    return () => {
      active = false;
    };
  }, [subTab]);

  const filteredMsp = mspList.filter(
    (c) => seasonFilter === 'all' || c.season.toLowerCase() === seasonFilter
  );

  return (
    <div className="space-y-8">
      <PageHeader
        category="Mobility & Bharat"
        title="Bharat Civic & Knowledge Explorer"
        description="Explore official Minimum Support Prices (MSP) for Indian crops, Geographical Indication (GI) heritage products, and ISRO missions."
        apiName="MSP Benchmarks · India GI Tags · ISRO"
      />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSubTab('msp')}
          className={`tactile-btn inline-flex cursor-pointer items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold ${
            subTab === 'msp'
              ? 'bg-zinc-900 text-white shadow-xs'
              : 'border border-[#E8E4DC] bg-white text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          <Sprout className="h-4 w-4" />
          <span>Crop MSP Prices</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('gi')}
          className={`tactile-btn inline-flex cursor-pointer items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold ${
            subTab === 'gi'
              ? 'bg-zinc-900 text-white shadow-xs'
              : 'border border-[#E8E4DC] bg-white text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          <Award className="h-4 w-4" />
          <span>India GI Heritage Tags</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('isro')}
          className={`tactile-btn inline-flex cursor-pointer items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold ${
            subTab === 'isro'
              ? 'bg-zinc-900 text-white shadow-xs'
              : 'border border-[#E8E4DC] bg-white text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          <Rocket className="h-4 w-4" />
          <span>ISRO Spacecrafts & Launchers</span>
        </button>
      </div>

      {error && <ErrorBanner message={error} />}
      {loading && <LoadingGrid count={6} />}

      {!loading && subTab === 'msp' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {(['all', 'kharif', 'rabi'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSeasonFilter(s)}
                className={`tactile-btn cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold capitalize ${
                  seasonFilter === s
                    ? 'bg-orange-600 text-white'
                    : 'border border-[#E8E4DC] bg-white text-zinc-600 hover:bg-zinc-50'
                }`}
              >
                {s === 'all' ? 'All Seasons' : `${s} Season`}
              </button>
            ))}
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMsp.map((crop) => (
              <div
                key={crop.crop_slug}
                className="tactile-card tactile-card-interactive rounded-2xl p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 capitalize">
                    {crop.season}
                  </span>
                  <span className="text-xs font-medium text-zinc-400">{crop.category}</span>
                </div>
                <h3 className="mt-3 text-lg font-bold text-zinc-900">{crop.crop_name}</h3>
                <div className="mt-2 font-mono text-2xl font-bold text-zinc-900">
                  ₹ {crop.fixed_price.toLocaleString('en-IN')}
                  <span className="ml-1.5 font-sans text-xs font-medium text-zinc-500">
                    / quintal
                  </span>
                </div>
                {crop.yoy_change_pct !== undefined && (
                  <p className="mt-2 text-xs font-semibold text-emerald-700">
                    +{crop.yoy_change_pct.toFixed(1)}% YoY ({crop.marketing_season})
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && subTab === 'gi' && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {giList.map((gi) => (
            <div
              key={gi.sl_no}
              className="tactile-card tactile-card-interactive rounded-2xl p-6"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="rounded-lg bg-orange-50 px-2.5 py-1 font-mono text-xs font-semibold text-orange-800">
                  App #{gi.app_no}
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  {gi.status}
                </span>
              </div>
              <h3 className="text-base font-bold text-zinc-900">{gi.name}</h3>
              <p className="mt-1.5 text-xs font-medium text-zinc-500">
                Category: {gi.goods}
              </p>
              {(gi.state || gi.states?.length) && (
                <p className="mt-2 text-xs font-semibold text-zinc-700">
                  Origin: {gi.state || gi.states?.join(', ')}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {!loading && subTab === 'isro' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="tactile-card rounded-3xl p-6 lg:col-span-1">
            <h3 className="mb-4 text-sm font-bold tracking-wide text-zinc-500 uppercase">
              Launch Vehicles ({launchers.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {launchers.map((l) => (
                <span
                  key={l.id}
                  className="rounded-xl border border-[#E8E4DC] bg-[#FAF9F6] px-3 py-1.5 font-mono text-xs font-semibold text-zinc-800"
                >
                  {l.id}
                </span>
              ))}
            </div>
          </div>

          <div className="tactile-card rounded-3xl p-6 lg:col-span-2">
            <h3 className="mb-4 text-sm font-bold tracking-wide text-zinc-500 uppercase">
              ISRO Spacecrafts ({spacecrafts.length})
            </h3>
            <div className="grid max-h-[420px] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
              {spacecrafts.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center gap-3 rounded-xl border border-[#F0ECE4] bg-[#FAF9F6] px-3.5 py-2.5"
                >
                  <span className="font-mono text-xs font-bold text-orange-600">
                    #{s.id}
                  </span>
                  <span className="text-xs font-semibold text-zinc-800">{s.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
