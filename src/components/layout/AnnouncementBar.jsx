import { Check, Copy, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../../hooks/useToast';

export default function AnnouncementBar() {
  const { showToast } = useToast();
  const [dismissed, setDismissed] = useState(false);
  const [copied, setCopied] = useState(false);

  if (dismissed) return null;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText('WELCOME15');
      setCopied(true);
      showToast({
        title: 'Promo code WELCOME15 copied',
        description: 'Apply at cart or checkout for 15% off.',
        type: 'success',
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast({
        title: 'Use code WELCOME15',
        description: '15% off your order at checkout.',
        type: 'info',
      });
    }
  };

  return (
    <div className="relative bg-zinc-950 px-4 py-2 text-xs text-zinc-100 dark:border-b dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 pr-7 text-center">
        <Sparkles className="hidden h-3.5 w-3.5 shrink-0 text-blue-400 sm:inline" aria-hidden="true" />
        <p className="truncate font-medium">
          Complimentary shipping over $150 · Save 15% with code{' '}
          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1 rounded bg-white/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-white transition-colors hover:bg-white/25"
            title="Copy WELCOME15"
          >
            <span>WELCOME15</span>
            {copied ? (
              <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="h-3 w-3 opacity-75" aria-hidden="true" />
            )}
          </button>
        </p>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss announcement"
        className="absolute top-1/2 right-3 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
