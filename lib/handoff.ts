/**
 * Passes an image from one tool to another during client-side navigation (e.g. background
 * remover -> photo editor). Kept only in this tab's memory: never uploaded or persisted.
 */
let pending: File | null = null;

export function handOffImage(file: File): void {
  pending = file;
}

/** Returns the waiting image once, then forgets it. */
export function takeHandedOffImage(): File | null {
  const file = pending;
  pending = null;
  return file;
}
