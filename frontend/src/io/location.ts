export function currentHash(): string {
  return window.location.hash;
}

export function onHashChange(listener: () => void): () => void {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

export function goTo(hash: string, { replace = false } = {}): void {
  if (replace) window.location.replace(hash);
  else window.location.hash = hash;
}
