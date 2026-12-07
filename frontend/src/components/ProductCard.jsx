import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';

function optimizeImageUrl(imageUrl, width) {
  if (!imageUrl?.startsWith('https://images.unsplash.com/')) return imageUrl;

  const url = new URL(imageUrl);
  url.searchParams.set('auto', 'format');
  url.searchParams.set('fit', 'crop');
  url.searchParams.set('w', String(width));
  url.searchParams.set('q', '75');
  return url.toString();
}

export default function ProductCard({ product }) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const wishlisted = isInWishlist(product.id);

  const price = Number(product.price);
  const discountPrice = product.discountPrice ? Number(product.discountPrice) : null;
  const primaryImg = optimizeImageUrl(
    product.primaryImageUrl || product.images?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80',
    480
  );
  const secondaryImg = product.images?.[1]?.imageUrl || primaryImg;

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await addToCart(product.id, 'M', 'Default', 1);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="group relative flex flex-col bg-white border border-neutral-200/60 rounded-sm overflow-hidden hover:shadow-lg transition-all duration-300">
      {/* Image Canvas with hover flip */}
      <Link to={`/products/${product.id}`} className="relative aspect-[3/4] overflow-hidden bg-neutral-100 block">
        <img
          src={primaryImg}
          alt={product.title}
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out"
          loading="lazy"
          decoding="async"
        />

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
          {product.isFeatured && (
            <span className="bg-black text-white text-[9px] uppercase tracking-widest font-semibold px-2 py-0.5">
              Featured
            </span>
          )}
          {discountPrice && (
            <span className="bg-amber-800 text-white text-[9px] uppercase tracking-widest font-semibold px-2 py-0.5">
              Save {Math.round(((price - discountPrice) / price) * 100)}%
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product);
          }}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-neutral-800 hover:text-rose-600 hover:bg-white shadow transition-all z-10"
          title="Toggle Wishlist"
        >
          <Heart size={16} className={wishlisted ? 'fill-rose-600 text-rose-600' : ''} />
        </button>

        {/* Quick Add To Bag overlay */}
        <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex justify-center">
          <button
            onClick={handleQuickAdd}
            className="w-full bg-white text-black text-xs font-semibold uppercase tracking-wider py-2.5 rounded shadow hover:bg-neutral-100 flex items-center justify-center gap-1.5 transition-colors"
          >
            <ShoppingBag size={14} /> Quick Add to Bag
          </button>
        </div>
      </Link>

      {/* Details */}
      <div className="p-4 flex flex-col flex-1 justify-between">
        <div>
          <div className="flex items-center justify-between text-[11px] text-neutral-400 uppercase tracking-widest mb-1">
            <span>{product.brand?.name || 'StyleMatch'}</span>
            <div className="flex items-center text-amber-600 font-semibold gap-0.5">
              <Star size={11} className="fill-amber-500 text-amber-500" />
              <span>{product.rating || '4.8'}</span>
            </div>
          </div>

          <Link to={`/products/${product.id}`} className="block">
            <h3 className="font-serif text-sm text-neutral-900 group-hover:text-black line-clamp-1 font-medium transition-colors">
              {product.title}
            </h3>
          </Link>
          
          <p className="text-[11px] text-neutral-500 mt-1 capitalize">
            {product.occasion?.toLowerCase()} • {product.styleTag?.toLowerCase()}
          </p>
        </div>

        {/* Price display */}
        <div className="mt-3 flex items-baseline gap-2">
          {discountPrice ? (
            <>
              <span className="font-semibold text-sm text-neutral-950">₹{discountPrice.toLocaleString('en-IN')}</span>
              <span className="text-xs text-neutral-400 line-through">₹{price.toLocaleString('en-IN')}</span>
            </>
          ) : (
            <span className="font-semibold text-sm text-neutral-950">₹{price.toLocaleString('en-IN')}</span>
          )}
        </div>
      </div>
    </div>
  );
}
