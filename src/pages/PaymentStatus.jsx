import React from 'react';
import {
  CheckCircle2,
  XCircle,
  Clock,
  ShoppingBag,
  ArrowLeft,
  RefreshCw,
  Package,
} from 'lucide-react';

export default function PaymentStatus({
  status = 'pending',
  orderId,
  amount,
  paymentMethod,
  storeSettings,
  onContinueShopping,
  onRetry,
  onViewOrders,
}) {
  const brandPrefix =
    (storeSettings?.storeName || 'DC').trim().replace(/\.+$/, '') || 'DC';

  const isSuccess = ['success', 'completed'].includes(status);
  const isPending = status === 'pending';

  const displayOrderId = orderId || 'Not generated';

  const heading = isSuccess
    ? 'PAYMENT SUCCESSFUL'
    : isPending
      ? 'PAYMENT PENDING'
      : 'PAYMENT FAILED';

  const description = isSuccess
    ? `Your payment has been confirmed. Thank you for shopping with ${brandPrefix}.`
    : isPending
      ? 'Your order details have been received. Payment confirmation is still pending.'
      : 'We could not complete your payment. Please try again.';

  const iconRingClass = isSuccess
    ? 'liquid-emerald border-emerald-400/50'
    : isPending
      ? 'liquid-gold border-amber-400/50'
      : 'bg-red-950/40 border border-red-500/50';

  return (
    <main className="min-h-screen text-white flex items-center justify-center px-5 py-24">
      <div className="liquid-glass w-full max-w-xl rounded-[32px] p-7 md:p-12 text-center">
        <div className="flex justify-center mb-7">
          <div
            className={`w-20 h-20 rounded-full flex items-center justify-center ${iconRingClass}`}
          >
            {isSuccess ? (
              <CheckCircle2 size={42} className="text-emerald-300" />
            ) : isPending ? (
              <Clock size={42} className="text-amber-300" />
            ) : (
              <XCircle size={42} className="text-red-400" />
            )}
          </div>
        </div>

        <p className="text-[#d4af37] text-xs tracking-[0.35em] font-semibold mb-4 uppercase">
          {brandPrefix}. Atelier
        </p>

        <h1 className="text-3xl md:text-4xl font-bold mb-4">
          {heading}
        </h1>

        <p className="text-white/60 text-sm leading-7 mb-8">
          {description}
        </p>

        <div className="liquid-input rounded-2xl p-5 mb-8 space-y-4 text-left">
          <div className="flex justify-between gap-4">
            <span className="text-white/50 text-sm">Order ID</span>
            <span className="text-white text-sm font-semibold">
              {displayOrderId}
            </span>
          </div>

          {amount !== undefined && amount !== null && (
            <div className="flex justify-between gap-4 border-t border-white/10 pt-3">
              <span className="text-white/50 text-sm">Amount</span>
              <span className="text-[#e7c36b] font-bold">
                ₹{Number(amount).toLocaleString('en-IN')}
              </span>
            </div>
          )}

          {paymentMethod && (
            <div className="flex justify-between gap-4 border-t border-white/10 pt-3">
              <span className="text-white/50 text-sm">Payment Method</span>
              <span className="text-white text-sm font-medium">
                {paymentMethod}
              </span>
            </div>
          )}

          <div className="flex justify-between gap-4 border-t border-white/10 pt-3 items-center">
            <span className="text-white/50 text-sm">Status</span>
            <span
              className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
                isSuccess
                  ? 'liquid-emerald text-emerald-300'
                  : isPending
                    ? 'bg-amber-950/50 border border-amber-500/40 text-amber-300'
                    : 'bg-red-950/50 border border-red-500/40 text-red-300'
              }`}
            >
              {isSuccess ? 'Paid' : isPending ? 'Pending' : 'Failed'}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          {isSuccess ? (
            <>
              {onViewOrders && (
                <button
                  type="button"
                  onClick={onViewOrders}
                  className="w-full flex items-center justify-center gap-3 rounded-2xl
                    bg-gradient-to-r from-[#c59b42] to-[#f1d18a] text-black py-4 font-bold text-xs
                    tracking-widest hover:brightness-110 transition-all cursor-pointer"
                >
                  <Package size={17} />
                  VIEW MY ORDERS
                </button>
              )}

              <button
                type="button"
                onClick={onContinueShopping}
                className="w-full flex items-center justify-center gap-3 rounded-2xl
                  liquid-gold text-[#e7c36b] py-4 font-semibold text-xs tracking-widest
                  hover:bg-[#d4af37] hover:text-black transition-all cursor-pointer"
              >
                <ShoppingBag size={17} />
                CONTINUE SHOPPING
              </button>
            </>
          ) : isPending ? (
            <button
              type="button"
              onClick={onContinueShopping}
              className="w-full flex items-center justify-center gap-3 rounded-2xl
                bg-gradient-to-r from-[#c59b42] to-[#f1d18a] text-black py-4 font-bold text-xs
                tracking-widest hover:brightness-110 transition-all cursor-pointer"
            >
              <ShoppingBag size={17} />
              CONTINUE SHOPPING
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onRetry}
                className="w-full flex items-center justify-center gap-3 rounded-2xl
                  bg-gradient-to-r from-[#c59b42] to-[#f1d18a] text-black py-4 font-bold text-xs
                  tracking-widest hover:brightness-110 transition-all cursor-pointer"
              >
                <RefreshCw size={17} />
                TRY AGAIN
              </button>

              <button
                type="button"
                onClick={onContinueShopping}
                className="w-full flex items-center justify-center gap-3 rounded-2xl
                  liquid-input text-white/75 py-4 font-semibold text-xs tracking-widest
                  hover:border-[#d4af37] hover:text-[#e7c36b] transition-all cursor-pointer"
              >
                <ArrowLeft size={17} />
                BACK TO SHOPPING
              </button>
            </>
          )}
        </div>

        <p className="text-white/35 text-[10px] tracking-[0.22em] mt-10 uppercase">
          Thank you for choosing {brandPrefix}.
        </p>
      </div>
    </main>
  );
}