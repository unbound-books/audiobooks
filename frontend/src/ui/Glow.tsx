/** The colours of a cover, spilling behind what's in front. */
export function Glow({ background }: { background: string }) {
  return (
    <div
      aria-hidden
      className="absolute inset-0 -z-10 scale-125 opacity-45 blur-3xl [mask-image:linear-gradient(black_40%,transparent_85%)]"
      style={{ background }}
    />
  );
}
