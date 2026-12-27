import type { ReactNode } from 'react';

interface FieldProps {
  label: string;
  htmlFor?: string;
  tip?: string;
  help?: string;
  wide?: boolean;
  children: ReactNode;
}

export function Field({ label, htmlFor, tip, help, wide, children }: FieldProps) {
  return (
    <div className={wide ? 'field wide' : 'field'}>
      <label htmlFor={htmlFor} title={tip}>
        {label}
        {tip && (
          <span className="field-tip" title={tip} aria-label={tip}>
            {' '}
            ⓘ
          </span>
        )}
      </label>
      {children}
      {help && <small>{help}</small>}
    </div>
  );
}
