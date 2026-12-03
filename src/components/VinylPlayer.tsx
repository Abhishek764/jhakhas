/**
 * An old record player as a page background, for Cigarettes After Sex Mode.
 * Pure CSS and SVG (no WebGL): a walnut plinth, a platter, a grooved record
 * turning at 33⅓ rpm under a light reflection that stays put, a cream label
 * and a tonearm resting in the run-in groove. Styles live in globals.css
 * (.vinyl-*); reduced motion stops the spin.
 */
export default function VinylPlayer({ spinning = true }: { spinning?: boolean }) {
  return (
    <div className="vinyl-room" data-spinning={spinning} aria-hidden="true">
      <div className="vinyl-lamp" />
      <div className="vinyl-deck">
        <div className="vinyl-plinth">
          <div className="vinyl-platter">
            <div className="vinyl-record">
              <div className="vinyl-grooves" />
              <div className="vinyl-label">
                <span className="vinyl-label-side">Side A</span>
                <span className="vinyl-label-speed">33⅓</span>
              </div>
              <div className="vinyl-spindle" />
            </div>
            {/* Light on the record: fixed, so the grooves turn beneath it. */}
            <div className="vinyl-sheen" />
          </div>

          <svg className="vinyl-arm" viewBox="0 0 400 400">
            {/* pivot base */}
            <circle cx="340" cy="70" r="34" className="vinyl-arm-base" />
            <circle cx="340" cy="70" r="14" className="vinyl-arm-cap" />
            {/* counterweight */}
            <rect x="352" y="22" width="26" height="34" rx="6" transform="rotate(28 365 39)" className="vinyl-arm-weight" />
            {/* arm tube, bending in toward the record */}
            <path d="M340 70 L318 250 Q312 296 282 318" className="vinyl-arm-tube" />
            {/* headshell and stylus */}
            <rect x="262" y="306" width="34" height="20" rx="4" transform="rotate(38 279 316)" className="vinyl-arm-head" />
          </svg>

          <div className="vinyl-controls">
            <span className="vinyl-knob" />
            <span className="vinyl-knob" />
            <span className="vinyl-led" />
          </div>
        </div>
      </div>
    </div>
  );
}
