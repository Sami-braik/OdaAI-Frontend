import type { ReactNode } from 'react';
import { IconAlert, IconInfo } from './icons';

export function NumberField(props: {
  label: string;
  value: string | number | null;
  onChange: (v: string) => void;
  unit?: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  id: string;
}) {
  const { label, value, onChange, unit = 'سم', hint, error, optional, id } = props;
  return (
    <div className="field">
      <label htmlFor={id}>
        {label} {optional && <span className="muted small">(اختياري)</span>}
      </label>
      <div className="unit-input">
        <input
          id={id}
          className={`input${error ? ' invalid' : ''}`}
          inputMode="numeric"
          type="number"
          min={0}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
        />
        <span>{unit}</span>
      </div>
      {error ? <div className="error-text">{error}</div> : hint && <div className="hint">{hint}</div>}
    </div>
  );
}

export function Switch({ label, sub, checked, onChange }: { label: string; sub?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="switch-row">
      <span>
        <strong style={{ fontWeight: 600 }}>{label}</strong>
        {sub && <div className="muted small">{sub}</div>}
      </span>
      <span className="switch">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span />
      </span>
    </label>
  );
}

export function Segmented<T extends string>({ value, options, onChange, ariaLabel }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; ariaLabel: string }) {
  return (
    <div className="segmented" role="radiogroup" aria-label={ariaLabel}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className={value === o.value ? 'on' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function HelpBox({ children, warn }: { children: ReactNode; warn?: boolean }) {
  return (
    <div className={`help-box${warn ? ' warn' : ''}`}>
      {warn ? <IconAlert size={20} color="#b07c00" /> : <IconInfo size={20} color="var(--oda-blue)" />}
      <div>{children}</div>
    </div>
  );
}

export function SectionTitle({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="section-title">
      <h2>{title}</h2>
      {action}
    </div>
  );
}
