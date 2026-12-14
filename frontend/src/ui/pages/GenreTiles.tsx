type Props = {
  tiles: { name: string; href: string; background: string }[];
};

export function GenreTiles({ tiles }: Props) {
  return (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
      {tiles.map(({ name, href, background }) => (
        <li key={name}>
          <a
            href={href}
            style={{ background }}
            className="cover relative flex h-28 items-end overflow-hidden rounded-2xl p-4 font-serif text-lg font-medium text-white transition hover:-translate-y-1 hover:brightness-110"
          >
            {name}
          </a>
        </li>
      ))}
    </ul>
  );
}
