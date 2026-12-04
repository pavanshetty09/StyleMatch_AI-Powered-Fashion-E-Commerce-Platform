import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Store, Plus, Package, DollarSign, RefreshCw } from 'lucide-react';

export default function SellerDashboardPage() {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(true);

  // New product form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [gender, setGender] = useState('UNISEX');
  const [occasion, setOccasion] = useState('CASUAL');
  const [styleTag, setStyleTag] = useState('MINIMALIST');
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    fetchSellerData();
  }, []);

  const fetchSellerData = async () => {
    setLoading(true);
    try {
      const [profRes, dashRes, prodRes, ordRes, catRes, brandRes] = await Promise.all([
        api.get('/seller/profile'),
        api.get('/seller/dashboard'),
        api.get('/seller/products'),
        api.get('/seller/orders'),
        api.get('/categories'),
        api.get('/brands')
      ]);

      if (profRes.data?.success) setProfile(profRes.data.data);
      if (dashRes.data?.success) setStats(dashRes.data.data);
      if (prodRes.data?.success) setProducts(prodRes.data.data.content || []);
      if (ordRes.data?.success) setOrders(ordRes.data.data || []);
      if (catRes.data?.success) setCategories(catRes.data.data);
      if (brandRes.data?.success) setBrands(brandRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title,
        slug: title.toLowerCase().replaceAll('[^a-z0-9]', '-').replace(/\s+/g, '-') + '-' + Date.now(),
        sku: 'SKU-' + Date.now().toString().slice(-6),
        description,
        price: Number(price),
        discountPrice: discountPrice ? Number(discountPrice) : null,
        category: { id: Number(categoryId || categories[0]?.id) },
        brand: { id: Number(brandId || brands[0]?.id) },
        gender,
        occasion,
        styleTag,
        isFeatured: false,
        isActive: true,
        images: [
          { imageUrl: imageUrl || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80', isPrimary: true, displayOrder: 0 }
        ]
      };

      const res = await api.post('/seller/products', payload);
      if (res.data?.success) {
        alert('Product published to catalog!');
        setShowAddForm(false);
        fetchSellerData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to publish product');
    }
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto py-20 text-center text-sm">Loading Seller Studio...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Storefront Banner */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-xl bg-neutral-900 overflow-hidden">
            <img src={profile?.logoUrl || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300&q=80'} alt="" className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-2xl font-bold text-neutral-900">{profile?.storeName}</h1>
              {profile?.isVerified && (
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">
                  VERIFIED ATELIER
                </span>
              )}
            </div>
            <p className="text-xs text-neutral-500 mt-0.5">{profile?.storeDescription}</p>
          </div>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-black hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-wider px-5 py-3 rounded-lg flex items-center gap-1.5 shadow"
        >
          <Plus size={16} /> {showAddForm ? 'Close Form' : 'Publish New Piece'}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm space-y-1">
          <span className="text-[11px] uppercase tracking-wider text-neutral-400 font-semibold">Store Sales Volume</span>
          <p className="font-serif text-2xl font-bold text-black">
            ₹{Number(stats?.totalRevenue || 0).toLocaleString('en-IN')}
          </p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm space-y-1">
          <span className="text-[11px] uppercase tracking-wider text-neutral-400 font-semibold">Published Pieces</span>
          <p className="font-serif text-2xl font-bold text-black">{stats?.totalProducts || 0}</p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm space-y-1">
          <span className="text-[11px] uppercase tracking-wider text-neutral-400 font-semibold">Orders Received</span>
          <p className="font-serif text-2xl font-bold text-black">{stats?.totalOrders || 0}</p>
        </div>
      </div>

      {/* Add Product Drawer Form */}
      {showAddForm && (
        <form onSubmit={handleCreateProduct} className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-md animate-fade-in text-xs">
          <h3 className="font-serif text-lg font-bold text-neutral-900 border-b border-neutral-100 pb-3">
            Add New Garment to Catalog
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Product Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Belgian Linen Overshirt"
                className="w-full bg-neutral-50 border border-neutral-200 p-2.5 rounded focus:outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Price (₹ INR) *</label>
              <input
                type="number"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="4999"
                className="w-full bg-neutral-50 border border-neutral-200 p-2.5 rounded focus:outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Discount Price (Optional)</label>
              <input
                type="number"
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                placeholder="3999"
                className="w-full bg-neutral-50 border border-neutral-200 p-2.5 rounded focus:outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Category *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 p-2.5 rounded focus:outline-none focus:border-black"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Brand Atelier *</label>
              <select
                value={brandId}
                onChange={(e) => setBrandId(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 p-2.5 rounded focus:outline-none focus:border-black"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Audience</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 p-2.5 rounded focus:outline-none focus:border-black"
              >
                <option value="UNISEX">Unisex</option>
                <option value="MEN">Men</option>
                <option value="WOMEN">Women</option>
                <option value="CHILDREN">Children</option>
              </select>
            </div>

            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Occasion Tag</label>
              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 p-2.5 rounded focus:outline-none focus:border-black"
              >
                <option value="CASUAL">Casual</option>
                <option value="WORKWEAR">Workwear</option>
                <option value="FORMAL">Formal</option>
                <option value="PARTY">Party</option>
                <option value="DATE_NIGHT">Date Night</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="block text-neutral-700 font-semibold mb-1">High-Resolution Image URL *</label>
              <input
                type="url"
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full bg-neutral-50 border border-neutral-200 p-2.5 rounded focus:outline-none focus:border-black"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-neutral-700 font-semibold mb-1">Description & Material Composition *</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Spun from organic fibers with relaxed fit..."
                className="w-full bg-neutral-50 border border-neutral-200 p-2.5 rounded focus:outline-none focus:border-black"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 bg-neutral-100 rounded text-neutral-700 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-black text-white rounded font-bold uppercase tracking-wider"
            >
              Publish Garment
            </button>
          </div>
        </form>
      )}

      {/* Seller Products Table */}
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-neutral-100 flex justify-between items-center">
          <h3 className="font-serif text-lg font-bold text-neutral-900">Your Published Catalog ({products.length})</h3>
        </div>

        <div className="divide-y divide-neutral-100">
          {products.map((p) => (
            <div key={p.id} className="p-4 flex items-center justify-between text-xs hover:bg-neutral-50/50">
              <div className="flex items-center gap-4">
                <img src={p.primaryImageUrl} alt="" className="w-12 h-16 object-cover rounded bg-neutral-100" />
                <div>
                  <h4 className="font-serif font-bold text-neutral-900">{p.title}</h4>
                  <p className="text-[11px] text-neutral-400">SKU: {p.sku} • {p.occasion}</p>
                </div>
              </div>
              <div className="font-semibold text-neutral-900">
                ₹{Number(p.discountPrice || p.price).toLocaleString('en-IN')}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
