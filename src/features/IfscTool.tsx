import React, { useEffect, useState } from 'react';
import { Landmark, Search, CheckCircle2, XCircle, MapPin, Phone } from 'lucide-react';
import { lookupIfsc, type IfscDetails } from '../services/indiaApis';
import { CopyButton, ErrorBanner, LoadingGrid, PageHeader, SamplePills } from '../components/ui';

export function IfscTool({ initialQuery }: { initialQuery?: string }) {
  const [ifsc, setIfsc] = useState((initialQuery || 'SBIN0000691').toUpperCase());
  const [data, setData] = useState<IfscDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runLookup = async (val?: string) => {
    const code = (val ?? ifsc).trim().toUpperCase();
    if (!code) return;
    setLoading(true);
    setError(null);
    try {
      const res = await lookupIfsc(code);
      setData(res);
    } catch {
      setData(null);
      setError(`Could not find bank branch for IFSC "${code}". Please check the 11-character code.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      const upper = initialQuery.trim().toUpperCase();
      setIfsc(upper);
      runLookup(upper);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runLookup();
  };

  const paymentRails = data
    ? [
        { label: 'UPI', enabled: data.UPI },
        { label: 'IMPS', enabled: data.IMPS },
        { label: 'NEFT', enabled: data.NEFT },
        { label: 'RTGS', enabled: data.RTGS },
      ]
    : [];

  return (
    <div className="space-y-8">
      <PageHeader
        category="Money & Compliance"
        title="Bank & IFSC Branch Verifier"
        description="Double-check bank branch address, MICR code, and supported payment rails (UPI, IMPS, NEFT, RTGS) before transferring funds."
        apiName="Razorpay IFSC"
      />

      <div className="tactile-card rounded-3xl p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Landmark className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={ifsc}
              onChange={(e) => setIfsc(e.target.value.toUpperCase())}
              maxLength={11}
              placeholder="Enter 11-character IFSC (e.g. HDFC0000001)"
              className="w-full rounded-2xl border border-[#E8E4DC] bg-[#FAF9F6] py-3.5 pr-4 pl-12 font-mono text-base font-medium tracking-wider text-zinc-900 uppercase placeholder:font-sans placeholder:tracking-normal placeholder:text-zinc-400 focus:border-teal-500 focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="tactile-btn inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-teal-700 px-7 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            <span>{loading ? 'Verifying...' : 'Verify IFSC'}</span>
          </button>
        </form>

        <div className="mt-4">
          <SamplePills
            items={[
              { label: 'SBIN0000691 · SBI Delhi', value: 'SBIN0000691' },
              { label: 'HDFC0000001 · HDFC Mumbai', value: 'HDFC0000001' },
              { label: 'ICIC0000002 · ICICI Bengaluru', value: 'ICIC0000002' },
              { label: 'UTIB0000004 · Axis Chennai', value: 'UTIB0000004' },
            ]}
            onSelect={(v) => {
              setIfsc(v);
              runLookup(v);
            }}
          />
        </div>
      </div>

      {error && <ErrorBanner message={error} />}
      {loading && <LoadingGrid count={2} />}

      {!loading && data && (
        <div className="tactile-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#F0ECE4] pb-6 sm:flex-row sm:items-start">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-teal-50 px-3 py-1 font-mono text-sm font-bold text-teal-800">
                  {data.IFSC}
                </span>
                {data.MICR && (
                  <span className="rounded-lg border border-[#E8E4DC] bg-[#FAF9F6] px-3 py-1 font-mono text-xs font-medium text-zinc-600">
                    MICR: {data.MICR}
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-bold text-zinc-900">{data.BANK}</h2>
              <p className="mt-1 text-base font-medium text-zinc-600">{data.BRANCH}</p>
            </div>
            <CopyButton
              value={`${data.BANK} | ${data.BRANCH} | IFSC: ${data.IFSC} | ${data.ADDRESS}`}
              label="Copy Branch Info"
            />
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#FAF9F6] p-4 border border-[#F0ECE4]">
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-zinc-400 uppercase">
                  <MapPin className="h-3.5 w-3.5" />
                  Branch Address
                </div>
                <p className="text-sm leading-relaxed font-medium text-zinc-800">
                  {data.ADDRESS}
                </p>
                <p className="mt-2 text-xs font-semibold text-zinc-500">
                  {data.CITY}, {data.DISTRICT} · {data.STATE}
                </p>
              </div>

              {data.CONTACT && (
                <div className="flex items-center gap-2 text-sm text-zinc-600">
                  <Phone className="h-4 w-4 text-zinc-400" />
                  <span className="font-mono">{data.CONTACT}</span>
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-[#FAF9F6] p-4 border border-[#F0ECE4]">
              <div className="mb-3 text-xs font-semibold tracking-wide text-zinc-400 uppercase">
                Supported Payment Rails
              </div>
              <div className="grid grid-cols-2 gap-3">
                {paymentRails.map((rail) => (
                  <div
                    key={rail.label}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-semibold ${
                      rail.enabled
                        ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                        : 'border-zinc-200 bg-zinc-100/70 text-zinc-400'
                    }`}
                  >
                    <span>{rail.label}</span>
                    {rail.enabled ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-zinc-400" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
