/** jsdom y algunos navegadores antiguos no tienen matchMedia: se asume movimiento permitido. */
export function prefersReducedMotion(): boolean {
  return (
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  );
}
