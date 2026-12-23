"use client";

import Image from "next/image";
import { useState } from "react";

type Props = { before: string; after: string; alt: string; sizes: string };

// Two photos stacked on top of each other. The "before" photo on top is cut off
// at the slider's position (clip-path), so dragging reveals more or less of it.
export default function BeforeAfterSlider({ before, after, alt, sizes }: Props) {
  const [position, setPosition] = useState(50); // percent from the left

  return (
    <div className="relative h-full w-full select-none overflow-hidden">
      <Image src={after} alt={`${alt}: after`} fill sizes={sizes} className="object-cover" />

      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
        <Image src={before} alt={`${alt}: before`} fill sizes={sizes} className="object-cover" />
      </div>

      <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">Before</span>
      <span className="absolute right-3 top-3 rounded-full bg-brand px-2.5 py-1 text-xs font-semibold text-white">After</span>

      {/* The divider line and round handle. pointer-events-none lets drags pass through to the slider. */}
      <div className="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-white shadow" style={{ left: `${position}%` }}>
        <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-sm font-bold text-gray-700 shadow-lg">
          ⇆
        </div>
      </div>

      {/* An invisible range slider covering the whole photo: works with mouse, touch and keyboard. */}
      <input
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(e) => setPosition(Number(e.target.value))}
        aria-label={`Drag to compare before and after: ${alt}`}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
