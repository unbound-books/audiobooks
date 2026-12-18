import { BookView, type BookViewProps } from "../BookView";
import { PlayerBar, type PlayerBarProps } from "../PlayerBar";
import { ReaderHeader, type ReaderHeaderProps } from "../ReaderHeader";

type Props = {
  header: ReaderHeaderProps;
  book: BookViewProps;
  player: PlayerBarProps;
};

export function Reader({ header, book, player }: Props) {
  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <ReaderHeader {...header} />
      <BookView {...book} />
      <PlayerBar {...player} />
    </div>
  );
}
