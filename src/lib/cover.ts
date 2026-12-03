/**
 * YouTube serves each thumbnail at several sizes. Lists and avatars show
 * covers at 44–56px, so they take the 320px 16:9 "mq" image (no letterbox
 * bars, a fraction of the bytes) instead of the 480px "hq" one.
 */
export function smallCover(src: string): string {
  return src.replace(/\/hqdefault\.jpg$/, "/mqdefault.jpg");
}

/** Run `fn` once the browser is idle (or after `timeout` ms at the latest). */
export function whenIdle(fn: () => void, timeout = 1500): () => void {
  if (typeof window === "undefined") return () => {};
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(fn, { timeout });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(fn, 200);
  return () => clearTimeout(id);
}
