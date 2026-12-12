import React from 'react';
import { ShoppingBag, Star, ArrowUpRight } from 'lucide-react';

export default function ProductCard({
  product,
  onSelectProduct,
  onAddToCart,
}) {
  if (!product) return null;

  const {
    name,
    title,
    price,
    originalPrice,
    mrp,
    image,
    images,
    rating = 4.5,
    reviews = 0,
    reviewsCount,
    category,
    badge,
  } = product;

  const productName = name || title || 'DC. Fashion';
  const productImage = image || images?.[0] || '';
  const comparePrice = Number(originalPrice ?? mrp ?? 0);
  const reviewTotal = reviews || reviewsCount || 0;

  const discount =
    comparePrice > Number(price) && comparePrice > 0
      ? Math.round(((comparePrice - Number(price)) / comparePrice) * 100)
      : 0;

  const handleSelect = () => {
    onSelectProduct?.(product);
  };

  const handleAddToCart = (event) => {
    event.stopPropagation();
    onAddToCart?.(product);
  };

  return (
    <article
      onClick={handleSelect}
      className="liquid-card group cursor-pointer rounded-[28px] overflow-hidden flex flex-col justify-between"
    >
      {/* Product Image */}
      <div className="relative aspect-[3/4] overflow-hidden">
        {productImage ? (
          <img
            src={productImage}
            alt={productName}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/35 text-sm">
            Image unavailable
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />

        {/* Discount Badge */}
        {discount > 0 && (
          <span className="liquid-emerald absolute top-4 left-4 text-emerald-200 text-[10px] font-bold tracking-wider px-3 py-1.5 rounded-full">
            {discount}% OFF
          </span>
        )}

        {/* Custom Badge */}
        {badge && (
          <span className="liquid-gold absolute top-4 right-14 text-[#e7c36b] text-[10px] tracking-widest px-3 py-1.5 rounded-full font-semibold">
            {badge}
          </span>
        )}

        {/* Quick Add Button */}
        <button
          type="button"
          onClick={handleAddToCart}
          className="absolute bottom-4 left-4 right-4 rounded-2xl
            flex items-center justify-center gap-2
            bg-gradient-to-r from-[#c59b42] to-[#f1d18a] text-black py-3
            text-xs font-bold tracking-widest shadow-lg
            opacity-0 translate-y-3
            group-hover:opacity-100 group-hover:translate-y-0
            transition-all duration-300
            hover:brightness-110 cursor-pointer"
        >
          <ShoppingBag size={16} />
          QUICK ADD
        </button>

        {/* View Details Icon */}
        <div className="liquid-glass absolute top-4 right-4 w-9 h-9 rounded-full text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <ArrowUpRight size={18} />
        </div>
      </div>

      {/* Product Information */}
      <div className="p-5 space-y-3">
        {category && (
          <p className="text-[#d4af37] text-[10px] tracking-[0.22em] uppercase font-semibold">
            {category}
          </p>
        )}

        <h3 className="text-white text-sm md:text-base font-medium tracking-wide truncate group-hover:text-[#e7c36b] transition-colors">
          {productName}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-[#d4af37]">
            <Star size={13} fill="currentColor" />
            <span className="text-xs text-white font-semibold">{rating}</span>
          </div>

          {reviewTotal > 0 && (
            <span className="text-white/45 text-xs">
              ({reviewTotal} reviews)
            </span>
          )}
        </div>

        {/* Price */}
        <div className="flex items-center gap-3 flex-wrap pt-2 border-t border-white/10">
          <span className="text-[#e7c36b] font-bold">
            ₹{Number(price || 0).toLocaleString('en-IN')}
          </span>

          {discount > 0 && (
            <span className="text-white/40 text-xs line-through">
              ₹{comparePrice.toLocaleString('en-IN')}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}