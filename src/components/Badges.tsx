import { INTEREST_OPTIONS, WILLINGNESS_OPTIONS, labelOf } from '../utils/options';

const interestStyle: Record<string, string> = {
  alto: 'bg-green-800 text-white border-green-800',
  medio: 'bg-amber-300 text-ink border-amber-600',
  bajo: 'bg-white text-ink border-line',
  ninguno: 'bg-white text-muted border-line',
};

export function InterestBadge({ value }: { value?: string }) {
  if (!value) return null;
  return (
    <span className={`rounded-lg border-2 px-2 py-0.5 text-sm font-semibold ${interestStyle[value] ?? interestStyle.bajo}`}>
      Interés: {labelOf(INTEREST_OPTIONS, value)}
    </span>
  );
}

export function PayBadge({ value }: { value?: string }) {
  if (!value) return null;
  return (
    <span className="rounded-lg border-2 border-line px-2 py-0.5 text-sm font-semibold">
      Pagaría: {labelOf(WILLINGNESS_OPTIONS, value)}
    </span>
  );
}
