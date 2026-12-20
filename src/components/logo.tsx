export function Logo({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="7" className="fill-primary" />
      <path
        d="M7 21a9 9 0 1 1 18 0"
        fill="none"
        strokeWidth="2.6"
        strokeLinecap="round"
        className="stroke-primary-foreground"
      />
      <path d="M16 21l5-7" strokeWidth="2.8" strokeLinecap="round" className="stroke-signal" />
      <circle cx="16" cy="21" r="2.2" className="fill-signal" />
    </svg>
  );
}
