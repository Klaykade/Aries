export function BrandMark({ size = 42 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0 drop-shadow-[0_4px_14px_rgba(245,197,66,0.28)]"
    >
      <defs>
        <linearGradient id="armory-mark-gold" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF3C4" />
          <stop offset="0.45" stopColor="#F5C542" />
          <stop offset="1" stopColor="#9A6A1C" />
        </linearGradient>
        <radialGradient id="armory-mark-bg" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(24 20) rotate(55) scale(46)">
          <stop stopColor="#28242B" />
          <stop offset="1" stopColor="#0B0B0E" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="29.5" fill="url(#armory-mark-bg)" stroke="url(#armory-mark-gold)" strokeWidth="3" />
      <circle cx="32" cy="32" r="25" stroke="#D4AF37" strokeOpacity="0.35" strokeWidth="1" />
      {/* Curling ram horns */}
      <path
        d="M30 38C20 42 10.5 35 11 24.5C11.4 16 19.5 11.5 25 17.5C20.5 16.5 16.8 20.5 17.6 25.5C18.6 31.6 24.2 34.2 31 32.8"
        stroke="url(#armory-mark-gold)"
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M34 38C44 42 53.5 35 53 24.5C52.6 16 44.5 11.5 39 17.5C43.5 16.5 47.2 20.5 46.4 25.5C45.4 31.6 39.8 34.2 33 32.8"
        stroke="url(#armory-mark-gold)"
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Warlord crest */}
      <path d="M32 22L39 32.5L32 47L25 32.5L32 22Z" fill="#B81D24" stroke="url(#armory-mark-gold)" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M32 28L34.4 32.5L32 39.5L29.6 32.5L32 28Z" fill="#FFE08A" />
    </svg>
  );
}

export function BrandLockup() {
  return (
    <span className="flex items-center gap-2.5">
      <BrandMark size={40} />
      <span className="flex min-w-0 flex-col leading-none">
        <span className="font-display text-[17px] font-black tracking-[0.035em] text-ivory sm:text-[19px]">
          <span className="text-gold">$ARIES</span> WARLORD
        </span>
        <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.34em] text-ivory/50 sm:text-[10px]">
          Armory
        </span>
      </span>
    </span>
  );
}
