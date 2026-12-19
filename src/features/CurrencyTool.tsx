import { useEffect, useState } from 'react';
import { ArrowLeftRight, RefreshCw } from 'lucide-react';
import { getFxRates, type FxRatesResponse } from '../services/indiaApis';
import { ErrorBanner, PageHeader } from '../components/ui';

const CURRENCIES = [
  { code: 'USD', name: 'US Dollar', flag: '🇺🇸' },
  { code: 'EUR', name: 'Euro', flag: '🇪🇺' },
  { code: 'GBP', name: 'British Pound', flag: '🇬🇧' },
  { code: 'SGD', name: 'Singapore Dollar', flag: '🇸🇬' },
  { code: 'JPY', name: 'Japanese Yen', flag: '🇯🇵' },
  { code: 'AUD', name: 'Australian Dollar', flag: '🇦🇺' },
  { code: 'CAD', name: 'Canadian Dollar', flag: '🇨🇦' },
  { code: 'CHF', name: 'Swiss Franc', flag: '🇨🇭' },
];

export function CurrencyTool() {
  const [amount, setAmount] = useState<string>('10000');
  const [direction, setDirection] = useState<'INR_TO_FX' | 'FX_TO_INR'>('FX_TO_INR');
  const [selectedFx, setSelectedFx] = useState<string>('USD');
  const [rates, setRates] = useState<FxRatesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRates = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getFxRates('INR');
      setRates(data);
    } catch {
      setError('Could not load live exchange rates. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRates();
  }, []);

  const numericAmount = parseFloat(amount) || 0;
  const fxPerInr = rates?.rates[selectedFx] || 0;
  const converted =
    direction === 'INR_TO_FX'
      ? numericAmount * fxPerInr
      : fxPerInr > 0
      ? numericAmount / fxPerInr
      : 0;

  return (
    <div className="space-y-8">
      <PageHeader
        category="Daily Essentials"
        title="INR Currency Converter"
        description="Live Indian Rupee exchange rates for travel, freelance invoicing, and international remittances."
        apiName="Frankfurter FX"
      />

      {error && <ErrorBanner message={error} />}

      <div className="tactile-card rounded-3xl p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setDirection((d) => (d === 'INR_TO_FX' ? 'FX_TO_INR' : 'INR_TO_FX'))
              }
              className="tactile-btn inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E8E4DC] bg-[#FAF9F6] px-4 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-100"
            >
              <ArrowLeftRight className="h-4 w-4 text-orange-600" />
              <span>
                {direction === 'INR_TO_FX'
                  ? `INR → ${selectedFx}`
                  : `${selectedFx} → INR`}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-zinc-500">
            {rates?.date && <span>Reference date: {rates.date}</span>}
            <button
              type="button"
              onClick={loadRates}
              className="tactile-btn inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E8E4DC] px-2.5 py-1.5 font-medium text-zinc-600 hover:bg-zinc-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#E8E4DC] bg-[#FAF9F6] p-5">
            <label className="mb-2 block text-xs font-semibold tracking-wide text-zinc-500 uppercase">
              {direction === 'INR_TO_FX' ? 'Amount in INR (₹)' : `Amount in ${selectedFx}`}
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-transparent font-mono text-3xl font-bold text-zinc-900 focus:outline-none"
            />
            <div className="mt-4 flex flex-wrap gap-2">
              {['100', '1000', '10000', '50000'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(preset)}
                  className="tactile-btn cursor-pointer rounded-full border border-[#E8E4DC] bg-white px-3 py-1 font-mono text-xs font-medium text-zinc-700 hover:border-orange-300"
                >
                  {Number(preset).toLocaleString('en-IN')}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-teal-200/80 bg-teal-50/40 p-5">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-teal-800 uppercase">
                  {direction === 'INR_TO_FX' ? `Converted (${selectedFx})` : 'Converted (INR)'}
                </span>
                <select
                  value={selectedFx}
                  onChange={(e) => setSelectedFx(e.target.value)}
                  className="rounded-lg border border-teal-200 bg-white px-2.5 py-1 text-xs font-semibold text-zinc-800 focus:outline-none"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.code} — {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="font-mono text-3xl font-bold text-teal-950">
                {loading
                  ? '—'
                  : direction === 'INR_TO_FX'
                  ? `${converted.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })} ${selectedFx}`
                  : `₹ ${converted.toLocaleString('en-IN', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}`}
              </div>
            </div>

            {fxPerInr > 0 && (
              <p className="mt-4 text-xs font-medium text-teal-800/80">
                1 {selectedFx} = ₹ {(1 / fxPerInr).toFixed(2)} INR
              </p>
            )}
          </div>
        </div>
      </div>

      {rates && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold tracking-wide text-zinc-500 uppercase">
            1 Foreign Unit in INR (Quick Reference)
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CURRENCIES.map((c) => {
              const rate = rates.rates[c.code];
              if (!rate) return null;
              const inrVal = 1 / rate;
              const isActive = selectedFx === c.code;
              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setSelectedFx(c.code)}
                  className={`tactile-card tactile-card-interactive cursor-pointer rounded-2xl p-4 text-left ${
                    isActive ? 'ring-2 ring-orange-500/70' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-lg">{c.flag}</span>
                    <span className="font-mono text-xs font-semibold text-zinc-400">
                      {c.code}
                    </span>
                  </div>
                  <div className="mt-2 font-mono text-xl font-bold text-zinc-900">
                    ₹ {inrVal.toFixed(2)}
                  </div>
                  <div className="text-xs text-zinc-500">{c.name}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
