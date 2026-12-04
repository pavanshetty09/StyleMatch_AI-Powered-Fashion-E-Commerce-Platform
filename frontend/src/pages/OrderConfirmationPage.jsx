import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Package, ArrowRight, ShieldCheck } from 'lucide-react';

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams();

  return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-8">
      <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-600">
        <CheckCircle2 size={44} />
      </div>

      <div className="space-y-3">
        <span className="text-[11px] uppercase tracking-[0.25em] font-semibold text-emerald-700">
          Order Confirmed & Payment Verified
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">
          Thank you for choosing StyleMatch.
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 max-w-md mx-auto leading-relaxed">
          Your bespoke fashion order has been safely placed and transmitted to the atelier for meticulous quality inspection and packaging.
        </p>
      </div>

      {/* Order Badge */}
      <div className="p-6 bg-white border border-neutral-200 rounded-xl inline-block text-left max-w-md w-full shadow-sm">
        <div className="flex justify-between items-center text-xs pb-3 border-b border-neutral-100">
          <span className="text-neutral-400 uppercase tracking-wider">Order Reference</span>
          <span className="font-mono font-bold text-black">{orderNumber || 'SM-9823412-CONF'}</span>
        </div>
        <div className="flex justify-between items-center text-xs py-3 border-b border-neutral-100">
          <span className="text-neutral-400 uppercase tracking-wider">Estimated Delivery</span>
          <span className="font-medium text-neutral-800">2-4 Business Days (Express)</span>
        </div>
        <div className="flex justify-between items-center text-xs pt-3">
          <span className="text-neutral-400 uppercase tracking-wider">Payment Status</span>
          <span className="text-emerald-700 font-bold flex items-center gap-1">
            <ShieldCheck size={14} /> Verified & Secured
          </span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
        <Link
          to="/dashboard"
          className="bg-black text-white text-xs uppercase tracking-widest font-bold px-7 py-3.5 rounded hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2"
        >
          <Package size={15} /> Track in My Orders
        </Link>
        <Link
          to="/shop"
          className="bg-neutral-100 text-black text-xs uppercase tracking-widest font-bold px-7 py-3.5 rounded hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2"
        >
          Continue Shopping <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
}
