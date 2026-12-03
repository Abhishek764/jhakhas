/**
 * The SVG filter the liquid-glass player refracts its backdrop through
 * (`backdrop-filter: url(#liquid-lens)`, Chromium only; other engines keep a
 * plain blur). Low-frequency turbulence displaces the backdrop a few pixels,
 * so whatever is behind the glass bends at its edges like thick glass.
 */
export default function LiquidLens() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="pointer-events-none absolute h-0 w-0 overflow-hidden">
      <defs>
        <filter id="liquid-lens" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="7" result="noise" />
          <feGaussianBlur in="noise" stdDeviation="2" result="soft" />
          <feDisplacementMap in="SourceGraphic" in2="soft" scale="38" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}
