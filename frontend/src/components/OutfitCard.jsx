import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function OutfitCard({ outfit }) {
  const { addToCart } = useCart();

  const handleAddEntireOutfit = async () => {
    if (outfit.items) {
      for (const item of outfit.items) {
        if (item.product) {
          await addToCart(item.product.id, 'M', 'Default', 1);
        }
      }
    }
  };

  const totalPrice = Number(outfit.totalPrice);
  const discountPrice = outfit.discountPrice ? Number(outfit.discountPrice) : null;

  return (
    <div className="group bg-white border border-neutral-200/80 rounded overflow-hidden flex flex-col hover:shadow-xl transition-all duration-300">
      {/* Outfit Hero Photography */}
      <div className="relative aspect-[4/5] bg-neutral-100 overflow-hidden">
        <img
          src={outfit.imageUrl || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80'}
          alt={outfit.title}
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out"
          loading="lazy"
          decoding="async"
        />

        <div className="absolute top-3 left-3 bg-black/85 backdrop-blur-sm text-white text-[9px] uppercase tracking-[0.2em] px-2.5 py-1 font-semibold">
          {outfit.occasion} • {outfit.styleType}
        </div>

        {discountPrice && (
          <div className="absolute bottom-3 right-3 bg-amber-800 text-white text-[10px] uppercase tracking-wider px-2.5 py-1 font-bold">
            Bundle Save 15%
          </div>
        )}
      </div>

      {/* Outfit Contents */}
      <div className="p-5 flex flex-col flex-1 justify-between">
        <div>
          <h3 className="font-serif text-lg font-bold text-neutral-900 line-clamp-1">
            {outfit.title}
          </h3>
          <p className="text-neutral-500 text-xs mt-1.5 line-clamp-2 leading-relaxed">
            {outfit.description}
          </p>

          {/* Included Garments Thumbnails */}
          {outfit.items && outfit.items.length > 0 && (
            <div className="mt-4 pt-3 border-t border-neutral-100">
              <span className="text-[10px] tracking-widest text-neutral-400 uppercase font-semibold block mb-2">
                Included in Complete Look ({outfit.items.length} items):
              </span>
              <div className="flex items-center space-x-2">
                {outfit.items.slice(0, 4).map((item, idx) => (
                  <div key={idx} className="relative w-12 h-14 rounded bg-neutral-100 overflow-hidden border border-neutral-200" title={item.product?.title}>
                    <img
                      src={item.product?.primaryImageUrl || item.product?.images?.[0]?.imageUrl}
                      alt={item.product?.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                ))}
                {outfit.items.length > 4 && (
                  <span className="text-[11px] text-neutral-500 font-medium">+{outfit.items.length - 4} more</span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Pricing & Add All to Cart */}
        <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-neutral-400 uppercase tracking-widest block">Complete Outfit</span>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-lg font-bold text-black">
                ₹{(discountPrice || totalPrice).toLocaleString('en-IN')}
              </span>
              {discountPrice && (
                <span className="text-xs text-neutral-400 line-through">
                  ₹{totalPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
          </div>

          <button
            onClick={handleAddEntireOutfit}
            className="bg-black hover:bg-neutral-800 text-white text-xs font-semibold tracking-wider uppercase px-4 py-2.5 rounded flex items-center gap-1.5 transition-colors"
          >
            <ShoppingBag size={14} /> Buy Full Look
          </button>
        </div>
      </div>
    </div>
  );
}
