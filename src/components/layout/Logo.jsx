export default function Logo({ className = "h-10 w-10" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="18" fill="var(--c-acc-600)" />
      <circle cx="45" cy="19" r="9" fill="var(--c-second)" />
      <path d="M18 46c0-14 9-24 26-26-1 17-11 26-26 26z" fill="var(--c-on-accent)" />
      <path d="M18 46l14-14" stroke="var(--c-acc-600)" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
