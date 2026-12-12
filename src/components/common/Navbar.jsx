import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  UserRound,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  Package,
  LogOut,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar({
  currentPage = 'home',
  cartCount = 0,
  isAdmin = false,
  storeSettings = null,
  onOpenCart,
  onNavigate,
  onLogout
}) {
  const { currentUser } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const navRef = useRef(null);

  const brandPrefix =
    (storeSettings?.storeName || 'DC').trim().replace(/\.+$/, '') || 'DC';

  const [activeNav, setActiveNav] = useState(() => {
    if (currentPage === 'products' || currentPage === 'product-detail') {
      return 'shop';
    }
    return currentPage;
  });

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'shop', label: 'Shop', dropdown: true },
    { id: 'collections', label: 'Collections' },
    { id: 'about', label: 'About' },
    ...(currentUser ? [{ id: 'my-orders', label: 'My Orders' }] : []),
  ];

  useEffect(() => {
    if (currentPage === 'products' || currentPage === 'product-detail') {
      setActiveNav('shop');
    } else {
      setActiveNav(currentPage);
    }
  }, [currentPage]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setShopOpen(false);
        setAccountOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navigate = (page, category = 'ALL') => {
    if (page === 'products' || page === 'product-detail') {
      setActiveNav('shop');
    } else {
      setActiveNav(page);
    }

    onNavigate?.(page, category);
    setMobileOpen(false);
    setShopOpen(false);
    setAccountOpen(false);
  };

  const handleShopClick = () => {
    setActiveNav('shop');
    setAccountOpen(false);
    setShopOpen((prev) => !prev);
  };

  const handleAccountClick = () => {
    if (!currentUser) {
      navigate('login');
      return;
    }
    setShopOpen(false);
    setAccountOpen((prev) => !prev);
  };

  const shopCategories = [
    { label: 'All Products', value: 'ALL' },
    { label: 'Oversized', value: 'OVERSIZED' },
    { label: 'Classic', value: 'CLASSIC' },
    { label: 'Graphic', value: 'GRAPHIC' },
    { label: 'Anime', value: 'ANIME' }
  ];

  return (
    <nav
      ref={navRef}
      className="liquid-nav fixed top-0 left-0 w-full z-50 h-[62px]"
    >
      <div className="max-w-[1450px] mx-auto h-full px-5 md:px-10 lg:px-16 flex items-center justify-between">
        <button
          onClick={() => navigate('home')}
          className="text-[27px] md:text-[30px] font-extrabold tracking-tight text-white"
        >
          {brandPrefix}<span className="text-[#d4af37]">.</span>
        </button>

        <div className="hidden md:flex items-center gap-10 h-full">
          {navItems.map((item) => {
            const active = activeNav === item.id;

            return (
              <div
                key={item.id}
                className="relative h-full flex items-center"
              >
                <button
                  onClick={() => {
                    if (item.dropdown) {
                      handleShopClick();
                    } else {
                      navigate(item.id, 'ALL');
                    }
                  }}
                  className={`relative flex items-center gap-1.5 h-full text-[15px] transition-colors ${
                    active
                      ? 'text-[#e7c36b]'
                      : 'text-white/90 hover:text-[#d4af37]'
                  }`}
                >
                  {item.label}

                  {item.dropdown && (
                    <ChevronDown
                      size={14}
                      className={`transition-transform duration-300 ${
                        shopOpen ? 'rotate-180' : ''
                      }`}
                    />
                  )}

                  <span
                    className={`absolute bottom-0 left-0 w-full h-[2px]
                      bg-gradient-to-r from-[#d4af37] via-[#f1d18a] to-emerald-400
                      transition-transform duration-300 origin-left ${
                        active ? 'scale-x-100' : 'scale-x-0'
                      }`}
                  />
                </button>

                {item.dropdown && shopOpen && (
                  <div className="liquid-gold absolute top-[66px] left-0 w-52 rounded-2xl py-2 overflow-hidden">
                    {shopCategories.map((cat) => (
                      <button
                        key={cat.value}
                        onClick={() => navigate('collections', cat.value)}
                        className="block w-full text-left px-5 py-3 text-sm text-white/85 hover:bg-[#d4af37] hover:text-black transition-colors"
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-5 md:gap-7 text-white">
          <button
            onClick={() => navigate('collections', 'ALL')}
            aria-label="Search"
            title="Search Collections"
            className="hover:text-[#d4af37] transition-colors"
          >
            <Search size={22} strokeWidth={1.7} />
          </button>

          <div className="relative">
            <button
              onClick={handleAccountClick}
              aria-label="Account"
              title={currentUser ? currentUser.email : 'Sign In'}
              className={`flex items-center gap-1 hover:text-[#d4af37] transition-colors ${
                currentUser ? 'text-[#d4af37]' : ''
              }`}
            >
              <UserRound size={22} strokeWidth={1.7} />
            </button>

            {currentUser && accountOpen && (
              <div className="liquid-gold absolute right-0 mt-4 w-64 rounded-2xl py-2 z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-white/10">
                  <p className="text-xs font-semibold text-white truncate">
                    {currentUser.displayName || `${brandPrefix}. Member`}
                  </p>
                  <p className="text-[11px] text-white/60 truncate mt-0.5">
                    {currentUser.email}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('my-orders')}
                  className="w-full flex items-center gap-3 px-4 py-3 text-xs text-white/85 hover:bg-white/10 hover:text-[#d4af37] transition"
                >
                  <Package size={15} />
                  My Orders
                </button>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => navigate('admin')}
                    className="w-full flex items-center gap-3 px-4 py-3 text-xs text-emerald-300 hover:bg-emerald-500/10 transition"
                  >
                    <ShieldCheck size={15} />
                    Admin Dashboard
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    onLogout?.();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-xs text-red-400 hover:bg-red-500/10 border-t border-white/10 transition"
                >
                  <LogOut size={15} />
                  Sign Out
                </button>
              </div>
            )}
          </div>

          <button
            onClick={onOpenCart}
            aria-label="Shopping bag"
            className="relative hover:text-[#d4af37] transition-colors"
          >
            <ShoppingBag size={22} strokeWidth={1.7} />

            <span className="liquid-emerald absolute -top-2 -right-3 min-w-[19px] h-[19px] px-1 rounded-full text-emerald-200 text-[10px] font-bold flex items-center justify-center">
              {cartCount}
            </span>
          </button>

          <button
            className="md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="liquid-glass md:hidden border-t border-white/10 px-6 py-5 space-y-5">
          {navItems.map((item) => (
            <div key={item.id}>
              <button
                onClick={() => {
                  if (item.dropdown) {
                    handleShopClick();
                  } else {
                    navigate(item.id, 'ALL');
                  }
                }}
                className={`flex items-center justify-between w-full text-left text-sm transition-colors ${
                  activeNav === item.id
                    ? 'text-[#d4af37]'
                    : 'text-white hover:text-[#d4af37]'
                }`}
              >
                {item.label}

                {item.dropdown && (
                  <ChevronDown
                    size={15}
                    className={shopOpen ? 'rotate-180' : ''}
                  />
                )}
              </button>

              {item.dropdown && shopOpen && (
                <div className="pl-5 pt-4 space-y-4">
                  {shopCategories.map((cat) => (
                    <button
                      key={cat.value}
                      onClick={() => navigate('collections', cat.value)}
                      className="block text-sm text-white/65 hover:text-[#d4af37]"
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {currentUser && (
            <div className="pt-4 border-t border-white/10 space-y-3">
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="block text-sm text-emerald-300"
                >
                  Admin Dashboard
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onLogout?.();
                }}
                className="block text-sm text-red-400"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}