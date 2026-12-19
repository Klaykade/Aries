import { Link } from 'react-router-dom';

export function FlameMark({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="flame-svg"
    >
      <path
        d="M17.4 2.6c1.1 6 7.7 8.2 7.7 15.7a9.1 9.1 0 0 1-18.2 0c0-4.1 2.1-6.2 4.2-8.7.5 2.5 1.5 4 3.1 4.6-.5-4.5-.1-8 3.2-11.6Z"
        fill="currentColor"
      />
      <path
        d="M16 16.2c2.6 2.1 4.1 4.3 4.1 6.8a4.1 4.1 0 0 1-8.2 0c0-2.6 1.5-4.8 4.1-6.8Z"
        fill="#FFD27A"
      />
    </svg>
  );
}

export function Logo() {
  return (
    <Link to="/" className="brand" aria-label="Ember home">
      <span className="brand-mark">
        <FlameMark size={21} />
      </span>
      <span className="brand-word">
        ember<span className="brand-dot">.</span>
      </span>
    </Link>
  );
}
