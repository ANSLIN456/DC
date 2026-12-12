import React, { useState, useEffect } from 'react';

import AdminDashboard from './pages/AdminDashboard';

import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import BrandLoader from './components/common/BrandLoader';
import Cart from './components/cart/CartDrawer';

import Home from './pages/Home';
import Collections from './pages/Collections';
import ProductDetails from './pages/ProductDetail';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import PaymentStatus from './pages/PaymentStatus';
import MyOrders from './pages/MyOrders';

import { AuthProvider, useAuth } from './context/AuthContext';
import { getIdTokenResult } from 'firebase/auth';
import { createOrder } from './utils/orderApi';
import { getStoreSettings } from './utils/storeApi';

const CART_STORAGE_KEY = 'dc_store_cart_v1';

function getBrandPrefix(settings) {
  const raw = (settings?.storeName || 'DC').trim();
  return raw.replace(/\.+$/, '') || 'DC';
}

function AppContent() {
  const {
    currentUser,
    loading: authLoading,
    logout
  } = useAuth();

  const [currentPage, setCurrentPage] = useState('home');
  const [collectionCategory, setCollectionCategory] = useState('ALL');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [storeSettings, setStoreSettings] = useState(null);
  const [showIntroLoader, setShowIntroLoader] = useState(true);

  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [checkoutRequested, setCheckoutRequested] = useState(false);
  const [paymentInfo, setPaymentInfo] = useState(null);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');

  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecking, setAdminChecking] = useState(true);

  const brandPrefix = getBrandPrefix(storeSettings);

  useEffect(() => {
    if (!storeSettings?.storeName && !storeSettings?.tagline) return;
    const prefix = getBrandPrefix(storeSettings);
    const tagline = storeSettings?.tagline || 'Bespoke Luxury Streetwear';
    document.title = `${prefix}. | ${tagline}`;
  }, [storeSettings]);

  useEffect(() => {
    let active = true;
    getStoreSettings()
      .then((data) => {
        if (active && data) {
          setStoreSettings(data);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (err) {
      console.warn('Unable to persist cart:', err);
    }
  }, [cartItems]);

  useEffect(() => {
    let cancelled = false;

    const verifyAdmin = async () => {
      setIsAdmin(false);

      if (!currentUser) {
        setAdminChecking(false);
        return;
      }

      setAdminChecking(true);

      try {
        const tokenResult = await getIdTokenResult(currentUser, true);
        if (!cancelled) {
          setIsAdmin(tokenResult.claims.admin === true);
        }
      } catch (error) {
        console.error('Admin verification failed:', error);
        if (!cancelled) {
          setIsAdmin(false);
        }
      } finally {
        if (!cancelled) {
          setAdminChecking(false);
        }
      }
    };

    verifyAdmin();

    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  const cartCount = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const navigateTo = (page, category) => {
    setOrderError('');

    if (category) {
      setCollectionCategory(category);
    } else if (page === 'collections' || page === 'products') {
      setCollectionCategory('ALL');
    }

    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
    navigateTo('product-detail');
  };

  const handleAddToCart = (productDetails) => {
    if (!productDetails) return;

    const normalizedItem = {
      ...productDetails,
      selectedSize: productDetails.selectedSize || productDetails.size || 'L',
      selectedColor: productDetails.selectedColor ||
        productDetails.color || { name: 'Obsidian Black', hex: '#141311' },
      quantity: Math.max(1, Number(productDetails.quantity || 1)),
    };

    setCartItems((previousItems) => {
      const existingIndex = previousItems.findIndex(
        (item) =>
          item.id === normalizedItem.id &&
          item.selectedSize === normalizedItem.selectedSize &&
          item.selectedColor?.name === normalizedItem.selectedColor?.name
      );

      if (existingIndex !== -1) {
        return previousItems.map((item, index) =>
          index === existingIndex
            ? {
                ...item,
                quantity: Number(item.quantity || 0) + normalizedItem.quantity,
              }
            : item
        );
      }

      return [...previousItems, normalizedItem];
    });

    alert(`Product added to your ${brandPrefix}. Bag!`);
  };

  const handleCheckoutRequest = () => {
    if (currentUser) {
      setCheckoutRequested(false);
      navigateTo('checkout');
    } else {
      setCheckoutRequested(true);
      navigateTo('login');
    }
  };

  const handleBuyNow = (productDetails) => {
    if (!productDetails) return;
    handleAddToCart(productDetails);
    handleCheckoutRequest();
  };

  const handleAuthSuccess = (user, adminClaim = false) => {
    const admin = adminClaim === true;
    setIsAdmin(admin);

    if (admin) {
      setCheckoutRequested(false);
      navigateTo('admin');
      return;
    }

    if (checkoutRequested) {
      setCheckoutRequested(false);
      navigateTo('checkout');
    } else {
      navigateTo('home');
    }
  };

  const handleUpdateQuantity = (index, newQuantity) => {
    if (newQuantity < 1) return;

    setCartItems((previousItems) =>
      previousItems.map((item, itemIndex) => {
        if (itemIndex !== index) return item;
        const stock = Number(item.stock);
        if (Number.isFinite(stock) && stock > 0) {
          return { ...item, quantity: Math.min(newQuantity, stock) };
        }
        return { ...item, quantity: newQuantity };
      })
    );
  };

  const handleRemoveItem = (index) => {
    setCartItems((previousItems) =>
      previousItems.filter((_, itemIndex) => itemIndex !== index)
    );
  };

  const handlePlaceOrder = async (order) => {
    try {
      setPlacingOrder(true);
      setOrderError('');

      const payload = {
        customer: order.customer,
        paymentMethod: order.paymentMethod,
        items: order.items.map((item) => ({
          productId: String(item.id),
          name: item.name,
          image: item.selectedImage || item.image || item.gallery?.[0] || '',
          price: Number(String(item.price ?? 0).replace(/[₹,\s]/g, '')) || 0,
          quantity: Number(item.quantity || 1),
          selectedSize: item.selectedSize || 'L',
          selectedColor: item.selectedColor || { name: 'Obsidian Black', hex: '#141311' },
        })),
      };

      const response = await createOrder(payload);
      const savedOrder = response.order || {};

      setPaymentInfo({
        orderId: savedOrder.orderId,
        total: savedOrder.total ?? order.total,
        paymentMethod:
          order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment',
        status: order.paymentMethod === 'cod' ? 'confirmed' : 'pending',
      });

      setCartItems([]);
      navigateTo('payment-status');
    } catch (error) {
      console.error('Order creation failed:', error);
      setOrderError(error.message || 'Unable to place your order. Please try again.');
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setIsAdmin(false);
      setCheckoutRequested(false);
      setSelectedProduct(null);
      navigateTo('home');
    } catch (error) {
      console.error('Logout failed:', error);
      alert('Unable to logout. Please try again.');
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <Home
            onNavigate={navigateTo}
            onSelectProduct={handleSelectProduct}
            storeSettings={storeSettings}
          />
        );

      case 'collections':
      case 'products':
        return (
          <Collections
            initialCategory={collectionCategory}
            onNavigate={navigateTo}
            onSelectProduct={handleSelectProduct}
            storeSettings={storeSettings}
          />
        );

      case 'product-detail':
        return (
          <ProductDetails
            product={selectedProduct}
            onBack={() => navigateTo('collections', collectionCategory)}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            storeSettings={storeSettings}
          />
        );

      case 'cart':
        return (
          <Cart
            cartItems={cartItems}
            storeSettings={storeSettings}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onContinueShopping={() => navigateTo('collections', 'ALL')}
            onCheckout={handleCheckoutRequest}
          />
        );

      case 'login':
        return (
          <Login
            onAuthSuccess={handleAuthSuccess}
            onBack={() => navigateTo('home')}
            storeSettings={storeSettings}
          />
        );

      case 'checkout':
        if (!currentUser) {
          return (
            <Login
              onAuthSuccess={handleAuthSuccess}
              onBack={() => navigateTo('cart')}
              storeSettings={storeSettings}
            />
          );
        }

        return (
          <Checkout
            cartItems={cartItems}
            storeSettings={storeSettings}
            onBackToCart={() => navigateTo('cart')}
            onPlaceOrder={handlePlaceOrder}
            submitting={placingOrder}
            submitError={orderError}
          />
        );

      case 'payment-status':
        return (
          <PaymentStatus
            status={paymentInfo?.status === 'confirmed' ? 'success' : paymentInfo?.status || 'pending'}
            orderId={paymentInfo?.orderId}
            amount={
              paymentInfo?.total ??
              paymentInfo?.totalAmount ??
              paymentInfo?.amount
            }
            paymentMethod={paymentInfo?.paymentMethod}
            storeSettings={storeSettings}
            onViewOrders={() => {
              setPaymentInfo(null);
              navigateTo('my-orders');
            }}
            onContinueShopping={() => {
              setPaymentInfo(null);
              navigateTo('collections', 'ALL');
            }}
            onRetry={() => navigateTo('checkout')}
          />
        );

      case 'my-orders':
        if (!currentUser) {
          return (
            <Login
              onAuthSuccess={handleAuthSuccess}
              onBack={() => navigateTo('home')}
              storeSettings={storeSettings}
            />
          );
        }

        return (
          <MyOrders
            storeSettings={storeSettings}
            onContinueShopping={() => navigateTo('collections', 'ALL')}
          />
        );

      case 'about':
        return (
          <div className="min-h-screen text-white pb-20">
            <section className="px-6 lg:px-16 pt-28 pb-16 text-center">
              <div className="liquid-glass max-w-4xl mx-auto p-10 md:p-14 rounded-[32px]">
                <p className="text-[#d4af37] text-xs tracking-[0.45em] uppercase mb-5">
                  Discover The {brandPrefix}. Experience
                </p>

                <h1 className="font-serif text-4xl md:text-6xl font-bold tracking-[0.12em] uppercase">
                  Beyond Fashion.
                  <br />
                  <span className="text-gold-foil">Define Yourself.</span>
                </h1>

                <div className="w-24 h-px bg-gradient-to-r from-transparent via-[#d4af37] to-transparent mx-auto my-7" />

                <p className="max-w-2xl mx-auto text-white/70 text-sm md:text-base leading-8">
                  {brandPrefix}. is more than what you wear. It is an expression of individuality,
                  confidence and modern streetwear culture.
                </p>
              </div>
            </section>

            <section className="px-6 lg:px-16 py-10">
              <div className="liquid-glass max-w-6xl mx-auto p-8 md:p-12 rounded-[32px] grid md:grid-cols-2 gap-12 items-center">
                <div>
                  <span className="liquid-emerald inline-block px-3.5 py-1 rounded-full text-emerald-300 text-xs tracking-[0.3em] uppercase mb-5">
                    Our Story
                  </span>

                  <h2 className="font-serif text-3xl md:text-4xl leading-tight mb-6">
                    A Different Perspective on Everyday Fashion
                  </h2>

                  <p className="text-white/65 leading-8 text-sm">
                    We believe fashion should reflect who you are. {brandPrefix}. brings
                    together contemporary design, expressive graphics and fluid
                    silhouettes for an everyday luxury experience.
                  </p>
                </div>

                <div className="liquid-gold p-3 rounded-[28px]">
                  <img
                    src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=1000&auto=format&fit=crop"
                    alt={`${brandPrefix} fashion collection`}
                    className="w-full h-[400px] object-cover rounded-[22px]"
                  />
                </div>
              </div>
            </section>

            <section className="px-6 lg:px-16 py-14">
              <div className="max-w-6xl mx-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  {
                    number: '01',
                    title: 'Individuality',
                    description: 'Your style should be your own. Explore fluid designs that express your personality.',
                  },
                  {
                    number: '02',
                    title: 'Comfort & Quality',
                    description: 'Balanced silhouettes, carefully considered fabrics and everyday wearability.',
                  },
                  {
                    number: '03',
                    title: 'Modern Design',
                    description: 'Contemporary graphics and refined trims bring a fresh edge to streetwear.',
                  },
                ].map((item) => (
                  <div
                    key={item.number}
                    className="liquid-card rounded-[28px] p-8"
                  >
                    <span className="text-[#d4af37] text-sm font-bold tracking-widest">
                      {item.number}
                    </span>
                    <h3 className="font-serif text-xl mt-5 mb-3">{item.title}</h3>
                    <p className="text-white/65 text-sm leading-7">{item.description}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="px-6 py-10">
              <div className="liquid-gold max-w-4xl mx-auto p-10 md:p-14 rounded-[32px] text-center">
                <p className="text-[#d4af37] text-xs tracking-[0.4em] uppercase mb-4">
                  Your Style Starts Here
                </p>
                <h2 className="font-serif text-3xl md:text-5xl mb-6">
                  Make Every Look Count.
                </h2>
                <button
                  onClick={() => navigateTo('collections', 'ALL')}
                  className="px-10 py-4 rounded-2xl bg-gradient-to-r from-[#c59b42] to-[#f1d18a] text-black text-xs font-bold tracking-[0.25em] uppercase hover:brightness-110 transition"
                >
                  Explore Collections
                </button>
              </div>
            </section>
          </div>
        );

      case 'admin':
        if (!currentUser) {
          return (
            <Login
              onAuthSuccess={handleAuthSuccess}
              onBack={() => navigateTo('home')}
              storeSettings={storeSettings}
            />
          );
        }

        if (adminChecking) {
          return (
            <div className="min-h-screen flex items-center justify-center">
              <p className="text-sm tracking-widest text-[#d4af37]">
                VERIFYING ADMIN ACCESS...
              </p>
            </div>
          );
        }

        if (!isAdmin) {
          return (
            <div className="min-h-screen text-white flex items-center justify-center px-5">
              <div className="liquid-glass text-center max-w-md p-8 rounded-[28px]">
                <h2 className="text-3xl font-serif mb-4">Admin Access Required</h2>
                <p className="text-white/65 text-sm mb-8">
                  You are not authorized to access the {brandPrefix}. Fashion Admin Dashboard.
                </p>
                <button
                  onClick={() => navigateTo('home')}
                  className="bg-[#d4af37] text-black px-8 py-3 rounded-xl font-semibold hover:bg-white transition"
                >
                  Return to Store
                </button>
              </div>
            </div>
          );
        }

        return (
          <AdminDashboard
            onNavigate={navigateTo}
            onLogout={handleLogout}
            storeSettings={storeSettings}
            onSettingsSaved={(updated) => setStoreSettings(updated)}
          />
        );

      default:
        return (
          <Home
            onNavigate={navigateTo}
            onSelectProduct={handleSelectProduct}
            storeSettings={storeSettings}
          />
        );
    }
  };

  return (
    <div className="liquid-canvas min-h-screen text-white">
      {showIntroLoader && (
        <BrandLoader
          brandPrefix={brandPrefix}
          tagline={storeSettings?.tagline || 'Bespoke Luxury Streetwear'}
          isReady={!authLoading}
          onComplete={() => setShowIntroLoader(false)}
        />
      )}

      <div className="liquid-blob-gold" />
      <div className="liquid-blob-emerald" />

      {currentPage !== 'admin' && (
        <Navbar
          currentPage={currentPage}
          cartCount={cartCount}
          isAdmin={isAdmin}
          storeSettings={storeSettings}
          onOpenCart={() => navigateTo('cart')}
          onNavigate={navigateTo}
          onLogout={handleLogout}
        />
      )}

      <main className="relative z-10">
        {renderPage()}
      </main>

      {currentPage !== 'admin' && (
        <Footer
          onNavigate={navigateTo}
          storeSettings={storeSettings}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}