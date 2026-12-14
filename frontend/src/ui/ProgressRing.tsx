import { cn } from "cn";

type Props = {
  /** unknown until the size is, and the ring just spins */
  percent: number | null;
  small?: boolean;
};

export function ProgressRing({ percent, small }: Props) {
  return (
    <div
      role="progressbar"
      aria-label="Downloading"
      aria-valuenow={percent ?? undefined}
      className="absolute inset-0 grid place-items-center bg-black/45"
    >
      <svg
        viewBox="0 0 36 36"
        className={cn(small ? "size-7" : "size-14", percent === null ? "animate-spin" : "-rotate-90")}
      >
        <circle cx="18" cy="18" r="17" className="fill-black/55" />
        <circle cx="18" cy="18" r="12" fill="none" strokeWidth="3.5" className="stroke-white/25" />
        <circle
          cx="18"
          cy="18"
          r="12"
          fill="none"
          strokeWidth="3.5"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray={`${percent ?? 25} 100`}
          className="stroke-white transition-[stroke-dasharray] duration-200"
        />
      </svg>
    </div>
  );
}
