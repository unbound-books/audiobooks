import { CoverLink, type CoverLinkProps } from "./CoverLink";

export function CoverGrid({ covers }: { covers: CoverLinkProps[] }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,11rem)] justify-between gap-x-5 gap-y-8">
      {covers.map((cover) => (
        <li key={cover.id}>
          <CoverLink {...cover} />
        </li>
      ))}
    </ul>
  );
}
