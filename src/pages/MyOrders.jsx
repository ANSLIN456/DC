import React, { useEffect, useState } from 'react';
import {
  Package,
  Loader2,
  RefreshCw,
  ShoppingBag,
  MapPin,
  Calendar,
} from 'lucide-react';
import { getMyOrders } from '../utils/orderApi';

export default function MyOrders({ onContinueShopping, storeSettings }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const brandPrefix =
    (storeSettings?.storeName || 'DC').trim().replace(/\.+$/, '') || 'DC';

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getMyOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Unable to load your orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const formatDate = (value) => {
    if (!value) return 'Just now';
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return 'Recent';
    return parsed.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const statusBadge = (status) => {
    const map = {
      confirmed: 'liquid-emerald text-emerald-300',
      shipped: 'bg-sky-950/40 border border-sky-500/40 text-sky-300',
      delivered: 'liquid-gold text-[#f1d18a]',
      cancelled: 'bg-red-950/40 border border-red-500/40 text-red-300',
      placed: 'bg-amber-950/40 border border-amber-500/40 text-amber-300',
    };
    return map[status] || 'liquid-input text-white/75';
  };

  return (
    <div className="min-h-screen pt-32 pb-24 px-6 lg:px-16 text-white">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="liquid-glass rounded-[28px] px-6 py-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[#d4af37] text-xs tracking-[0.35em] uppercase font-semibold">
              {brandPrefix}. Atelier Account
            </p>
            <h1 className="font-serif text-3xl md:text-4xl font-bold mt-2">
              My Orders
            </h1>
          </div>

          <button
            type="button"
            onClick={loadOrders}
            disabled={loading}
            className="liquid-gold inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs tracking-wider uppercase text-[#e7c36b] hover:bg-[#d4af37] hover:text-black transition disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {loading && (
          <div className="liquid-glass rounded-[28px] p-14 text-center">
            <Loader2 className="w-8 h-8 text-[#d4af37] animate-spin mx-auto mb-3" />
            <p className="text-xs tracking-widest text-white/60 uppercase">
              Loading your orders...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="p-4 rounded-2xl border border-red-800 bg-red-950/40 text-red-300 text-sm">
            {error}
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="liquid-glass rounded-[32px] p-14 text-center space-y-5">
            <Package size={44} className="text-[#d4af37] mx-auto" />
            <h2 className="font-serif text-2xl">No Orders Yet</h2>
            <p className="text-sm text-white/60 max-w-md mx-auto">
              You have not placed any orders with {brandPrefix}. yet. Explore our latest luxury streetwear pieces.
            </p>
            <button
              type="button"
              onClick={onContinueShopping}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-[#c59b42] to-[#f1d18a] text-black text-xs font-bold tracking-[0.2em] uppercase hover:brightness-110 transition cursor-pointer"
            >
              <ShoppingBag size={16} />
              Explore Collections
            </button>
          </div>
        )}

        {!loading && !error && orders.length > 0 && (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order.id || order.orderId}
                className="liquid-card rounded-[28px] overflow-hidden"
              >
                <div className="px-6 py-4 bg-white/[0.03] border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-[11px] text-white/45 uppercase tracking-widest">
                      Order ID
                    </p>
                    <p className="text-sm font-bold text-[#d4af37]">
                      {order.orderId || order.id}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-white/65">
                    <Calendar size={14} className="text-[#d4af37]" />
                    <span>{formatDate(order.createdAt)}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 text-[11px] font-semibold uppercase tracking-wider rounded-full ${statusBadge(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus || 'placed'}
                    </span>

                    <span className="text-base font-extrabold text-white">
                      ₹{Number(order.total || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  {(order.items || []).map((item, idx) => (
                    <div
                      key={`${item.productId}-${idx}`}
                      className="flex items-center justify-between gap-4 border-b border-white/10 pb-4 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center gap-4">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-14 h-16 object-cover rounded-xl bg-white/5 border border-white/15"
                          />
                        )}
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {item.name}
                          </p>
                          <p className="text-xs text-white/55 mt-1">
                            Size: {item.selectedSize || 'L'}
                            {item.selectedColor?.name
                              ? ` · ${item.selectedColor.name}`
                              : ''}
                            {` · Qty: ${item.quantity}`}
                          </p>
                        </div>
                      </div>

                      <p className="text-sm font-semibold text-[#e7c36b]">
                        ₹
                        {Number(
                          item.lineTotal ?? item.price * item.quantity
                        ).toLocaleString('en-IN')}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="px-6 py-3.5 bg-black/30 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-white/60">
                  <div className="flex items-center gap-2">
                    <MapPin size={14} className="text-emerald-400" />
                    <span>
                      {order.customer?.address}, {order.customer?.city},{' '}
                      {order.customer?.state} - {order.customer?.pincode}
                    </span>
                  </div>

                  <div>
                    Payment:{' '}
                    <span className="text-white uppercase font-semibold">
                      {order.paymentMethod === 'cod'
                        ? 'Cash on Delivery'
                        : 'Online'}
                    </span>{' '}
                    ({order.paymentStatus || 'pending'})
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}