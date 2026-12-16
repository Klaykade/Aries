import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { LoaderCircle } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'dark';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
  /** Square icon button on phones; shows the label again from the sm breakpoint up. */
  iconOnly?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'border border-[#FFE7A0]/70 bg-[linear-gradient(180deg,#FFE08A_0%,#F5C542_48%,#D2A028_100%)] text-[#1B1203] shadow-[0_10px_28px_-10px_rgba(245,197,66,0.65),inset_0_1px_0_rgba(255,255,255,0.55)] hover:brightness-110 active:brightness-95',
  secondary:
    'border border-[#ff7b70]/35 bg-[linear-gradient(180deg,#c9242c_0%,#98161d_100%)] text-white shadow-[0_10px_26px_-12px_rgba(184,29,36,0.8),inset_0_1px_0_rgba(255,255,255,0.2)] hover:brightness-110 active:brightness-95',
  ghost:
    'border border-gold/25 bg-white/[0.035] text-ivory hover:border-gold/60 hover:bg-gold/[0.08] active:bg-gold/[0.12]',
  danger:
    'border border-crimson/55 bg-crimson/10 text-[#ffb3b3] hover:border-crimson hover:bg-crimson/20 active:bg-crimson/25',
  dark: 'border border-white/10 bg-[#0d0d11] text-ivory/85 hover:border-gold/40 hover:text-ivory active:bg-[#17171d]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-10 gap-1.5 rounded-lg px-3 text-[13px] sm:h-9',
  md: 'h-11 gap-2 rounded-xl px-4 text-sm sm:h-10',
  lg: 'h-12 gap-2 rounded-xl px-5 text-[15px]',
};

const ICON_ONLY_CLASS = 'h-11 w-11 gap-0 rounded-xl px-0 text-sm sm:h-10 sm:w-auto sm:gap-2 sm:px-4';

export function Button({
  variant = 'ghost',
  size = 'md',
  loading = false,
  icon,
  iconOnly = false,
  className = '',
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex select-none items-center justify-center whitespace-nowrap font-semibold tracking-[-0.01em] transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-45 ${VARIANT_CLASSES[variant]} ${iconOnly ? ICON_ONLY_CLASS : SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {loading ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : icon}
      {children}
    </button>
  );
}

interface SwitchProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  tone?: 'gold' | 'crimson';
  className?: string;
}

export function Switch({ id, checked, onChange, label, disabled, tone = 'gold', className = '' }: SwitchProps) {
  const activeClass = tone === 'crimson' ? 'bg-crimson border-[#ff8e86]/60' : 'bg-gold border-[#FFE7A0]/70';
  // The pseudo-element enlarges the touch target to 44px without changing the visual size.
  const hitAreaClass =
    "relative after:absolute after:-inset-x-1.5 after:-inset-y-2.5 after:content-['']";
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`${hitAreaClass} inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-50 ${checked ? activeClass : 'border-white/15 bg-white/[0.06]'} ${className}`}
    >
      <span
        className={`pointer-events-none inline-block h-[18px] w-[18px] rounded-full bg-[#0A0A0C] shadow-[0_2px_6px_rgba(0,0,0,0.45)] transition-transform duration-200 ${checked ? 'translate-x-[22px] bg-[#1a1305]' : 'translate-x-[2px] bg-[#9CA3AF]'}`}
      />
    </button>
  );
}

export function Panel({
  children,
  className = '',
  as: Tag = 'section',
}: {
  children: ReactNode;
  className?: string;
  as?: 'section' | 'div' | 'aside' | 'article';
}) {
  return <Tag className={`panel ${className}`}>{children}</Tag>;
}

export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`text-[11px] font-bold uppercase tracking-[0.2em] text-gold/80 sm:text-[10px] sm:tracking-[0.22em] ${className}`}>{children}</p>
  );
}

interface RangeControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  formatValue?: (value: number) => string;
  disabled?: boolean;
  hint?: string;
}

export function RangeControl({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  formatValue = (v) => String(v),
  disabled,
  hint,
}: RangeControlProps) {
  return (
    <label className={`block ${disabled ? 'opacity-50' : ''}`}>
      <span className="mb-2 flex items-center justify-between gap-3 text-[13px] font-medium text-ivory/85">
        <span>{label}</span>
        <span className="rounded-md border border-gold/20 bg-[#0c0c10] px-1.5 py-0.5 font-mono text-[11px] text-gold">
          {formatValue(value)}
        </span>
      </span>
      <input
        type="range"
        className="range-gold"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {hint ? <span className="mt-1 block text-[11px] leading-relaxed text-ivory/45">{hint}</span> : null}
    </label>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: T;
  options: { value: T; label: ReactNode; title?: string }[];
  onChange: (value: T) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl border border-white/10 bg-[#0c0c10] p-1"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            title={option.title}
            onClick={() => onChange(option.value)}
            className={`flex h-10 items-center justify-center gap-1.5 rounded-lg px-2 text-[12.5px] font-semibold transition sm:h-9 ${
              active
                ? 'border border-gold/40 bg-gold/[0.14] text-gold shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                : 'border border-transparent text-ivory/60 hover:bg-white/[0.05] hover:text-ivory'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function Spinner({ size = 16, className = '' }: { size?: number; className?: string }) {
  return <LoaderCircle size={size} className={`animate-spin ${className}`} aria-hidden="true" />;
}

export function Divider({ className = '' }: { className?: string }) {
  return <div className={`h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent ${className}`} />;
}
