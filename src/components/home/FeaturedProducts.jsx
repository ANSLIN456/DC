import React, { useEffect, useState } from 'react';
import { ArrowRight, Star, ShoppingBag } from 'lucide-react';
import { getProducts } from '../../utils/productApi';

const fallbackProducts = [
  {
    id: 1,
    name: 'Oversized Graphic Tee',
    category: 'OVERSIZED',
    price: 1299,
    rating: 4.9,
    reviewsCount: 418,
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=85&w=800'
  },
  {
    id: 2,
    name: 'Classic Essential Tee',
    category: 'CLASSIC',
    price: 999,
    rating: 4.8,
    reviewsCount: 289,
    image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=85&w=800'
  },
  {
    id: 3,
    name: 'Premium Graphic Tee',
    category: 'GRAPHIC',
    price: 1199,
    rating: 4.9,
    reviewsCount: 512,
    image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=85&w=800'
  },
  {
    id: 4,
    name: 'Anime Edition Tee',
    category: 'ANIME',
    price: 1399,
    rating: 4.9,
    reviewsCount: 640,
    image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=85&w=800'
  }
];

export default function FeaturedProducts({ onNavigate, onSelectProduct }) {
  const [products, setProducts] = useState(fallbackProducts);

  const collections = [
    {
      id: 1,
      title: 'OVERSIZED',
      image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=85&w=700'
    },
    {
      id: 2,
      title: 'CLASSIC',
      image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=85&w=700'
    },
    {
      id: 3,
      title: 'GRAPHIC',
      image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=85&w=700'
    },
    {
      id: 4,
      title: 'ANIME',
      image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=85&w=700'
    }
  ];

  useEffect(() => {
    let active = true;

    const loadBestSellers = async () => {
      try {
        const liveProducts = await getProducts();
        if (active && Array.isArray(liveProducts) && liveProducts.length > 0) {
          setProducts(liveProducts.slice(0, 4));
        }
      } catch (err) {
        console.warn('Using fallback best sellers:', err);
      }
    };

    loadBestSellers();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="text-white">
      {/* EXPLORE COLLECTIONS */}
      <section className="px-5 md:px-12 lg:px-16 pt-20 pb-24 border-t border-white/10">
        <div className="max-w-[1450px] mx-auto">
          <div className="text-center mb-14">
            <div className="flex items-center justify-center gap-6">
              <div className="w-20 h-px bg-gradient-to-r from-transparent to-[#d4af37]" />

              <h2 className="text-2xl md:text-4xl font-bold">
                EXPLORE <span className="text-gold-foil">COLLECTIONS</span>
              </h2>

              <div className="w-20 h-px bg-gradient-to-l from-transparent to-[#d4af37]" />
            </div>

            <p className="text-white/50 mt-4 tracking-wide">
              Find your perfect style
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {collections.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate('collections', item.title)}
                className="glass-card group relative h-[220px] md:h-[260px] overflow-hidden rounded-2xl"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                <div className="glass-panel absolute bottom-4 left-4 right-4 px-4 py-3 rounded-xl flex justify-between items-center">
                  <span className="font-bold tracking-wider text-sm">
                    {item.title}
                  </span>

                  <ArrowRight
                    size={18}
                    className="text-[#d4af37] group-hover:translate-x-1.5 transition-transform"
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="relative px-5 md:px-12 lg:px-16 py-24 border-y border-white/10">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_50%,rgba(212,175,55,0.08),transparent_65%)]" />

        <div className="relative z-10 max-w-[1450px] mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-5 mb-14">
            <div>
              <p className="text-[#d4af37] text-xs tracking-[0.3em] mb-3">
                CUSTOMER FAVOURITES
              </p>

              <h2 className="text-3xl md:text-4xl font-bold">
                BEST <span className="text-gold-foil">SELLERS</span>
              </h2>

              <p className="text-white/50 mt-3">
                Explore our most loved T-shirt designs
              </p>
            </div>

            <button
              onClick={() => onNavigate('collections', 'ALL')}
              className="glass-gold px-7 py-3 rounded-xl text-sm text-[#e7c36b] font-semibold hover:bg-[#d4af37] hover:text-black transition-all"
            >
              VIEW ALL PRODUCTS →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
            {products.map((product) => {
              const numericPrice =
                Number(String(product.price ?? 0).replace(/[₹,\s]/g, '')) || 0;

              return (
                <div
                  key={product.id}
                  onClick={() => onSelectProduct?.(product)}
                  className="glass-card group cursor-pointer rounded-2xl overflow-hidden flex flex-col"
                >
                  <div className="relative h-[320px] overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />

                    <span className="glass-gold absolute top-4 left-4 text-[#e7c36b] px-3 py-1 rounded-full text-[10px] tracking-widest font-semibold">
                      {product.category}
                    </span>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectProduct?.(product);
                      }}
                      className="absolute bottom-4 left-4 right-4 py-3 rounded-xl
                        bg-[#d4af37]/95 backdrop-blur-md text-black font-bold
                        text-xs tracking-wider uppercase shadow-lg
                        opacity-0 translate-y-3
                        group-hover:opacity-100 group-hover:translate-y-0
                        transition-all duration-300"
                    >
                      <ShoppingBag size={15} className="inline mr-2" />
                      VIEW PRODUCT
                    </button>
                  </div>

                  <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-sm mb-2">
                        <Star size={14} fill="#d4af37" stroke="#d4af37" />
                        <span className="text-white">{product.rating || 4.8}</span>
                        <span className="text-white/40">
                          ({product.reviewsCount || 0} reviews)
                        </span>
                      </div>

                      <h3 className="font-semibold text-white group-hover:text-[#e7c36b] transition-colors">
                        {product.name}
                      </h3>
                    </div>

                    <div className="flex justify-between items-center border-t border-white/10 pt-4">
                      <span className="text-[#e7c36b] text-lg font-bold">
                        ₹{numericPrice.toLocaleString('en-IN')}
                      </span>

                      <ArrowRight size={18} className="text-[#d4af37]" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}