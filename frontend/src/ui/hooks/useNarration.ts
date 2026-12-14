import { useEffect } from "react";
import { prepare, speak } from "@/io/speech";

export function useNarration(
  /** tells apart two sentences that say the same */
  index: number,
  text: string | undefined,
  /** the sentence after this one */
  next: string | undefined,
  playing: boolean,
  rate: number,
  onDone: () => void,
  onFail: () => void,
) {
  useEffect(() => {
    if (playing && text) return speak(text, rate, onDone, onFail);
  }, [index, text, playing, rate]);

  // after the one being read has been asked for, so that it doesn't wait behind this
  useEffect(() => {
    if (playing && next) prepare(next);
  }, [index, next, playing]);
}
