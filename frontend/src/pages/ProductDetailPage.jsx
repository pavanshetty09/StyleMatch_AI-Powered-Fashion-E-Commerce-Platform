import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/ProductCard';
import { Star, Heart, ShoppingBag, Truck, ShieldCheck, Check, Sparkles, Layers } from 'lucide-react';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [selectedImg, setSelectedImg] = useState('');
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedToast, setAddedToast] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    api.get(`/products/${id}`)
      .then((res) => {
        if (res.data?.success) {
          const prod = res.data.data;
          setProduct(prod);
          setSelectedImg(prod.primaryImageUrl || prod.images?.[0]?.imageUrl);
          if (prod.variants?.length > 0) {
            setSelectedSize(prod.variants[0].size);
            setSelectedColor(prod.variants[0].color);
          }
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));

    api.get(`/products/${id}/similar`)
      .then((res) => {
        if (res.data?.success) setSimilar(res.data.data);
      });
  }, [id]);

  if (loading) {
    return <div className="max-w-7xl mx-auto py-20 text-center text-sm">Loading garment details...</div>;
  }

  if (!product) {
    return <div className="max-w-7xl mx-auto py-20 text-center text-sm">Product not found.</div>;
  }

  const price = Number(product.price);
  const discountPrice = product.discountPrice ? Number(product.discountPrice) : null;
  const wishlisted = isInWishlist(product.id);

  const handleAddToCart = async () => {
    try {
      await addToCart(product.id, selectedSize, selectedColor || 'Default', quantity);
      setAddedToast(true);
      setTimeout(() => setAddedToast(false), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const availableSizes = [...new Set(product.variants?.map((v) => v.size) || ['XS', 'S', 'M', 'L', 'XL'])];
  const availableColors = [...new Set(product.variants?.map((v) => v.color) || ['Natural', 'Charcoal'])];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      
      {/* Toast Alert */}
      {addedToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-black text-white text-xs px-5 py-3 rounded-lg shadow-2xl flex items-center gap-2 animate-fade-in">
          <Check size={16} className="text-emerald-400" />
          <span>Added to your shopping bag!</span>
          <Link to="/cart" className="underline font-bold ml-2">View Bag</Link>
        </div>
      )}

      {/* Main Product Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Left Gallery */}
        <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-4">
          {/* Thumbnails */}
          <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-visible">
            {product.images?.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedImg(img.imageUrl)}
                className={`w-16 h-20 rounded overflow-hidden border-2 transition-all flex-shrink-0 ${
                  selectedImg === img.imageUrl ? 'border-black' : 'border-neutral-200 opacity-70 hover:opacity-100'
                }`}
              >
                <img src={img.imageUrl} alt="" className="w-full h-full object-cover" loading="lazy" decoding="async" />
              </button>
            ))}
          </div>

          {/* Primary View */}
          <div className="flex-1 aspect-[3/4] bg-neutral-100 rounded overflow-hidden shadow-sm">
            <img
              src={selectedImg || product.primaryImageUrl}
              alt={product.title}
              className="w-full h-full object-cover object-top"
              fetchPriority="high"
              decoding="async"
            />
          </div>
        </div>

        {/* Right Product Information */}
        <div className="lg:col-span-5 space-y-6">
          
          <div>
            <span className="text-xs uppercase tracking-[0.25em] font-semibold text-neutral-400 block mb-1">
              {product.brand?.name || 'StyleMatch Studio'}
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-900 leading-snug">
              {product.title}
            </h1>
            <div className="flex items-center space-x-2 mt-2 text-xs">
              <div className="flex items-center text-amber-600 font-semibold gap-1">
                <Star size={14} className="fill-amber-500 text-amber-500" />
                <span>{product.rating || '4.8'}</span>
              </div>
              <span className="text-neutral-300">•</span>
              <span className="text-neutral-500">{product.reviewCount || 12} Verified Reviews</span>
            </div>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3 py-3 border-y border-neutral-200">
            {discountPrice ? (
              <>
                <span className="font-serif text-2xl font-bold text-black">
                  ₹{discountPrice.toLocaleString('en-IN')}
                </span>
                <span className="text-sm text-neutral-400 line-through">
                  ₹{price.toLocaleString('en-IN')}
                </span>
                <span className="text-xs font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded">
                  Save ₹{(price - discountPrice).toLocaleString('en-IN')}
                </span>
              </>
            ) : (
              <span className="font-serif text-2xl font-bold text-black">
                ₹{price.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          {/* Description */}
          <p className="text-neutral-600 text-xs sm:text-sm leading-relaxed">
            {product.description}
          </p>

          {/* Size Picker */}
          <div>
            <div className="flex justify-between items-center text-xs mb-2">
              <span className="uppercase tracking-wider font-semibold text-neutral-900">Select Size</span>
              <span className="text-neutral-400 cursor-pointer hover:underline">Size Guide</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {availableSizes.map((sz) => (
                <button
                  key={sz}
                  onClick={() => setSelectedSize(sz)}
                  className={`w-12 h-10 rounded border text-xs font-semibold uppercase transition-all ${
                    selectedSize === sz ? 'bg-black text-white border-black' : 'border-neutral-300 hover:border-black text-neutral-800'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Color Picker */}
          {availableColors.length > 0 && (
            <div>
              <span className="uppercase tracking-wider font-semibold text-neutral-900 text-xs block mb-2">Color</span>
              <div className="flex flex-wrap gap-2">
                {availableColors.map((cl) => (
                  <button
                    key={cl}
                    onClick={() => setSelectedColor(cl)}
                    className={`px-3 py-1.5 rounded border text-xs font-medium transition-all ${
                      selectedColor === cl ? 'bg-black text-white border-black' : 'border-neutral-300 hover:border-black text-neutral-700'
                    }`}
                  >
                    {cl}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center space-x-3 pt-4">
            <button
              onClick={handleAddToCart}
              className="flex-1 bg-black hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-[0.18em] py-4 rounded shadow-lg flex items-center justify-center gap-2 transition-transform transform active:scale-95"
            >
              <ShoppingBag size={16} /> Add to Shopping Bag
            </button>
            <button
              onClick={() => toggleWishlist(product)}
              className={`p-3.5 rounded border transition-colors ${
                wishlisted ? 'border-rose-600 bg-rose-50 text-rose-600' : 'border-neutral-300 hover:border-black text-neutral-800'
              }`}
            >
              <Heart size={18} className={wishlisted ? 'fill-rose-600' : ''} />
            </button>
          </div>

          {/* Smart styling teaser */}
          <div className="p-4 bg-neutral-100 rounded-lg flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-neutral-800 font-medium">
              <Sparkles size={16} className="text-amber-700" />
              <span>Want to see this in a complete outfit?</span>
            </div>
            <Link to={`/recommendations?style=${product.styleTag}`} className="font-bold underline text-black">
              View Outfits
            </Link>
          </div>

          {/* Guarantees */}
          <div className="space-y-2 pt-2 text-xs text-neutral-500">
            <div className="flex items-center gap-2"><Truck size={14} /> Express delivery within 2-4 business days</div>
            <div className="flex items-center gap-2"><ShieldCheck size={14} /> 100% Authentic verified European luxury stock</div>
          </div>

        </div>

      </div>

      {/* Similar Products */}
      {similar.length > 0 && (
        <section className="pt-12 border-t border-neutral-200">
          <h2 className="font-serif text-2xl font-bold text-neutral-900 mb-8">
            Complementary Silhouettes
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {similar.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
