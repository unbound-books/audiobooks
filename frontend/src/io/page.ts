export function onSearchShortcut(listener: () => void): () => void {
  const handle = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "k") {
      event.preventDefault();
      listener();
    }
  };
  window.addEventListener("keydown", handle);
  return () => window.removeEventListener("keydown", handle);
}

export function scrollToTop(): void {
  window.scrollTo(0, 0);
}

export function scrollToCentre(elementId: string): void {
  document.getElementById(elementId)?.scrollIntoView({ block: "center", behavior: "smooth" });
}
