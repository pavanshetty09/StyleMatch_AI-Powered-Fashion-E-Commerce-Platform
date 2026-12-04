import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { DollarSign, ShoppingBag, Users, Layers, ShieldCheck, RefreshCw } from 'lucide-react';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [dashRes, orderRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/orders')
      ]);
      if (dashRes.data?.success) setStats(dashRes.data.data);
      if (orderRes.data?.success) setOrders(orderRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId, status) => {
    try {
      await api.put(`/admin/orders/${orderId}/status`, { status });
      fetchAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleTriggerRefund = async (orderId, amount) => {
    if (!window.confirm(`Initiate Razorpay refund of ₹${amount} for order #${orderId}?`)) return;
    try {
      const res = await api.post('/payments/refund', {
        orderId,
        amount,
        reason: 'Admin issued cancellation refund'
      });
      alert('Refund processed successfully via Razorpay');
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Refund processing failed');
    }
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto py-20 text-center text-sm">Loading Executive Admin Dashboard...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Title */}
      <div className="flex justify-between items-end border-b border-neutral-200 pb-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.25em] font-semibold text-rose-600 block mb-1">
            Executive Portal
          </span>
          <h1 className="font-serif text-3xl font-bold text-neutral-900">Store Administration</h1>
        </div>
        <button
          onClick={fetchAdminData}
          className="text-xs bg-neutral-100 hover:bg-neutral-200 text-neutral-800 px-3 py-1.5 rounded flex items-center gap-1 font-semibold"
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {/* Analytics KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-1 shadow-sm">
          <span className="text-[11px] uppercase tracking-wider text-neutral-400 font-semibold">Total Revenue (Paid)</span>
          <p className="font-serif text-2xl font-bold text-black">
            ₹{Number(stats?.totalRevenue || 0).toLocaleString('en-IN')}
          </p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-1 shadow-sm">
          <span className="text-[11px] uppercase tracking-wider text-neutral-400 font-semibold">Total Store Orders</span>
          <p className="font-serif text-2xl font-bold text-black">{stats?.totalOrders || 0}</p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-1 shadow-sm">
          <span className="text-[11px] uppercase tracking-wider text-neutral-400 font-semibold">Active Catalog Pieces</span>
          <p className="font-serif text-2xl font-bold text-black">{stats?.totalProducts || 0}</p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-1 shadow-sm">
          <span className="text-[11px] uppercase tracking-wider text-neutral-400 font-semibold">Registered Customers</span>
          <p className="font-serif text-2xl font-bold text-black">{stats?.totalCustomers || 0}</p>
        </div>
      </div>

      {/* Orders Management Table */}
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-neutral-100 flex justify-between items-center">
          <h3 className="font-serif text-lg font-bold text-neutral-900">Customer Orders Fulfillment</h3>
          <span className="text-xs text-neutral-400">{orders.length} total transactions</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 text-neutral-500 uppercase tracking-wider font-semibold border-b border-neutral-100">
              <tr>
                <th className="p-4">Order Ref</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Fulfillment Status</th>
                <th className="p-4">Date</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-neutral-50/50">
                  <td className="p-4 font-mono font-bold text-black">{o.orderNumber}</td>
                  <td className="p-4">
                    <p className="font-semibold text-neutral-900">{o.user?.fullName}</p>
                    <p className="text-[10px] text-neutral-400">{o.user?.email}</p>
                  </td>
                  <td className="p-4 font-semibold text-neutral-900">₹{Number(o.totalAmount).toLocaleString('en-IN')}</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      o.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {o.paymentStatus}
                    </span>
                  </td>
                  <td className="p-4">
                    <select
                      value={o.orderStatus}
                      onChange={(e) => handleUpdateStatus(o.id, e.target.value)}
                      className="bg-neutral-100 border border-neutral-200 rounded px-2 py-1 font-semibold text-xs focus:outline-none"
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="PROCESSING">PROCESSING</option>
                      <option value="SHIPPED">SHIPPED</option>
                      <option value="DELIVERED">DELIVERED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </td>
                  <td className="p-4 text-neutral-500">
                    {new Date(o.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td className="p-4 text-right space-x-2">
                    {o.paymentStatus === 'PAID' && (
                      <button
                        onClick={() => handleTriggerRefund(o.id, o.totalAmount)}
                        className="text-[11px] text-rose-600 hover:text-rose-800 font-semibold underline"
                      >
                        Refund
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
