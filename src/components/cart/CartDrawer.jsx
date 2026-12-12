import React from 'react';
import { ShoppingBag, Trash2, Plus, Minus, ArrowLeft } from 'lucide-react';

export default function Cart({
  cartItems = [],
  storeSettings,
  onUpdateQuantity,
  onRemoveItem,
  onContinueShopping,
  onCheckout,
}) {
  const formatPrice = (value) => {
    const number = Number(String(value ?? 0).replace(/[₹,\s]/g, ''));
    return Number.isFinite(number) ? number : 0;
  };

  const brandPrefix =
    (storeSettings?.storeName || 'DC').trim().replace(/\.+$/, '') || 'DC';
  const freeThreshold = Number(storeSettings?.freeShippingThreshold ?? 999);
  const standardFee = Number(storeSettings?.standardShippingFee ?? 99);

  const subtotal = cartItems.reduce(
    (total, item) => total + formatPrice(item.price) * item.quantity,
    0
  );

  const shipping =
    cartItems.length === 0 || subtotal >= freeThreshold ? 0 : standardFee;
  const total = subtotal + shipping;

  return (
    <div className="min-h-screen pt-32 pb-24 px-6 lg:px-16 text-white">
      <div className="max-w-6xl mx-auto space-y-10">

        <div className="liquid-glass rounded-[28px] px-6 py-5 flex items-center justify-between">
          <div>
            <p className="text-xs tracking-[0.3em] uppercase text-[#d4af37] font-bold">
              {brandPrefix}. Atelier
            </p>
            <h1 className="font-serif text-3xl md:text-4xl font-extrabold mt-1">
              Your Shopping Bag
            </h1>
          </div>

          <span className="liquid-gold px-4 py-1.5 rounded-full text-xs font-semibold text-[#e7c36b]">
            {cartItems.reduce((sum, item) => sum + item.quantity, 0)} Items
          </span>
        </div>

        {cartItems.length === 0 ? (
          <div className="liquid-glass rounded-[32px] p-12 text-center space-y-5">
            <ShoppingBag size={48} className="mx-auto text-[#d4af37]" />

            <h2 className="font-serif text-2xl font-bold">
              Your bag is empty
            </h2>

            <p className="text-sm text-white/60">
              Discover our latest luxury streetwear collection.
            </p>

            <button
              onClick={onContinueShopping}
              className="liquid-gold text-[#f3e5ab] px-8 py-3 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-[#d4af37] hover:text-black transition cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

            <div className="lg:col-span-8 space-y-4">
              {cartItems.map((item, index) => {
                const image =
                  item.selectedImage ||
                  item.image ||
                  item.gallery?.[0] ||
                  item.product?.image;

                return (
                  <div
                    key={`${item.id}-${item.selectedSize}-${item.selectedColor?.name}-${index}`}
                    className="liquid-card rounded-3xl p-5 flex flex-col sm:flex-row gap-5"
                  >
                    <div className="w-full sm:w-32 h-36 rounded-2xl overflow-hidden shrink-0 border border-white/10">
                      {image ? (
                        <img
                          src={image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-white/50">
                          No Image
                        </div>
                      )}
                    </div>

                    <div className="flex-1 flex flex-col justify-between gap-4">
                      <div className="flex justify-between gap-3">
                        <div>
                          <p className="text-[10px] text-[#d4af37] font-bold tracking-[0.2em] uppercase">
                            {brandPrefix}. Collection
                          </p>

                          <h3 className="font-serif text-lg font-bold mt-1 text-white">
                            {item.name || `${brandPrefix}. Product`}
                          </h3>

                          <p className="text-xs text-white/60 mt-2">
                            Size: <span className="text-white font-medium">{item.selectedSize || 'N/A'}</span>
                          </p>

                          <div className="flex items-center gap-2 mt-2">
                            <span
                              className="w-4 h-4 rounded-full border border-white/30"
                              style={{
                                backgroundColor:
                                  item.selectedColor?.hex || '#ddd',
                              }}
                            />
                            <span className="text-xs text-white/60">
                              {item.selectedColor?.name || 'Default'}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => onRemoveItem(index)}
                          aria-label="Remove product"
                          className="text-white/50 hover:text-red-400 transition-colors cursor-pointer"
                        >
                          <Trash2 size={19} />
                        </button>
                      </div>

                      <div className="flex items-center justify-between flex-wrap gap-4">
                        <div className="liquid-input flex items-center rounded-xl overflow-hidden">
                          <button
                            onClick={() =>
                              onUpdateQuantity(index, item.quantity - 1)
                            }
                            disabled={item.quantity <= 1}
                            className="p-2 hover:text-[#d4af37] disabled:opacity-30 cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={14} />
                          </button>

                          <span className="px-4 text-sm font-bold">
                            {item.quantity}
                          </span>

                          <button
                            onClick={() =>
                              onUpdateQuantity(index, item.quantity + 1)
                            }
                            disabled={
                              item.stock != null &&
                              item.quantity >= Number(item.stock)
                            }
                            className="p-2 hover:text-[#d4af37] disabled:opacity-30 cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <p className="font-bold text-lg text-[#e7c36b]">
                          ₹{(formatPrice(item.price) * item.quantity).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}

              <button
                onClick={onContinueShopping}
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/65 hover:text-[#d4af37] cursor-pointer"
              >
                <ArrowLeft size={15} />
                Continue Shopping
              </button>
            </div>

            <div className="lg:col-span-4">
              <div className="liquid-glass rounded-[28px] p-7 space-y-6 sticky top-28">
                <h2 className="font-serif text-xl font-bold">
                  Order Summary
                </h2>

                <div className="space-y-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-white/60">Subtotal</span>
                    <span className="font-semibold text-white">
                      ₹{subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-white/60">Shipping</span>
                    <span className="font-semibold text-white">
                      {shipping === 0 ? 'FREE' : `₹${shipping}`}
                    </span>
                  </div>

                  {shipping === 0 && (
                    <div className="liquid-emerald px-3 py-2 rounded-xl text-xs text-emerald-300">
                      ✓ Free shipping applied.
                    </div>
                  )}
                </div>

                <div className="border-t border-white/10 pt-5 flex justify-between items-center">
                  <span className="font-bold">Total</span>
                  <span className="text-2xl font-extrabold text-[#e7c36b]">
                    ₹{total.toLocaleString('en-IN')}
                  </span>
                </div>

                <button
                  onClick={onCheckout}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#c59b42] to-[#f1d18a] text-black font-bold text-xs tracking-[0.2em] uppercase hover:brightness-110 transition-all cursor-pointer"
                >
                  Proceed to Checkout
                </button>

                <p className="text-[10px] text-center text-white/50">
                  Shipping is free on orders of ₹{freeThreshold.toLocaleString('en-IN')} or more.
                </p>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}