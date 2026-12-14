// the browser's voice stands in for the AI narrator

/** Reads the text aloud and returns how to stop it. */
export function speak(text: string, rate: number, onDone: () => void): () => void {
  let stopped = false;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en";
  utterance.rate = rate;
  utterance.onend = () => {
    if (!stopped) onDone();
  };
  window.speechSynthesis.speak(utterance);

  return () => {
    stopped = true;
    window.speechSynthesis.cancel();
  };
}
