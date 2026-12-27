import { useEffect, useState } from 'react';

interface NumberInputProps {
  id?: string;
  value: number | string | undefined;
  onChange: (value: number) => void;
  onEmpty?: () => void;
  min?: number;
  max?: number;
  step?: number | 'any';
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  maxDecimals?: number;
  emptyWhenZero?: boolean;
}

function formatNumberDraft(
  value: number | string | undefined,
  maxDecimals: number,
  emptyWhenZero: boolean
): string {
  if (value === undefined || value === null || value === '') return '';
  const n = Number(value);
  if (!Number.isFinite(n)) return '';
  if (n === 0 && emptyWhenZero) return '';
  return Number(n.toFixed(maxDecimals)).toString();
}

/**
 * Controlled numeric input that lets users fully clear the field without snapping
 * back to 0 (preventing "079"-style concatenation) and preserves in-progress decimals.
 */
export function NumberInput({
  id,
  value,
  onChange,
  onEmpty,
  min = 0,
  max,
  step = 'any',
  placeholder,
  ariaLabel,
  className,
  maxDecimals = 2,
  emptyWhenZero = true,
}: NumberInputProps) {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState(() =>
    formatNumberDraft(value, maxDecimals, emptyWhenZero)
  );

  useEffect(() => {
    if (!focused) {
      setDraft(formatNumberDraft(value, maxDecimals, emptyWhenZero));
    }
  }, [value, maxDecimals, emptyWhenZero, focused]);

  return (
    <input
      id={id}
      type="number"
      inputMode="decimal"
      min={min}
      max={max}
      step={step}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className={className}
      value={focused ? draft : formatNumberDraft(value, maxDecimals, emptyWhenZero)}
      onFocus={() => {
        setFocused(true);
        setDraft(formatNumberDraft(value, maxDecimals, emptyWhenZero));
      }}
      onChange={(event) => {
        let nextRaw = event.target.value;

        // Allow fully clearing the input without forcing "0" back into the box.
        if (nextRaw === '') {
          setDraft('');
          if (onEmpty) {
            onEmpty();
          } else {
            onChange(0);
          }
          return;
        }

        // Prevent leading zero concatenation like "07" -> "7" while preserving "0.5".
        if (/^0\d/.test(nextRaw)) {
          nextRaw = nextRaw.replace(/^0+(?=\d)/, '');
        }

        const parsed = Number(nextRaw);
        if (!Number.isFinite(parsed)) {
          setDraft(nextRaw);
          return;
        }

        let clamped = parsed;
        if (min !== undefined) clamped = Math.max(min, clamped);
        if (max !== undefined) clamped = Math.min(max, clamped);

        setDraft(clamped !== parsed ? String(clamped) : nextRaw);
        onChange(clamped);
      }}
      onBlur={() => {
        setFocused(false);
        setDraft(formatNumberDraft(value, maxDecimals, emptyWhenZero));
      }}
    />
  );
}
