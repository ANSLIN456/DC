import React, { useEffect, useState } from 'react';

export default function BrandLoader({
  brandPrefix = 'DC',
  tagline = 'Bespoke Luxury Streetwear',
  isReady = true,
  onComplete,
}) {
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);

  // Ensure the loader displays long enough for a smooth luxury entrance
  useEffect(() => {
    const timer = setTimeout(() => {
      setMinTimeElapsed(true);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  // Trigger smooth fade-out once minimum time and app readiness are both met
  useEffect(() => {
    if (!minTimeElapsed || !isReady) return;

    setFadingOut(true);
    const exitTimer = setTimeout(() => {
      onComplete?.();
    }, 550);

    return () => clearTimeout(exitTimer);
  }, [minTimeElapsed, isReady, onComplete]);

  return (
    <div
      aria-label="Loading storefront"
      className={`fixed inset-0 z-[200] liquid-canvas flex items-center justify-center px-6 transition-all duration-500 ease-out ${
        fadingOut
          ? 'opacity-0 scale-105 pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
    >
      {/* Flowing ambient gold & emerald blobs */}
      <div className="liquid-blob-gold" />
      <div className="liquid-blob-emerald" />

      {/* Center Liquid Glass Emblem */}
      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Orbital Ring + Frosted Crest */}
        <div className="relative w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center mb-8">
          {/* Outer spinning gold-to-emerald ring */}
          <div
            className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#d4af37] border-r-[#f1d18a]/70 border-b-emerald-400/60 animate-spin"
            style={{ animationDuration: '1.8s' }}
          />

          {/* Counter-rotating subtle inner ring */}
          <div
            className="absolute inset-2.5 rounded-full border border-dashed border-[#d4af37]/35 animate-spin"
            style={{ animationDuration: '4s', animationDirection: 'reverse' }}
          />

          {/* Frosted Liquid Glass Logo Core */}
          <div className="liquid-gold w-28 h-28 sm:w-32 sm:h-32 rounded-full flex items-center justify-center shadow-[0_0_45px_rgba(212,175,55,0.25)]">
            <span className="font-serif text-4xl sm:text-5xl font-extrabold tracking-tight text-white select-none">
              {brandPrefix}
              <span className="text-[#d4af37]">.</span>
            </span>
          </div>
        </div>

        {/* Brand Tagline */}
        <p className="text-[10px] sm:text-xs tracking-[0.45em] text-[#e7c36b] uppercase font-semibold">
          {tagline}
        </p>

        {/* Liquid Shimmer Progress Track */}
        <div className="w-44 h-[3px] rounded-full bg-white/10 overflow-hidden mt-5">
          <div className="h-full w-full origin-left bg-gradient-to-r from-[#d4af37] via-[#f1d18a] to-emerald-400 animate-[loaderBar_1.5s_ease-in-out_forwards]" />
        </div>
      </div>
    </div>
  );
}