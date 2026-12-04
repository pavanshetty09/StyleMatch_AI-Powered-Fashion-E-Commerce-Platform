import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/ProductCard';
import { Package, Heart, MapPin, Sparkles, User, Clock, ChevronRight } from 'lucide-react';

export default function UserDashboardPage() {
  const { user } = useAuth();
  const { wishlistItems } = useWishlist();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'orders';

  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/orders'),
      api.get('/user/addresses')
    ])
      .then(([orderRes, addrRes]) => {
        if (orderRes.data?.success) setOrders(orderRes.data.data);
        if (addrRes.data?.success) setAddresses(addrRes.data.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const setTab = (tab) => {
    setSearchParams({ tab });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Profile Header */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-full bg-neutral-900 text-white flex items-center justify-center font-serif text-2xl font-bold">
            {user?.fullName?.charAt(0) || 'U'}
          </div>
          <div>
            <h1 className="font-serif text-2xl font-bold text-neutral-900">{user?.fullName}</h1>
            <p className="text-xs text-neutral-500">{user?.email}</p>
            <span className="inline-block mt-1 text-[10px] bg-neutral-100 text-neutral-700 px-2 py-0.5 rounded font-semibold uppercase tracking-wider">
              StyleMatch Member
            </span>
          </div>
        </div>

        <Link
          to="/style-profile"
          className="text-xs font-semibold bg-neutral-100 hover:bg-neutral-200 text-neutral-800 px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition-colors"
        >
          <Sparkles size={14} className="text-amber-600" /> Update Style DNA
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-neutral-200 pb-2 overflow-x-auto text-xs font-semibold uppercase tracking-wider">
        <button
          onClick={() => setTab('orders')}
          className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
            activeTab === 'orders' ? 'bg-black text-white' : 'text-neutral-500 hover:text-black'
          }`}
        >
          <Package size={14} /> My Orders ({orders.length})
        </button>

        <button
          onClick={() => setTab('wishlist')}
          className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
            activeTab === 'wishlist' ? 'bg-black text-white' : 'text-neutral-500 hover:text-black'
          }`}
        >
          <Heart size={14} /> Wishlist ({wishlistItems.length})
        </button>

        <button
          onClick={() => setTab('addresses')}
          className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
            activeTab === 'addresses' ? 'bg-black text-white' : 'text-neutral-500 hover:text-black'
          }`}
        >
          <MapPin size={14} /> Saved Addresses
        </button>
      </div>

      {/* Tab 1: Orders */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-neutral-200 space-y-3">
              <p className="text-sm font-semibold text-neutral-800">No orders placed yet</p>
              <Link to="/shop" className="inline-block bg-black text-white text-xs uppercase tracking-wider px-5 py-2.5 rounded">
                Start Shopping
              </Link>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-neutral-100 gap-2 text-xs">
                  <div>
                    <span className="font-mono font-bold text-neutral-900">{order.orderNumber}</span>
                    <span className="text-neutral-400 ml-3">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      order.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      Payment: {order.paymentStatus}
                    </span>
                    <span className="bg-neutral-100 text-neutral-800 px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
                      Fulfillment: {order.orderStatus}
                    </span>
                  </div>
                </div>

                {/* Items in this order */}
                <div className="space-y-3">
                  {order.items?.map((item) => (
                    <div key={item.id} className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-3">
                        <img src={item.productImage} alt="" className="w-12 h-14 object-cover rounded bg-neutral-100" />
                        <div>
                          <p className="font-serif font-bold text-neutral-900">{item.productTitle}</p>
                          <p className="text-[11px] text-neutral-500">Qty: {item.quantity} • Size: {item.size}</p>
                        </div>
                      </div>
                      <span className="font-semibold text-neutral-900">₹{Number(item.subtotal).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-neutral-100 flex justify-between items-center text-xs">
                  <span className="text-neutral-500">Total Paid:</span>
                  <span className="font-serif text-base font-bold text-black">₹{Number(order.totalAmount).toLocaleString('en-IN')}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Wishlist */}
      {activeTab === 'wishlist' && (
        <div>
          {wishlistItems.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-neutral-200">
              <p className="text-sm font-semibold text-neutral-800">Your wishlist is currently empty</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {wishlistItems.map((item) => (
                <ProductCard key={item.id} product={item.product} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Addresses */}
      {activeTab === 'addresses' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <div key={addr.id} className="bg-white border border-neutral-200 rounded-xl p-5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="font-bold text-neutral-900">{addr.fullName}</span>
                {addr.isDefault && <span className="text-[10px] bg-black text-white px-2 py-0.5 rounded font-semibold">DEFAULT</span>}
              </div>
              <p className="text-neutral-600">{addr.streetAddress}</p>
              <p className="text-neutral-600">{addr.city}, {addr.state} - {addr.postalCode}</p>
              <p className="text-neutral-500">Phone: {addr.phone}</p>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
