import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, CreditCard, Banknote, Lock, AlertCircle } from 'lucide-react';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, subtotal, shippingFee, discountAmount, totalAmount, couponCode, clearCart } = useCart();
  const navigate = useNavigate();

  // Address fields
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phoneNumber || '');
  const [streetAddress, setStreetAddress] = useState('Flat 402, Signature Highline Apartments');
  const [city, setCity] = useState('Bengaluru');
  const [state, setState] = useState('Karnataka');
  const [postalCode, setPostalCode] = useState('560001');

  const [paymentMethod, setPaymentMethod] = useState('RAZORPAY'); // RAZORPAY or COD
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  /**
   * Complete Razorpay Payment Flow:
   * 1. Call Backend to create Order & calculate exact server amount
   * 2. Receive internal Order ID + Razorpay Order ID
   * 3. Invoke official window.Razorpay SDK
   * 4. Customer pays via UPI / Cards / Netbanking
   * 5. Send razorpay_order_id, razorpay_payment_id, razorpay_signature to Backend
   * 6. Backend verifies signature with HMAC SHA256 using key secret
   * 7. On success, mark paid and navigate to Order Confirmation
   */
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');

    try {
      const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
      if (paymentMethod === 'RAZORPAY') {
        if (!razorpayKey || razorpayKey.includes('Your')) {
          throw new Error('Razorpay test key is missing. Set VITE_RAZORPAY_KEY_ID in frontend/.env.local and restart Vite.');
        }
        if (!window.Razorpay) {
          throw new Error('Razorpay Checkout SDK failed to load. Please check internet connection.');
        }
      }

      // Step 1: Create Order on server
      const orderPayload = {
        fullName,
        phone,
        streetAddress,
        city,
        state,
        postalCode,
        paymentMethod,
        couponCode,
        notes: 'Handled with express fragile packaging'
      };

      const orderRes = await api.post('/orders', orderPayload);
      if (!orderRes.data?.success) {
        throw new Error(orderRes.data?.message || 'Failed to place order');
      }

      const createdOrder = orderRes.data.data;

      // Handle Cash on Delivery option
      if (paymentMethod === 'COD') {
        clearCart();
        navigate(`/order-confirmation/${createdOrder.orderNumber}`);
        return;
      }

      // Step 2 & 3: Handle Razorpay Online Payment
      const razorpayOrderId = createdOrder.payment?.razorpayOrderId;
      if (!razorpayOrderId || razorpayOrderId.startsWith('order_mock_')) {
        throw new Error('The backend did not return a valid Razorpay order. Check RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.');
      }

      const options = {
        key: razorpayKey,
        amount: Math.round(Number(createdOrder.totalAmount) * 100), // amount in paise
        currency: 'INR',
        name: 'StyleMatch Atelier',
        description: `Order ${createdOrder.orderNumber}`,
        order_id: razorpayOrderId,
        handler: async function (response) {
          try {
            // Step 4 & 5: Server-side Signature Verification
            const verifyPayload = {
              orderId: createdOrder.id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature
            };

            const verifyRes = await api.post('/payments/verify', verifyPayload);
            if (verifyRes.data?.success) {
              clearCart();
              navigate(`/order-confirmation/${createdOrder.orderNumber}`);
            } else {
              setErrorMessage('Payment signature verification failed. Please contact support.');
            }
          } catch (verifyErr) {
            console.error('Verification error', verifyErr);
            setErrorMessage(verifyErr.response?.data?.message || 'Payment verification failed');
          }
        },
        prefill: {
          name: fullName,
          email: user?.email,
          contact: phone
        },
        theme: {
          color: '#0f0f0f'
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response) {
        setLoading(false);
        setErrorMessage(response.error?.description || 'Payment failed or declined by bank');
      });
      rzp.open();

    } catch (err) {
      console.error('Checkout error', err);
      setErrorMessage(err.response?.data?.message || err.message || 'An error occurred during checkout');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-serif text-3xl font-bold text-neutral-900 mb-8 pb-4 border-b border-neutral-200">
        Checkout & Secure Payment
      </h1>

      {errorMessage && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center gap-2">
          <AlertCircle size={16} />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Left: Customer Info & Shipping Address */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Shipping Address Card */}
          <div className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-8 space-y-4 shadow-sm">
            <h2 className="font-serif text-lg font-bold text-neutral-900 pb-2 border-b border-neutral-100">
              1. Delivery Address
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-neutral-700 font-semibold mb-1">Full Recipient Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 p-2.5 rounded focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-semibold mb-1">Contact Phone *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 p-2.5 rounded focus:outline-none focus:border-black"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-neutral-700 font-semibold mb-1">Street Address / Landmark *</label>
                <input
                  type="text"
                  required
                  value={streetAddress}
                  onChange={(e) => setStreetAddress(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 p-2.5 rounded focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-semibold mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 p-2.5 rounded focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-semibold mb-1">State *</label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 p-2.5 rounded focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-semibold mb-1">Postal Code (PIN) *</label>
                <input
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 p-2.5 rounded focus:outline-none focus:border-black"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Card */}
          <div className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-8 space-y-4 shadow-sm">
            <h2 className="font-serif text-lg font-bold text-neutral-900 pb-2 border-b border-neutral-100">
              2. Payment Method
            </h2>

            <div className="space-y-3">
              {/* Razorpay Option */}
              <label className={`flex items-start p-4 rounded-lg border-2 cursor-pointer transition-all ${
                paymentMethod === 'RAZORPAY' ? 'border-black bg-neutral-50/50' : 'border-neutral-200'
              }`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="RAZORPAY"
                  checked={paymentMethod === 'RAZORPAY'}
                  onChange={() => setPaymentMethod('RAZORPAY')}
                  className="mt-1 accent-black"
                />
                <div className="ml-3 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-neutral-900 flex items-center gap-1.5">
                      <CreditCard size={15} /> Razorpay Secure Gateway (Recommended)
                    </span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">
                      Instant
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-500 mt-1">
                    Pay securely using Google Pay, PhonePe, Paytm UPI, Credit/Debit cards (Visa, MasterCard, Amex), NetBanking, and EMI.
                  </p>
                </div>
              </label>

              {/* Cash On Delivery Option */}
              <label className={`flex items-start p-4 rounded-lg border-2 cursor-pointer transition-all ${
                paymentMethod === 'COD' ? 'border-black bg-neutral-50/50' : 'border-neutral-200'
              }`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  className="mt-1 accent-black"
                />
                <div className="ml-3 flex-1">
                  <span className="font-semibold text-xs text-neutral-900 flex items-center gap-1.5">
                    <Banknote size={15} /> Cash on Delivery (COD)
                  </span>
                  <p className="text-[11px] text-neutral-500 mt-1">
                    Pay cash or QR scanner directly to courier on physical delivery.
                  </p>
                </div>
              </label>
            </div>
          </div>

        </div>

        {/* Right: Itemized Review & Pay Button */}
        <div className="lg:col-span-5">
          <div className="bg-white border border-neutral-200/90 rounded-xl p-6 space-y-6 sticky top-28 shadow-sm">
            <h3 className="font-serif text-lg font-bold text-neutral-900 pb-3 border-b border-neutral-100">
              Bag Review ({items.length} garments)
            </h3>

            {/* List preview */}
            <div className="max-h-60 overflow-y-auto space-y-3 pr-2">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.product?.primaryImageUrl || item.product?.images?.[0]?.imageUrl}
                      alt=""
                      className="w-10 h-12 object-cover rounded bg-neutral-100"
                    />
                    <div>
                      <p className="font-medium text-neutral-900 line-clamp-1">{item.product?.title}</p>
                      <p className="text-[10px] text-neutral-400">Qty: {item.quantity} • Size: {item.size}</p>
                    </div>
                  </div>
                  <span className="font-semibold text-neutral-900">
                    ₹{(Number(item.priceAtAddition) * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            {/* Pricing Summary */}
            <div className="space-y-2 text-xs border-y border-neutral-100 py-4">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal:</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-amber-800 font-semibold">
                  <span>Voucher Discount:</span>
                  <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Express Shipping:</span>
                <span>{shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}</span>
              </div>
              <div className="flex justify-between text-base font-serif font-bold text-black pt-2 border-t border-neutral-100">
                <span>Total Due:</span>
                <span>₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black hover:bg-neutral-800 disabled:bg-neutral-400 text-white text-xs font-bold uppercase tracking-[0.2em] py-4 rounded shadow-xl flex items-center justify-center gap-2 transition-transform transform active:scale-95"
            >
              <Lock size={14} />
              {loading ? 'Initiating Gateway...' : paymentMethod === 'RAZORPAY' ? `Pay ₹${totalAmount.toLocaleString('en-IN')} with Razorpay` : 'Place COD Order'}
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-neutral-400">
              <ShieldCheck size={14} className="text-emerald-500" />
              <span>Razorpay Verified Merchant Checkout</span>
            </div>
          </div>
        </div>

      </form>
    </div>
  );
}
