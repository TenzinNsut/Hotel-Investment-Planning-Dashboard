import { useEffect, useState } from 'react';
import { formatGroupedInteger, parseCurrencyInput } from '../../lib/format';

interface CurrencyInputProps {
  id?: string;
  value: number | string | undefined;
  onChange: (value: number) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

/**
 * Controlled INR input that displays Indian-grouped digits when blurred
 * and lets the user edit raw numbers smoothly when focused.
 */
export function CurrencyInput({
  id,
  value,
  onChange,
  placeholder = '',
  ariaLabel,
  className,
}: CurrencyInputProps) {
  const numericValue = Number(value) || 0;
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState(numericValue ? String(numericValue) : '');

  useEffect(() => {
    if (!focused) {
      setDraft(numericValue ? formatGroupedInteger(numericValue) : '');
    }
  }, [numericValue, focused]);

  return (
    <input
      id={id}
      type="text"
      inputMode="numeric"
      aria-label={ariaLabel}
      className={className}
      placeholder={placeholder}
      value={focused ? draft : numericValue ? formatGroupedInteger(numericValue) : ''}
      onFocus={() => {
        setFocused(true);
        setDraft(numericValue ? String(numericValue) : '');
      }}
      onChange={(event) => {
        let nextRaw = event.target.value;
        if (/^0\d/.test(nextRaw)) {
          nextRaw = nextRaw.replace(/^0+(?=\d)/, '');
        }
        setDraft(nextRaw);
        onChange(parseCurrencyInput(nextRaw));
      }}
      onBlur={() => {
        setFocused(false);
        setDraft(numericValue ? formatGroupedInteger(numericValue) : '');
      }}
    />
  );
}
