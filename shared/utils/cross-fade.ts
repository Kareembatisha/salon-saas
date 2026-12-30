/**
 * Applies a change that repaints the whole page (language, theme) as one soft
 * fade. `change` must leave the DOM already rendered. Without browser support,
 * or with reduced motion, the change is immediate.
 */
export function crossFade(document: Document, change: () => void): void {
  const reduced = document.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduced || typeof document.startViewTransition !== 'function') change();
  else document.startViewTransition(change);
}
