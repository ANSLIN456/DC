import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function BrandStory({ onNavigate, storeSettings }) {
  const brandPrefix =
    (storeSettings?.storeName || 'DC').trim().replace(/\.+$/, '') || 'DC';

  return (
    <section className="px-5 md:px-12 lg:px-16 py-24 md:py-32">
      <div className="glass-panel max-w-[1300px] mx-auto p-6 sm:p-10 lg:p-14 rounded-3xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="glass-gold relative h-[380px] md:h-[500px] overflow-hidden rounded-2xl">
          <img
            src="https://images.unsplash.com/photo-1523398002811-999ca8dec234?q=85&w=1200"
            alt={`${brandPrefix} fashion collection`}
            className="w-full h-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

          <div className="glass-panel absolute bottom-6 left-6 px-4 py-2 rounded-xl">
            <span className="text-[#e7c36b] tracking-[0.3em] text-xs font-semibold">
              {brandPrefix}. LUXURY COLLECTION
            </span>
          </div>
        </div>

        <div className="space-y-7">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full glass-gold text-[#d4af37]">
            <Sparkles size={16} />
            <span className="text-xs tracking-[0.28em] font-semibold">
              OUR BRAND STORY
            </span>
          </div>

          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-white">
            MORE THAN
            <br />
            JUST <span className="text-gold-foil">FASHION.</span>
          </h2>

          <div className="w-20 h-[2px] bg-[#d4af37]" />

          <p className="text-white/70 leading-8 text-base">
            At {brandPrefix}., we believe style is a form of self-expression.
            Our collections combine modern streetwear aesthetics,
            premium comfort and distinctive graphic designs.
            Every piece is created to make your everyday style stand out.
          </p>

          <button
            onClick={() => onNavigate('about')}
            className="glass-gold inline-flex items-center gap-4 px-8 py-4 rounded-xl text-[#e7c36b] hover:bg-[#d4af37] hover:text-black transition-all font-semibold text-sm"
          >
            DISCOVER OUR STORY
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}