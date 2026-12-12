import React from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';

export default function ProductFilter({
  categories = ['ALL'],
  activeCategory = 'ALL',
  onCategoryChange,
  searchTerm = '',
  onSearchChange,
  sortBy = 'default',
  onSortChange,
  onClearFilters,
}) {
  const hasActiveFilters =
    activeCategory !== 'ALL' ||
    searchTerm.trim() !== '' ||
    sortBy !== 'default';

  return (
    <section className="w-full space-y-5">
      {/* Search and Sort */}
      <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
        {/* Search */}
        <div className="relative w-full md:max-w-md">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#d4af37]"
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(event) => onSearchChange?.(event.target.value)}
            placeholder="Search products..."
            className="liquid-input w-full pl-12 pr-10 py-3 text-sm placeholder:text-white/40"
          />

          {searchTerm && (
            <button
              type="button"
              onClick={() => onSearchChange?.('')}
              aria-label="Clear search"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-[#d4af37] cursor-pointer"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Sort */}
        <div className="flex items-center gap-3">
          <SlidersHorizontal size={17} className="text-emerald-300" />

          <label
            htmlFor="product-sort"
            className="text-white/65 text-xs tracking-wider uppercase"
          >
            SORT BY
          </label>

          <select
            id="product-sort"
            value={sortBy}
            onChange={(event) => onSortChange?.(event.target.value)}
            className="bg-[#0c0f0d]/95 border border-white/15 focus:border-[#d4af37] text-white rounded-[14px] px-4 py-3 text-sm outline-none transition-colors cursor-pointer"
          >
            <option value="default" className="bg-[#0c0f0d] text-white">
              Featured
            </option>
            <option value="price-low" className="bg-[#0c0f0d] text-white">
              Price: Low to High
            </option>
            <option value="price-high" className="bg-[#0c0f0d] text-white">
              Price: High to Low
            </option>
            <option value="name" className="bg-[#0c0f0d] text-white">
              Name: A to Z
            </option>
            <option value="rating" className="bg-[#0c0f0d] text-white">
              Top Rated
            </option>
          </select>
        </div>
      </div>

      {/* Categories */}
      <div className="flex flex-wrap items-center gap-2.5">
        {categories.map((category) => {
          const isActive = activeCategory === category;

          return (
            <button
              key={category}
              type="button"
              onClick={() => onCategoryChange?.(category)}
              className={`px-5 py-2.5 rounded-full text-xs font-semibold tracking-widest transition-all duration-300 cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-[#c59b42] via-[#e7c36b] to-[#f1d18a] text-black shadow-[0_6px_20px_rgba(212,175,55,0.28)]'
                  : 'liquid-input text-white/70 hover:border-[#d4af37] hover:text-[#e7c36b]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Clear Filters */}
      {hasActiveFilters && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onClearFilters?.()}
            className="liquid-emerald inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs text-emerald-200 hover:text-white transition-colors cursor-pointer"
          >
            <X size={14} />
            CLEAR ALL FILTERS
          </button>
        </div>
      )}
    </section>
  );
}