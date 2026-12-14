import { useEffect } from "react";
import { speak } from "@/io/speech";

export function useNarration(
  /** tells apart two sentences that say the same */
  index: number,
  text: string | undefined,
  playing: boolean,
  rate: number,
  onDone: () => void,
) {
  useEffect(() => {
    if (playing && text) return speak(text, rate, onDone);
  }, [index, text, playing, rate]);
}
