"use client";

import { useState } from "react";

/**
 * Before/after slider: the "after" image fills the box and the "before" image is revealed
 * on the left up to the handle. An invisible range input covers the box, so dragging
 * anywhere (or using the arrow keys) moves the handle.
 */
export default function CompareSlider({ before, after, width, height, checker = false }: { before: string; after: string; width: number; height: number; checker?: boolean }) {
  const [position, setPosition] = useState(50);

  return (
    <div className={checker ? "compare compare-checker" : "compare"} style={{ aspectRatio: `${width} / ${height}` }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- local blob URLs */}
      <img src={after} alt="After editing" className="compare-img" draggable={false} />
      <div className="compare-before" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- local blob URLs */}
        <img src={before} alt="Before editing" className="compare-img" draggable={false} />
      </div>
      <div className="compare-line" style={{ left: `${position}%` }} aria-hidden="true">
        <span className="compare-knob">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 6-6 6 6 6M15 6l6 6-6 6" />
          </svg>
        </span>
      </div>
      <span className="compare-label compare-label-left">Before</span>
      <span className="compare-label compare-label-right">After</span>
      <input
        type="range"
        className="compare-range"
        min={0}
        max={100}
        step={0.5}
        value={position}
        aria-label="Slide to compare before and after"
        onChange={(event) => setPosition(Number(event.target.value))}
      />
    </div>
  );
}
