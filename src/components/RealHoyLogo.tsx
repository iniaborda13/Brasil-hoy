interface RealHoyLogoProps {
  className?: string;
}

export function RealHoyLogo({ className = '' }: RealHoyLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="34"
        height="34"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Rounded Jungle Green emblem */}
        <rect width="40" height="40" rx="11" fill="#006B3F" />
        {/* Stylized Brazil diamond */}
        <path
          d="M20 6L34 20L20 34L6 20L20 6Z"
          fill="#005230"
          stroke="#FBBF24"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        {/* Copacabana sea wave inside */}
        <path
          d="M11 22.5Q15.5 18 20 22.5T29 22.5"
          stroke="#FAF9F6"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
        {/* Subtle sun coin + Pix spark */}
        <circle cx="20" cy="14.75" r="2.75" fill="#FBBF24" />
        <path
          d="M20.5 12.8L19.1 14.9H20.1L19.6 16.7L21 14.6H20L20.5 12.8Z"
          fill="#005230"
        />
      </svg>
      <span className="font-display text-[1.35rem] font-extrabold tracking-[-0.03em] text-[#1C1917] dark:text-[#F3F4F2] leading-none">
        Brasil Hoy<span className="text-[#F59E0B]">.</span>
      </span>
    </span>
  );
}
