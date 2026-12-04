import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { Layers, Plus, Trash2, ShoppingBag, Check, Sparkles } from 'lucide-react';

const SLOTS = [
  { id: 'TOP', label: '1. Top / Shirt', categorySlug: 'tops-shirts' },
  { id: 'BOTTOM', label: '2. Trousers / Denim', categorySlug: 'trousers-tailoring' },
  { id: 'JACKET', label: '3. Coat / Jacket', categorySlug: 'outerwear-coats' },
  { id: 'FOOTWEAR', label: '4. Footwear / Loafers', categorySlug: 'footwear' },
  { id: 'ACCESSORY', label: '5. Bag / Accessory', categorySlug: 'accessories' }
];

export default function OutfitBuilderPage() {
  const { addToCart } = useCart();
  const [selectedGarments, setSelectedGarments] = useState({
    TOP: null,
    BOTTOM: null,
    JACKET: null,
    FOOTWEAR: null,
    ACCESSORY: null
  });

  const [activeSlot, setActiveSlot] = useState(null);
  const [catalogItems, setCatalogItems] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // When opening a slot to choose a garment, load matching items
  const openSlotPicker = async (slot) => {
    setActiveSlot(slot);
    setLoadingCatalog(true);
    try {
      const res = await api.get(`/products?category=${slot.categorySlug}&size=12`);
      if (res.data?.success) {
        setCatalogItems(res.data.data.content || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingCatalog(false);
    }
  };

  const selectItemForSlot = (item) => {
    if (!activeSlot) return;
    setSelectedGarments(prev => ({ ...prev, [activeSlot.id]: item }));
    setActiveSlot(null);
  };

  const removeSlotItem = (slotId) => {
    setSelectedGarments(prev => ({ ...prev, [slotId]: null }));
  };

  // Real-time calculation of total outfit price
  const activeItems = Object.values(selectedGarments).filter(Boolean);
  const totalOutfitPrice = activeItems.reduce((sum, item) => {
    const p = item.discountPrice ? Number(item.discountPrice) : Number(item.price);
    return sum + p;
  }, 0);

  // Bundle discount 10% when at least 3 pieces are chosen
  const bundleDiscount = activeItems.length >= 3 ? Math.round(totalOutfitPrice * 0.1) : 0;
  const finalOutfitPrice = totalOutfitPrice - bundleDiscount;

  const handleAddFullOutfitToCart = async () => {
    if (activeItems.length === 0) return;
    try {
      for (const item of activeItems) {
        await addToCart(item.id, 'M', 'Default', 1);
      }
      setToastMessage('Complete outfit added to your shopping bag!');
      setTimeout(() => setToastMessage(''), 3500);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-black text-white text-xs px-5 py-3 rounded-lg shadow-2xl flex items-center gap-2">
          <Check size={16} className="text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="max-w-2xl">
        <span className="text-[11px] uppercase tracking-[0.25em] font-semibold text-neutral-400 block mb-1">
          Interactive Styling Studio
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">
          Visual Outfit Builder
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 mt-2 leading-relaxed">
          Assemble coordinated fashion ensembles slot by slot. Review tonal harmony, compute collective pricing, and transfer the entire ensemble to your bag in one motion.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left: The 5 Outfit Slots Canvas */}
        <div className="lg:col-span-8 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {SLOTS.map((slot) => {
              const currentItem = selectedGarments[slot.id];
              return (
                <div
                  key={slot.id}
                  className="bg-white border border-neutral-200/90 rounded-lg p-4 flex flex-col justify-between min-h-[320px] hover:border-black transition-all"
                >
                  <div className="flex items-center justify-between text-xs pb-2 border-b border-neutral-100">
                    <span className="font-semibold text-neutral-800">{slot.label}</span>
                    {currentItem && (
                      <button
                        onClick={() => removeSlotItem(slot.id)}
                        className="text-neutral-400 hover:text-rose-600 transition-colors"
                        title="Remove"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>

                  {currentItem ? (
                    <div className="my-3 space-y-2">
                      <div className="aspect-[3/4] bg-neutral-100 rounded overflow-hidden">
                        <img
                          src={currentItem.primaryImageUrl || currentItem.images?.[0]?.imageUrl}
                          alt={currentItem.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <h4 className="font-serif text-xs font-bold text-neutral-900 line-clamp-1">{currentItem.title}</h4>
                      <p className="text-xs font-semibold text-black">
                        ₹{(currentItem.discountPrice || currentItem.price).toLocaleString('en-IN')}
                      </p>
                    </div>
                  ) : (
                    <div className="my-auto py-10 flex flex-col items-center justify-center text-center space-y-2">
                      <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400">
                        <Plus size={20} />
                      </div>
                      <span className="text-xs text-neutral-400">Empty Slot</span>
                    </div>
                  )}

                  <button
                    onClick={() => openSlotPicker(slot)}
                    className="w-full py-2 bg-neutral-100 hover:bg-black hover:text-white text-neutral-800 text-xs font-semibold uppercase tracking-wider rounded transition-colors"
                  >
                    {currentItem ? 'Change Piece' : '+ Choose Piece'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Outfit Summary & Checkout Card */}
        <div className="lg:col-span-4">
          <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-6 sticky top-28 shadow-sm">
            <div className="border-b border-neutral-100 pb-4">
              <span className="text-[10px] uppercase tracking-widest text-neutral-400 block mb-1">Ensemble Summary</span>
              <h3 className="font-serif text-xl font-bold text-neutral-900">Custom Outfit</h3>
              <p className="text-xs text-neutral-500 mt-1">{activeItems.length} of 5 garments configured</p>
            </div>

            {/* Configured pieces preview list */}
            <div className="space-y-3">
              {activeItems.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs py-1">
                  <span className="line-clamp-1 text-neutral-700 max-w-[200px]">{item.title}</span>
                  <span className="font-semibold text-neutral-900">
                    ₹{(item.discountPrice || item.price).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
              {activeItems.length === 0 && (
                <p className="text-xs text-neutral-400 italic">Select garments using the slots on the left.</p>
              )}
            </div>

            {/* Price Calculations */}
            <div className="pt-4 border-t border-neutral-100 space-y-2 text-xs">
              <div className="flex justify-between text-neutral-600">
                <span>Garments Subtotal:</span>
                <span>₹{totalOutfitPrice.toLocaleString('en-IN')}</span>
              </div>
              {bundleDiscount > 0 && (
                <div className="flex justify-between text-amber-800 font-semibold">
                  <span>Complete Look Discount (10%):</span>
                  <span>-₹{bundleDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-serif font-bold text-black pt-2 border-t border-neutral-100">
                <span>Outfit Total:</span>
                <span>₹{finalOutfitPrice.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              onClick={handleAddFullOutfitToCart}
              disabled={activeItems.length === 0}
              className="w-full bg-black hover:bg-neutral-800 disabled:bg-neutral-300 text-white text-xs font-bold uppercase tracking-[0.2em] py-4 rounded shadow-md flex items-center justify-center gap-2 transition-colors"
            >
              <ShoppingBag size={16} /> Add Full Outfit to Bag
            </button>

            {activeItems.length >= 3 && (
              <div className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200/60 p-3 rounded text-center">
                ✨ 10% Bundle discount unlocked for curating 3+ pieces!
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Modal / Drawer for Slot Selection */}
      {activeSlot && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-neutral-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-neutral-400">Selecting for</span>
                <h3 className="font-serif text-lg font-bold text-neutral-900">{activeSlot.label}</h3>
              </div>
              <button onClick={() => setActiveSlot(null)} className="text-neutral-400 hover:text-black">
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              {loadingCatalog ? (
                <p className="text-center py-10 text-xs">Loading available catalog pieces...</p>
              ) : catalogItems.length === 0 ? (
                <p className="text-center py-10 text-xs text-neutral-500">No items available in this category.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {catalogItems.map((prod) => (
                    <div
                      key={prod.id}
                      onClick={() => selectItemForSlot(prod)}
                      className="border border-neutral-200 hover:border-black rounded p-3 cursor-pointer transition-all flex flex-col justify-between group"
                    >
                      <div className="aspect-[3/4] bg-neutral-100 rounded overflow-hidden mb-2">
                        <img
                          src={prod.primaryImageUrl || prod.images?.[0]?.imageUrl}
                          alt={prod.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <h4 className="font-serif text-xs font-bold text-neutral-900 line-clamp-1">{prod.title}</h4>
                      <p className="text-xs font-semibold text-black mt-1">
                        ₹{(prod.discountPrice || prod.price).toLocaleString('en-IN')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
