/** The unbound mark: a u whose right stem has come loose. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" aria-hidden className={className}>
      <rect width="512" height="512" rx="112" fill="#15121f" />
      <g fill="none" stroke="#a58bf2" strokeWidth="44" strokeLinecap="round">
        <path d="M170 150V280A86 86 0 0 0 342 280" />
        <path d="M342 150V198" stroke="#cdbcff" />
      </g>
    </svg>
  );
}

/** The name, set in the brand font. */
export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark className="size-8" />
      <span aria-label="unbound" className="font-brand text-[19px] font-bold tracking-tight">
        unbound
      </span>
    </span>
  );
}
