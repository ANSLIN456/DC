import React, { useEffect, useMemo, useState } from 'react';
import { Box, Loader2, Star } from 'lucide-react';
import { getProducts } from '../utils/productApi';
import ProductFilter from '../components/products/ProductFilter';

export default function Collections({
  initialCategory = 'ALL',
  onSelectProduct,
  storeSettings
}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('default');

  const brandPrefix =
    (storeSettings?.storeName || 'DC').trim().replace(/\.+$/, '') || 'DC';

  useEffect(() => {
    setSelectedCategory(initialCategory || 'ALL');
  }, [initialCategory]);

  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getProducts();
        if (active) {
          setProducts(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load products.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const base = ['ALL', 'OVERSIZED', 'CLASSIC', 'GRAPHIC', 'ANIME', 'NEW ARRIVALS'];
    const dynamic = products
      .map((item) => (item.category || '').trim().toUpperCase())
      .filter(Boolean);

    return Array.from(new Set([...base, ...dynamic]));
  }, [products]);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== 'ALL') {
      list = list.filter(
        (item) => (item.category || '').trim().toUpperCase() === selectedCategory
      );
    }

    if (searchTerm.trim()) {
      const query = searchTerm.trim().toLowerCase();
      list = list.filter(
        (item) =>
          (item.name || '').toLowerCase().includes(query) ||
          (item.description || '').toLowerCase().includes(query) ||
          (item.category || '').toLowerCase().includes(query)
      );
    }

    if (sortBy === 'price-low') {
      list.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (sortBy === 'price-high') {
      list.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    } else if (sortBy === 'name') {
      list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    } else if (sortBy === 'rating') {
      list.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    }

    return list;
  }, [products, selectedCategory, searchTerm, sortBy]);

  return (
    <div className="pt-32 pb-24 px-6 lg:px-16 text-white min-h-screen">
      <div className="max-w-7xl mx-auto space-y-12">

        {/* Heading */}
        <div className="liquid-glass rounded-[32px] px-6 py-10 text-center space-y-4">
          <p className="text-[10px] tracking-[0.5em] text-[#d4af37] uppercase font-semibold">
            {brandPrefix}. Atelier • Discover Your Style
          </p>

          <h1 className="font-serif text-4xl md:text-5xl font-extrabold tracking-[0.18em] uppercase text-white">
            Curated <span className="text-[#d4af37]">Collections</span>
          </h1>

          <div className="w-20 h-px bg-gradient-to-r from-transparent via-[#d4af37] to-transparent mx-auto" />

          <p className="text-sm text-white/65 max-w-xl mx-auto">
            Click any piece to view complete pricing, size chart, and interactive 3D View.
          </p>
        </div>

        {/* Search, Sort & Category Filters */}
        <div className="liquid-glass rounded-3xl p-4 sm:p-5">
          <ProductFilter
            categories={categories}
            activeCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            sortBy={sortBy}
            onSortChange={setSortBy}
            onClearFilters={() => {
              setSelectedCategory('ALL');
              setSearchTerm('');
              setSortBy('default');
            }}
          />
        </div>

        {/* Loading State */}
        {loading && (
          <div className="liquid-glass rounded-3xl text-center py-20 space-y-3">
            <Loader2 className="w-8 h-8 text-[#d4af37] animate-spin mx-auto" />
            <p className="text-white/60 text-xs tracking-widest uppercase">
              Loading Products...
            </p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="liquid-glass rounded-3xl text-center py-16">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Products Grid */}
        {!loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {filteredProducts.map((product) => {
              const price = Number(product.price || 0);
              const mrp = Number(product.mrp || 0);
              const inStock = Number(product.stock ?? 1) > 0;

              return (
                <div
                  key={product.id}
                  onClick={() => onSelectProduct?.(product)}
                  className="liquid-card group rounded-[28px] overflow-hidden flex flex-col justify-between cursor-pointer"
                >
                  {/* Product Image */}
                  <div className="relative h-[340px] overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />

                    {product.category && (
                      <span className="liquid-gold absolute top-4 left-4 text-[#e7c36b] text-[10px] font-bold tracking-widest px-3 py-1 rounded-full uppercase">
                        {product.category}
                      </span>
                    )}

                    <span className="liquid-emerald absolute top-4 right-4 text-emerald-200 text-[10px] font-bold px-3 py-1 rounded-full flex items-center space-x-1">
                      <Box className="w-3 h-3 text-emerald-300" />
                      <span>3D</span>
                    </span>

                    <span
                      className={`absolute bottom-3 left-4 text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${
                        inStock
                          ? 'liquid-emerald text-emerald-300'
                          : 'bg-red-950/70 border border-red-700/50 text-red-300'
                      }`}
                    >
                      {inStock ? 'In Stock' : 'Sold Out'}
                    </span>
                  </div>

                  {/* Product Details */}
                  <div className="p-6 space-y-3">
                    <div className="flex items-center space-x-1 text-[#d4af37]">
                      <Star className="w-3.5 h-3.5 fill-[#d4af37]" />
                      <span className="text-xs font-bold text-white">
                        {product.rating || 4.8}
                      </span>
                      <span className="text-[11px] text-white/45">
                        ({product.reviewsCount || 0})
                      </span>
                    </div>

                    <h3 className="text-white font-semibold text-sm tracking-wide group-hover:text-[#e7c36b] transition-colors">
                      {product.name}
                    </h3>

                    <div className="flex items-center justify-between pt-3 border-t border-white/10">
                      <div>
                        <span className="text-white font-extrabold tracking-wider text-base">
                          ₹{price.toLocaleString('en-IN')}
                        </span>

                        {mrp > price && (
                          <span className="text-xs text-white/45 line-through ml-2">
                            ₹{mrp.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>

                      <span className="liquid-gold px-4 py-2 rounded-xl text-[#e7c36b] text-[10px] font-bold tracking-wider uppercase group-hover:bg-[#d4af37] group-hover:text-black transition-all">
                        Inspect / 3D
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredProducts.length === 0 && (
          <div className="liquid-glass rounded-3xl text-center py-20">
            <p className="text-white/60 tracking-widest">
              NO PRODUCTS FOUND
            </p>
          </div>
        )}

      </div>
    </div>
  );
}