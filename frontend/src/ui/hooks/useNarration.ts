import { useEffect } from "react";
import { speak } from "@/io/speech";

export function useNarration(
  text: string | undefined,
  playing: boolean,
  rate: number,
  onDone: () => void,
) {
  useEffect(() => {
    if (playing && text) return speak(text, rate, onDone);
  }, [text, playing, rate]);
}
