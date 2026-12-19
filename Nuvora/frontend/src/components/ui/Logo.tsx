export function Logo({ size = 42 }: { size?: number }) {
  const height = Math.round(size * 0.857);
  return (
    <div className="nuvora-brand-logo">
      <svg
        width={size}
        height={height}
        viewBox="0 0 120 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="nuvora-ribbon-grad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2ec4b6" />
            <stop offset="35%" stopColor="#00b4d8" />
            <stop offset="70%" stopColor="#4361ee" />
            <stop offset="100%" stopColor="#7209b7" />
          </linearGradient>
        </defs>
        <path
          d="M25,75 C25,75 10,60 15,35 C20,10 45,12 55,35 L75,70 C80,80 95,85 102,65 C108,45 100,25 100,25"
          stroke="url(#nuvora-ribbon-grad)"
          strokeWidth="18"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.85"
        />
        <path
          d="M22,70 C15,50 25,24 42,24 C55,24 64,36 70,48 L85,76 C92,88 105,82 104,64 L102,26"
          stroke="url(#nuvora-ribbon-grad)"
          strokeWidth="19"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="nuvora-brand-text">nuvora</span>
    </div>
  );
}
