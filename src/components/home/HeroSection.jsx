import React, { useState, useEffect } from 'react';
import {
  Truck,
  RotateCcw,
  BadgeCheck,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Tag
} from 'lucide-react';
import { getBanners } from '../../utils/storeApi';

const defaultSlides = [
  {
    tag: 'NEW COLLECTION 2026',
    first: 'PREMIUM',
    gold: 'PRINTED',
    last: 'T-SHIRTS',
    description: 'Unique designs. Superior comfort. Made for every vibe.',
    image: '/background/Golden Arch Classical T-Shirt Display-1.png'
  },
  {
    tag: 'LIMITED EDITION',
    first: 'EXPRESS',
    gold: 'STYLE',
    last: 'WITH PRINTS',
    description: 'Discover exclusive graphic prints made for you.',
    image: '/background/Golden Brushstroke Statue Tee-4.png'
  },
  {
    tag: 'SIGNATURE SERIES',
    first: 'STYLE',
    gold: 'BEYOND',
    last: 'ORDINARY',
    description: 'Premium streetwear. Unmatched everyday comfort.',
    image: '/background/Luxury Marble Portrait T-Shirt-3.png'
  }
];

export default function HeroSection({ onNavigate, storeSettings }) {
  const [slides, setSlides] = useState(defaultSlides);
  const [currentSlide, setCurrentSlide] = useState(0);

  const freeShippingLimit = Number(storeSettings?.freeShippingThreshold ?? 999);
  const brandPrefix =
    (storeSettings?.storeName || 'DC').trim().replace(/\.+$/, '') || 'DC';

  useEffect(() => {
    let active = true;

    const loadLiveBanners = async () => {
      try {
        const data = await getBanners();
        const activeBanners = (Array.isArray(data) ? data : []).filter(
          (b) => b.active !== false && b.image
        );

        if (active && activeBanners.length > 0) {
          setSlides(activeBanners);
          setCurrentSlide(0);
        }
      } catch (err) {
        console.warn('Using default hero slides:', err);
      }
    };

    loadLiveBanners();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [slides.length]);

  const slide = slides[currentSlide] || defaultSlides[0];

  return (
    <section className="relative min-h-[680px] lg:min-h-[660px] overflow-hidden pt-[62px]">
      {/* Flowing liquid caustics & color pools */}
      <div
        aria-hidden="true"
        className="liquid-float absolute -top-24 -left-20 w-[420px] h-[420px] rounded-[46%_54%_62%_38%/42%_38%_62%_58%] bg-gradient-to-br from-[#d4af37]/20 via-[#f1d18a]/10 to-transparent blur-3xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="liquid-float absolute top-24 right-[16%] w-[340px] h-[340px] rounded-[58%_42%_37%_63%/52%_60%_40%_48%] bg-gradient-to-tr from-emerald-400/14 via-[#0b3b2c]/22 to-transparent blur-3xl pointer-events-none"
      />

      {/* Full-bleed Hero Photography on Right with Seamless Blend */}
      <div className="absolute inset-y-0 right-0 w-full lg:w-[62%] pointer-events-none">
        <img
          key={slide.image}
          src={slide.image}
          alt={`${brandPrefix} premium printed T-shirt`}
          className="w-full h-full object-cover object-center opacity-100 transition-all duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050605] via-[#050605]/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050605]/75 via-transparent to-black/20" />
      </div>

      {/* Left and Right Fluid Slider Arrows */}
      {slides.length > 1 && (
        <>
          <div className="absolute left-3 lg:left-7 top-1/2 -translate-y-1/2 z-20">
            <button
              onClick={() =>
                setCurrentSlide((prev) =>
                  prev === 0 ? slides.length - 1 : prev - 1
                )
              }
              aria-label="Previous slide"
              className="liquid-glass w-11 h-11 rounded-[18px_12px_20px_14px]
                hover:border-[#d4af37] hover:text-[#d4af37]
                flex items-center justify-center transition-all cursor-pointer"
            >
              <ChevronLeft size={21} />
            </button>
          </div>

          <div className="absolute right-3 lg:right-7 top-1/2 -translate-y-1/2 z-20">
            <button
              onClick={() =>
                setCurrentSlide((prev) => (prev + 1) % slides.length)
              }
              aria-label="Next slide"
              className="liquid-glass w-11 h-11 rounded-[12px_20px_14px_18px]
                hover:border-[#d4af37] hover:text-[#d4af37]
                flex items-center justify-center transition-all cursor-pointer"
            >
              <ChevronRight size={21} />
            </button>
          </div>
        </>
      )}

      {/* Liquid Glass Hero Content */}
      <div className="relative z-10 max-w-[1450px] mx-auto min-h-[540px] px-5 sm:px-10 md:px-14 lg:px-20 flex items-center py-10">
        <div
          key={currentSlide}
          className="liquid-glass hero-content max-w-[620px] w-full p-7 sm:p-9 md:p-10
            rounded-[38px_24px_46px_28px/32px_44px_24px_40px]"
        >
          <span className="liquid-emerald inline-block text-[#e7c36b] tracking-[0.32em] text-[11px] md:text-xs px-4 py-1.5 rounded-full mb-5 font-semibold uppercase">
            {slide.tag}
          </span>

          <h1 className="text-white text-[40px] sm:text-[52px] lg:text-[58px] leading-[1.03] font-black italic tracking-tight">
            {slide.first}
            {slide.gold && (
              <span className="text-gold-foil"> {slide.gold}</span>
            )}
            <br />
            {slide.last}
          </h1>

          <div className="w-24 h-[3px] rounded-full bg-gradient-to-r from-[#d4af37] via-[#f1d18a] to-emerald-400 mt-6 mb-4" />

          <p className="text-white/75 text-sm md:text-base leading-relaxed max-w-[490px]">
            {slide.description}
          </p>

          {/* Optional Promo Code Pill from Admin Banners & Offers */}
          {(slide.promoCode || slide.discountText) && (
            <div className="liquid-gold inline-flex items-center gap-2.5 mt-5 px-4 py-2 rounded-2xl">
              <Tag size={15} className="text-emerald-300" />
              <span className="text-xs text-white font-medium">
                {slide.discountText || 'Exclusive Offer'}
              </span>
              {slide.promoCode && (
                <span className="px-2.5 py-0.5 bg-gradient-to-r from-[#d4af37] to-[#f1d18a] text-black text-[11px] font-extrabold tracking-widest rounded-full">
                  {slide.promoCode}
                </span>
              )}
            </div>
          )}

          {/* Fluid Action Buttons */}
          <div className="flex flex-wrap gap-4 mt-7">
            <button
              onClick={() => onNavigate('collections', 'ALL')}
              className="px-8 py-3.5 rounded-[20px_12px_22px_14px]
                bg-gradient-to-r from-[#c59b42] via-[#e7c36b] to-[#f1d18a]
                text-black font-bold text-sm
                flex items-center gap-3 shadow-[0_12px_30px_rgba(212,175,55,0.28)]
                hover:brightness-110 transition-all cursor-pointer"
            >
              Shop Now
              <ArrowRight size={18} />
            </button>

            <button
              onClick={() => onNavigate('collections', 'ALL')}
              className="liquid-gold px-7 py-3.5 rounded-[14px_22px_12px_20px]
                text-white font-semibold text-sm
                hover:bg-[#d4af37] hover:text-black
                transition-all cursor-pointer"
            >
              Explore Collections
            </button>
          </div>

          {/* Liquid Benefit Capsules */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-8 pt-6 border-t border-white/10">
            <div className="liquid-input px-3.5 py-2.5 rounded-2xl flex items-center gap-2.5">
              <Truck className="text-[#d4af37] shrink-0" size={21} />
              <div>
                <p className="text-white text-xs font-semibold">Free Shipping</p>
                <p className="text-white/60 text-[11px]">
                  Over ₹{freeShippingLimit.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            <div className="liquid-input px-3.5 py-2.5 rounded-2xl flex items-center gap-2.5">
              <RotateCcw className="text-[#d4af37] shrink-0" size={21} />
              <div>
                <p className="text-white text-xs font-semibold">Easy</p>
                <p className="text-white/60 text-[11px]">Returns</p>
              </div>
            </div>

            <div className="liquid-emerald px-3.5 py-2.5 rounded-2xl flex items-center gap-2.5">
              <BadgeCheck className="text-emerald-300 shrink-0" size={21} />
              <div>
                <p className="text-white text-xs font-semibold">Quality</p>
                <p className="text-emerald-200/80 text-[11px]">Print</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Centered Liquid Pill Indicators */}
      {slides.length > 1 && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20">
          <div className="liquid-glass inline-flex items-center gap-2.5 px-4 py-2 rounded-full">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                aria-label={`Slide ${index + 1}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  currentSlide === index
                    ? 'w-7 bg-gradient-to-r from-[#e7c36b] to-emerald-300'
                    : 'w-2 bg-white/35 hover:bg-white/65'
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}