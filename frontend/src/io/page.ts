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

export function onArrowKeys(onLeft: () => void, onRight: () => void): () => void {
  const handle = (event: KeyboardEvent) => {
    // a slider or a menu that has the focus uses the arrows itself
    if (event.defaultPrevented) return;
    if (event.key === "ArrowLeft") onLeft();
    if (event.key === "ArrowRight") onRight();
  };
  window.addEventListener("keydown", handle);
  return () => window.removeEventListener("keydown", handle);
}

export function afterNextPaint(task: () => void): () => void {
  const frame = window.requestAnimationFrame(() => window.requestAnimationFrame(task));
  return () => window.cancelAnimationFrame(frame);
}
