import React, { useEffect, useState } from 'react';
import {
  MapPin,
  User,
  ShoppingBag,
  CreditCard,
  Truck,
  Loader2,
} from 'lucide-react';

export default function Checkout({
  cartItems = [],
  storeSettings,
  onBackToCart,
  onPlaceOrder,
  submitting = false,
  submitError = '',
}) {
  const brandPrefix =
    (storeSettings?.storeName || 'DC').trim().replace(/\.+$/, '') || 'DC';
  const codEnabled = storeSettings?.codEnabled !== false;
  const onlineEnabled = storeSettings?.onlinePaymentEnabled !== false;
  const freeThreshold = Number(storeSettings?.freeShippingThreshold ?? 999);
  const standardFee = Number(storeSettings?.standardShippingFee ?? 99);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });

  const [paymentMethod, setPaymentMethod] = useState(
    codEnabled ? 'cod' : 'online'
  );
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (paymentMethod === 'cod' && !codEnabled && onlineEnabled) {
      setPaymentMethod('online');
    } else if (paymentMethod === 'online' && !onlineEnabled && codEnabled) {
      setPaymentMethod('cod');
    }
  }, [codEnabled, onlineEnabled, paymentMethod]);

  const price = (value) => {
    const parsed = Number(String(value ?? 0).replace(/[₹,\s]/g, ''));
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + price(item.price) * Number(item.quantity || 0),
    0
  );

  const shipping =
    subtotal === 0 || subtotal >= freeThreshold ? 0 : standardFee;
  const total = subtotal + shipping;

  const updateField = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        name === 'pincode' || name === 'phone'
          ? value.replace(/\D/g, '')
          : value,
    }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.name.trim()) nextErrors.name = 'Enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      nextErrors.email = 'Enter a valid email address.';
    if (!/^[6-9]\d{9}$/.test(form.phone))
      nextErrors.phone = 'Enter a valid 10-digit Indian mobile number.';
    if (!form.address.trim()) nextErrors.address = 'Enter your address.';
    if (!form.city.trim()) nextErrors.city = 'Enter your city.';
    if (!form.state.trim()) nextErrors.state = 'Enter your state.';
    if (!/^\d{6}$/.test(form.pincode))
      nextErrors.pincode = 'Enter a valid 6-digit pincode.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    if (!cartItems.length) {
      alert('Your shopping bag is empty.');
      return;
    }

    if (!validate()) return;

    await onPlaceOrder?.({
      customer: form,
      items: cartItems,
      subtotal,
      shipping,
      total,
      paymentMethod,
    });
  };

  const Field = ({ label, name, type = 'text', placeholder }) => (
    <div className="space-y-1.5">
      <label className="text-xs font-bold uppercase tracking-wider text-white/75">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={form[name]}
        onChange={updateField}
        placeholder={placeholder}
        maxLength={name === 'phone' ? 10 : name === 'pincode' ? 6 : undefined}
        className="liquid-input w-full px-4 py-3 text-sm placeholder:text-white/35"
      />
      {errors[name] && (
        <p className="text-xs text-red-400">{errors[name]}</p>
      )}
    </div>
  );

  return (
    <div className="min-h-screen pt-32 pb-24 px-6 lg:px-16 text-white">
      <div className="max-w-7xl mx-auto space-y-10">

        <div className="liquid-glass rounded-[28px] px-6 py-5">
          <p className="text-xs text-[#d4af37] font-bold tracking-[0.3em] uppercase">
            {brandPrefix}. Atelier
          </p>
          <h1 className="font-serif text-3xl md:text-4xl font-extrabold mt-2 text-white">
            Secure Checkout
          </h1>
          <p className="text-sm text-white/60 mt-2">
            Complete your delivery information to place your order.
          </p>
        </div>

        {cartItems.length === 0 ? (
          <div className="liquid-glass rounded-[32px] p-12 text-center space-y-5">
            <ShoppingBag size={45} className="mx-auto text-[#d4af37]" />
            <h2 className="font-serif text-2xl font-bold text-white">
              Your bag is empty
            </h2>
            <button
              type="button"
              onClick={onBackToCart}
              className="liquid-gold text-[#f3e5ab] px-8 py-3 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-[#d4af37] hover:text-black transition-all cursor-pointer"
            >
              Back to Shopping Bag
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

              <div className="lg:col-span-7 space-y-7">

                <section className="liquid-glass rounded-[28px] p-7 space-y-5">
                  <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                    <User className="text-[#d4af37]" />
                    <h2 className="font-serif text-xl font-bold text-white">
                      Customer Information
                    </h2>
                  </div>

                  <Field label="Full Name" name="name" placeholder="Your full name" />
                  <Field label="Email Address" name="email" type="email" placeholder="your@email.com" />
                  <Field label="Mobile Number" name="phone" type="tel" placeholder="10-digit mobile number" />
                </section>

                <section className="liquid-glass rounded-[28px] p-7 space-y-5">
                  <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                    <MapPin className="text-[#d4af37]" />
                    <h2 className="font-serif text-xl font-bold text-white">
                      Delivery Address
                    </h2>
                  </div>

                  <Field label="House / Street Address" name="address" placeholder="House number, street, area" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="City" name="city" placeholder="City" />
                    <Field label="State" name="state" placeholder="State" />
                  </div>
                  <Field label="Pincode" name="pincode" placeholder="6-digit pincode" />
                </section>

                <section className="liquid-glass rounded-[28px] p-7 space-y-5">
                  <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                    <CreditCard className="text-[#d4af37]" />
                    <h2 className="font-serif text-xl font-bold text-white">
                      Payment Method
                    </h2>
                  </div>

                  {codEnabled && (
                    <label
                      className={`flex items-center gap-3 p-4 rounded-2xl cursor-pointer transition-all ${
                        paymentMethod === 'cod'
                          ? 'liquid-gold'
                          : 'liquid-input hover:border-[#d4af37]/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value="cod"
                        checked={paymentMethod === 'cod'}
                        onChange={() => setPaymentMethod('cod')}
                        className="accent-[#d4af37]"
                      />
                      <Truck className="text-[#d4af37]" />
                      <div>
                        <p className="font-bold text-sm text-white">Cash on Delivery</p>
                        <p className="text-xs text-white/60">
                          Pay when your order arrives.
                        </p>
                      </div>
                    </label>
                  )}

                  {onlineEnabled && (
                    <label
                      className={`flex items-center gap-3 p-4 rounded-2xl cursor-pointer transition-all ${
                        paymentMethod === 'online'
                          ? 'liquid-gold'
                          : 'liquid-input hover:border-[#d4af37]/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value="online"
                        checked={paymentMethod === 'online'}
                        onChange={() => setPaymentMethod('online')}
                        className="accent-[#d4af37]"
                      />
                      <CreditCard className="text-[#d4af37]" />
                      <div>
                        <p className="font-bold text-sm text-white">Online Payment</p>
                        <p className="text-xs text-white/60">
                          UPI, cards and net banking.
                        </p>
                      </div>
                    </label>
                  )}

                  {paymentMethod === 'online' && (
                    <p className="text-xs text-amber-300">
                      Your order will be saved as pending until online payment confirmation.
                    </p>
                  )}
                </section>
              </div>

              <div className="lg:col-span-5">
                <div className="liquid-glass rounded-[28px] p-7 space-y-6 sticky top-28">
                  <h2 className="font-serif text-xl font-bold text-white">
                    Your Order
                  </h2>

                  <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
                    {cartItems.map((item, index) => (
                      <div key={`${item.id}-${index}`} className="flex gap-4">
                        <div className="w-16 h-20 rounded-xl overflow-hidden shrink-0 border border-white/15">
                          {(item.selectedImage || item.image || item.gallery?.[0]) && (
                            <img
                              src={item.selectedImage || item.image || item.gallery?.[0]}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-bold text-white">{item.name}</p>
                          <p className="text-xs text-white/60 mt-1">
                            Size: {item.selectedSize} · {item.selectedColor?.name}
                          </p>
                          <p className="text-xs text-white/60 mt-1">
                            Qty: {item.quantity}
                          </p>
                        </div>
                        <p className="text-sm font-bold text-[#e7c36b]">
                          ₹{(price(item.price) * item.quantity).toLocaleString('en-IN')}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-white/10 pt-5 space-y-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-white/60">Subtotal</span>
                      <span className="text-white">₹{subtotal.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Shipping</span>
                      <span className="text-white">{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
                    </div>
                    {shipping === 0 && (
                      <div className="liquid-emerald px-3 py-2 rounded-xl text-xs text-emerald-300">
                        ✓ Complimentary shipping applied.
                      </div>
                    )}
                    <div className="border-t border-white/10 pt-4 flex justify-between font-bold">
                      <span className="text-white">Total</span>
                      <span className="text-xl text-[#e7c36b]">
                        ₹{total.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {submitError && (
                    <div className="p-3 bg-red-950/50 border border-red-800 text-red-300 text-xs rounded-xl">
                      {submitError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#c59b42] to-[#f1d18a] text-black font-bold text-xs tracking-[0.2em] uppercase hover:brightness-110 transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {submitting ? 'Placing Order...' : 'Place Order'}
                  </button>

                  <button
                    type="button"
                    onClick={onBackToCart}
                    disabled={submitting}
                    className="w-full text-xs text-white/60 hover:text-[#d4af37] cursor-pointer"
                  >
                    ← Return to Shopping Bag
                  </button>

                  <p className="text-[10px] text-center text-white/45">
                    Your order will be saved immediately to your {brandPrefix}. account.
                  </p>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}