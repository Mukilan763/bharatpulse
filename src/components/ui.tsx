import React, { useState } from 'react';
import { Check, Copy, AlertCircle, Sparkles } from 'lucide-react';

export function emitToast(message: string) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('bp:toast', { detail: message }));
  }
}

export function CopyButton({ value, label }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      emitToast('Copied to clipboard');
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard failures
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`tactile-btn inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer ${
        copied
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
          : 'border-[#E8E4DC] bg-[#FAF9F6] text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
      }`}
      title="Copy to clipboard"
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? 'Copied' : label || 'Copy'}</span>
    </button>
  );
}

export function PageHeader({
  category,
  title,
  description,
  apiName,
}: {
  category: string;
  title: string;
  description: string;
  apiName: string;
}) {
  return (
    <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 rounded-full border border-orange-200/80 bg-orange-50/80 px-3 py-1 text-xs font-semibold tracking-wide text-orange-700">
          <span>{category}</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
          {title}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-zinc-500 sm:text-base">
          {description}
        </p>
      </div>
      <div className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-[#E8E4DC] bg-white px-3 py-1.5 text-xs font-medium text-zinc-500 shadow-xs sm:self-auto">
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
        <span>Live API: {apiName}</span>
      </div>
    </div>
  );
}

export function SamplePills({
  label = 'Try:',
  items,
  onSelect,
}: {
  label?: string;
  items: Array<{ label: string; value: string }>;
  onSelect: (value: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 pt-1">
      <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-400">
        <Sparkles className="h-3 w-3" />
        {label}
      </span>
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          onClick={() => onSelect(item.value)}
          className="tactile-btn cursor-pointer rounded-full border border-[#E8E4DC] bg-[#FAF9F6] px-3 py-1 text-xs font-medium text-zinc-700 hover:border-orange-300 hover:bg-orange-50/70 hover:text-orange-800"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/80 p-4 text-sm text-rose-800">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
      <span>{message}</span>
    </div>
  );
}

export function LoadingGrid({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="h-40 animate-pulse rounded-2xl border border-[#E8E4DC] bg-white/70 p-6"
        >
          <div className="mb-3 h-4 w-1/3 rounded bg-zinc-200/80" />
          <div className="mb-2 h-6 w-2/3 rounded bg-zinc-200/80" />
          <div className="h-4 w-1/2 rounded bg-zinc-100" />
        </div>
      ))}
    </div>
  );
}
