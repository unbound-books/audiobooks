// the AI narrator, which lives in the backend

/** what was asked for lately, so that the next sentence is here by the time we get to it */
const narrations = new Map<string, Promise<Blob>>();
const KEPT = 4;

/** phones only let an element that a tap brought to life play, so there is just one */
let element: HTMLAudioElement | undefined;

// there is nothing to say in a line like "* * *"
const speakable = (text: string) => /[\p{L}\p{N}]/u.test(text);

function narrate(text: string): Promise<Blob> {
  const known = narrations.get(text);
  if (known) return known;

  const audio = fetch("/api/narrations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  }).then((response) => {
    if (!response.ok) throw new Error(`Couldn't narrate: ${response.status}`);
    return response.blob();
  });
  // a failure is not kept, so that it can be asked for again
  audio.catch(() => narrations.delete(text));

  narrations.set(text, audio);
  if (narrations.size > KEPT) narrations.delete(narrations.keys().next().value!);
  return audio;
}

/** Asks for a narration ahead of when it is wanted. */
export function prepare(text: string): void {
  // if it fails, we'll hear about it when its turn comes
  if (speakable(text)) narrate(text).catch(() => {});
}

/** Reads the text aloud and returns how to stop it. */
export function speak(text: string, rate: number, onDone: () => void, onFail: () => void): () => void {
  if (!speakable(text)) {
    const skip = setTimeout(onDone);
    return () => clearTimeout(skip);
  }

  const audio = (element ??= new Audio());
  let stopped = false;
  let url: string | undefined;

  narrate(text)
    .then(async (narration) => {
      if (stopped) return;
      url = URL.createObjectURL(narration);
      audio.src = url;
      audio.playbackRate = rate;
      audio.onended = () => {
        if (!stopped) onDone();
      };
      await audio.play();
    })
    .catch(() => {
      if (!stopped) onFail();
    });

  return () => {
    stopped = true;
    audio.pause();
    if (url) URL.revokeObjectURL(url);
  };
}
