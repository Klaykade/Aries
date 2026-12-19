import { useState } from 'react';
import { gradientFor, initialsFor } from '../lib/tokens';

interface TokenMarkProps {
  name?: string;
  ticker?: string;
  logoUrl?: string | null;
  seed?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function TokenMark({
  name = '',
  ticker = '',
  logoUrl = null,
  seed,
  size = 'md',
  className = '',
}: TokenMarkProps) {
  const [failed, setFailed] = useState(false);
  const [first, second] = gradientFor(seed ?? `${name}:${ticker}`);
  const showImage = Boolean(logoUrl) && !failed;
  const label = name || ticker || 'Token';

  return (
    <span
      className={`token-mark token-mark-${size} ${className}`}
      style={{ background: `linear-gradient(135deg, ${first}, ${second})` }}
      aria-label={showImage ? undefined : `${label} mark`}
    >
      {showImage ? (
        <img
          src={logoUrl ?? undefined}
          alt={`${label} logo`}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="token-mark-text">{initialsFor(name, ticker)}</span>
      )}
    </span>
  );
}
