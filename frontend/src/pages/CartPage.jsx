import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Trash2, Plus, Minus, ArrowRight, ShieldCheck, Tag } from 'lucide-react';

export default function CartPage() {
  const { items, subtotal, shippingFee, discountAmount, totalAmount, updateQuantity, removeFromCart, applyCoupon, couponCode } = useCart();
  const [promoInput, setPromoInput] = useState('');
  const [promoMsg, setPromoMsg] = useState('');
  const navigate = useNavigate();

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const res = applyCoupon(promoInput);
    setPromoMsg(res.message);
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-6">
        <h1 className="font-serif text-3xl font-bold text-neutral-900">Your Shopping Bag is Empty</h1>
        <p className="text-xs sm:text-sm text-neutral-500 max-w-md mx-auto">
          Explore curated capsules, tailored trousers, or assemble a custom look with our visual outfit builder.
        </p>
        <div className="pt-2 flex justify-center gap-4">
          <Link to="/shop" className="bg-black text-white text-xs uppercase tracking-widest font-bold px-7 py-3.5 rounded hover:bg-neutral-800 transition-colors">
            Explore Collections
          </Link>
          <Link to="/outfit-builder" className="bg-neutral-100 text-black text-xs uppercase tracking-widest font-bold px-7 py-3.5 rounded hover:bg-neutral-200 transition-colors">
            Outfit Builder
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-serif text-3xl font-bold text-neutral-900 mb-8 pb-4 border-b border-neutral-200">
        Shopping Bag ({items.reduce((acc, i) => acc + i.quantity, 0)})
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Cart Items List */}
        <div className="lg:col-span-8 space-y-6">
          {items.map((item) => {
            const product = item.product || {};
            const img = product.primaryImageUrl || product.images?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80';
            return (
              <div key={item.id} className="flex gap-4 sm:gap-6 py-6 border-b border-neutral-200 bg-white p-4 rounded-sm">
                <Link to={`/products/${product.id}`} className="w-24 sm:w-28 aspect-[3/4] bg-neutral-100 rounded overflow-hidden flex-shrink-0">
                  <img src={img} alt={product.title} className="w-full h-full object-cover" />
                </Link>

                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] uppercase tracking-widest text-neutral-400 block">{product.brand?.name || 'StyleMatch'}</span>
                        <Link to={`/products/${product.id}`} className="font-serif text-sm sm:text-base font-bold text-neutral-900 hover:text-black">
                          {product.title}
                        </Link>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-neutral-400 hover:text-rose-600 transition-colors p-1"
                        title="Remove"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="mt-2 text-xs text-neutral-500 space-x-3">
                      <span>Size: <strong className="text-neutral-900 font-semibold">{item.size || 'M'}</strong></span>
                      <span>•</span>
                      <span>Color: <strong className="text-neutral-900 font-semibold">{item.color || 'Default'}</strong></span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-4">
                    {/* Quantity Selector */}
                    <div className="flex items-center border border-neutral-300 rounded">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-1.5 hover:bg-neutral-100 text-neutral-600"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-1.5 hover:bg-neutral-100 text-neutral-600"
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <div className="font-serif text-sm sm:text-base font-bold text-neutral-900">
                      ₹{(Number(item.priceAtAddition) * item.quantity).toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary & Checkout Card */}
        <div className="lg:col-span-4">
          <div className="bg-white border border-neutral-200/90 rounded-xl p-6 space-y-6 sticky top-28 shadow-sm">
            <h3 className="font-serif text-xl font-bold text-neutral-900 pb-3 border-b border-neutral-100">
              Order Summary
            </h3>

            {/* Promo Code Input */}
            <form onSubmit={handleApplyPromo} className="space-y-2">
              <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-700 flex items-center gap-1">
                <Tag size={12} /> Promo / Voucher Code
              </label>
              <div className="flex">
                <input
                  type="text"
                  placeholder="e.g. WELCOME10"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  className="w-full text-xs bg-neutral-100 rounded-l p-2.5 border border-neutral-200 uppercase tracking-wider focus:outline-none focus:border-black font-semibold"
                />
                <button
                  type="submit"
                  className="bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-4 rounded-r uppercase tracking-wider"
                >
                  Apply
                </button>
              </div>
              {promoMsg && (
                <p className={`text-[11px] ${promoMsg.includes('applied') ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {promoMsg}
                </p>
              )}
            </form>

            {/* Calculations Breakdown */}
            <div className="space-y-3 text-xs border-y border-neutral-100 py-4">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal:</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-amber-800 font-semibold">
                  <span>Discount ({couponCode}):</span>
                  <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Estimated Shipping:</span>
                <span>{shippingFee === 0 ? <span className="text-emerald-600 font-semibold">COMPLIMENTARY</span> : `₹${shippingFee}`}</span>
              </div>
              <div className="flex justify-between text-base font-serif font-bold text-black pt-2 border-t border-neutral-100">
                <span>Estimated Total:</span>
                <span>₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full bg-black hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-[0.2em] py-4 rounded shadow-lg flex items-center justify-center gap-2 transition-transform transform active:scale-95"
            >
              Proceed to Checkout <ArrowRight size={14} />
            </button>

            <div className="text-[11px] text-neutral-400 space-y-1 text-center pt-2">
              <p className="flex items-center justify-center gap-1">
                <ShieldCheck size={14} className="text-emerald-500" />
                Razorpay 256-bit Encrypted Checkout
              </p>
              <p>Supports UPI, NetBanking, Debit & Credit Cards</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
