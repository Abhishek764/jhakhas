/**
 * Lite mode: set on <html data-lite> before first paint by the boot script in
 * src/app/layout.tsx, for low-end devices (few cores, little memory, Data
 * Saver, slow network or reduced motion). Components read it to skip WebGL,
 * video, backdrop blur and smooth scrolling.
 */
export function isLite(): boolean {
  return typeof document !== "undefined" && document.documentElement.hasAttribute("data-lite");
}
