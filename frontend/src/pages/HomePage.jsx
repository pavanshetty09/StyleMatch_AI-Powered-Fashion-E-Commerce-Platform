import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import OutfitCard from '../components/OutfitCard';
import { Sparkles, Layers, ArrowRight, ShieldCheck, Truck, RefreshCw } from 'lucide-react';

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [featuredOutfits, setFeaturedOutfits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/products/featured'),
      api.get('/outfits/featured')
    ])
      .then(([prodRes, outfitRes]) => {
        if (prodRes.data?.success) setFeaturedProducts(prodRes.data.data.slice(0, 8));
        if (outfitRes.data?.success) setFeaturedOutfits(outfitRes.data.data.slice(0, 3));
      })
      .catch((err) => console.error('Failed to load home data', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-20 pb-20">
      
      {/* Editorial Fashion Hero Banner */}
      <section className="relative min-h-[82vh] flex items-center justify-center bg-neutral-900 text-white overflow-hidden">
        {/* Background photo */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&q=75"
            alt="StyleMatch High Fashion Hero"
            className="w-full h-full object-cover object-center opacity-45 scale-105"
            fetchPriority="high"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-4xl mx-auto text-center px-4 sm:px-6 space-y-6">
          <span className="inline-block bg-white/10 backdrop-blur-md text-neutral-200 border border-white/20 text-[10px] sm:text-xs uppercase tracking-[0.3em] font-semibold px-4 py-1.5 rounded-full">
            Autumn / Winter Capsule Curation
          </span>

          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-white leading-tight">
            Outfits Designed By Style, <br />
            <span className="italic font-normal font-serif text-neutral-300">Powered by AI.</span>
          </h1>

          <p className="text-neutral-300 text-sm sm:text-base max-w-2xl mx-auto font-light leading-relaxed tracking-wide">
            Transcend standard shopping. Discover complete, harmonious outfit combinations calibrated to your individual aesthetic, occasion, and budget.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              to="/recommendations"
              className="w-full sm:w-auto bg-white text-black hover:bg-neutral-100 text-xs uppercase tracking-[0.2em] font-bold px-8 py-4 rounded shadow-xl flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5"
            >
              <Sparkles size={16} className="text-amber-700" /> Discover My AI Outfits
            </Link>
            <Link
              to="/outfit-builder"
              className="w-full sm:w-auto bg-black/60 hover:bg-black/90 border border-white/30 text-white text-xs uppercase tracking-[0.2em] font-bold px-8 py-4 rounded backdrop-blur-md flex items-center justify-center gap-2 transition-all"
            >
              <Layers size={16} /> Open Outfit Canvas
            </Link>
          </div>
        </div>
      </section>

      {/* Brand Value Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-8 border-y border-neutral-200">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-neutral-100 rounded-lg text-neutral-900"><Sparkles size={22} /></div>
            <div>
              <h4 className="font-serif text-base font-bold text-neutral-900">AI-Powered Styling</h4>
              <p className="text-xs text-neutral-500 mt-1 leading-relaxed">Algorithmic harmony analyzing silhouettes, color theory, and event dress codes.</p>
            </div>
          </div>
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-neutral-100 rounded-lg text-neutral-900"><Layers size={22} /></div>
            <div>
              <h4 className="font-serif text-base font-bold text-neutral-900">Complete Look Purchases</h4>
              <p className="text-xs text-neutral-500 mt-1 leading-relaxed">Shop individual garments or acquire an entire coordinated look with bundled savings.</p>
            </div>
          </div>
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-neutral-100 rounded-lg text-neutral-900"><ShieldCheck size={22} /></div>
            <div>
              <h4 className="font-serif text-base font-bold text-neutral-900">Razorpay Verified Secure</h4>
              <p className="text-xs text-neutral-500 mt-1 leading-relaxed">256-bit encrypted card, UPI, netbanking checkout backed by authentic signatures.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Curated Outfits */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
          <div>
            <span className="text-[11px] uppercase tracking-[0.25em] font-semibold text-neutral-400 block mb-1">
              Bespoke Combinations
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">
              Curated Complete Outfits
            </h2>
          </div>
          <Link
            to="/outfit-builder"
            className="mt-4 md:mt-0 text-xs uppercase tracking-[0.15em] font-bold text-black flex items-center gap-1.5 hover:gap-2.5 transition-all"
          >
            Build Custom Outfit <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredOutfits.map((outfit) => (
            <OutfitCard key={outfit.id} outfit={outfit} />
          ))}
        </div>
      </section>

      {/* Shop by Occasion */}
      <section className="bg-neutral-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-[11px] uppercase tracking-[0.25em] font-semibold text-neutral-500 block mb-1">
              Event Ready Wardrobes
            </span>
            <h2 className="font-serif text-3xl font-bold text-neutral-900">
              Shop by Occasion
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            {[
              { title: 'Workwear Dresses', occasion: 'WORKWEAR', img: 'https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=600&q=80' },
              { title: 'Date Night Dresses', occasion: 'DATE_NIGHT', img: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600&q=80' },
              { title: 'Party & Cocktail Dresses', occasion: 'PARTY', img: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&q=80' },
              { title: 'Casual Dresses', occasion: 'CASUAL', img: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&q=80' },
              { title: 'Formal & Gala Dresses', occasion: 'FORMAL', img: 'https://images.unsplash.com/photo-1518622358385-8ea7d0794bf6?w=600&q=80' },
              { title: 'Vacation & Resort Dresses', occasion: 'VACATION', img: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600&q=80' },
            ].map((item, idx) => (
              <Link
                key={idx}
                to={`/shop?category=dresses&occasion=${item.occasion}`}
                className="group relative h-72 rounded overflow-hidden shadow"
              >
                <img
                  src={item.img}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-5 text-white">
                  <h3 className="font-serif text-lg font-bold">{item.title}</h3>
                  <span className="text-[10px] uppercase tracking-widest text-neutral-300 group-hover:text-white flex items-center gap-1 mt-1">
                    Explore Looks <ArrowRight size={10} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Catalog Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
          <div>
            <span className="text-[11px] uppercase tracking-[0.25em] font-semibold text-neutral-400 block mb-1">
              Artisanal Silhouettes
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">
              New Season Arrivals
            </h2>
          </div>
          <Link
            to="/shop"
            className="mt-4 md:mt-0 text-xs uppercase tracking-[0.15em] font-bold text-black flex items-center gap-1.5 hover:gap-2.5 transition-all"
          >
            View Full Collection <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Interactive AI Stylist Callout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-2xl bg-neutral-900 text-white overflow-hidden p-8 sm:p-14 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="relative z-10 max-w-xl space-y-4">
            <span className="inline-flex items-center gap-1.5 text-amber-400 text-xs uppercase tracking-[0.25em] font-bold">
              <Sparkles size={14} /> Algorithmic Personal Shopper
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold leading-tight">
              Unsure How To Style Your Next Occasion?
            </h2>
            <p className="text-neutral-300 text-xs sm:text-sm leading-relaxed">
              Input your dress code, desired aesthetic tone, and spending boundary. Our AI engine generates harmonized ensembles ready to add to your wardrobe in one click.
            </p>
            <div className="pt-2">
              <Link
                to="/recommendations"
                className="inline-block bg-white text-black hover:bg-neutral-100 text-xs uppercase tracking-[0.2em] font-bold px-7 py-3.5 rounded shadow-lg transition-transform transform hover:-translate-y-0.5"
              >
                Launch AI Style Wizard
              </Link>
            </div>
          </div>

          <div className="relative z-10 lg:w-1/3 w-full flex justify-center">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-xl space-y-3 w-full max-w-sm">
              <div className="flex items-center justify-between text-xs border-b border-white/10 pb-2">
                <span className="text-neutral-400">Match Confidence</span>
                <span className="text-emerald-400 font-bold">98.4%</span>
              </div>
              <div className="flex items-center justify-between text-xs border-b border-white/10 pb-2">
                <span className="text-neutral-400">Target Aesthetic</span>
                <span className="text-neutral-200">Minimalist Executive</span>
              </div>
              <div className="flex items-center justify-between text-xs pb-1">
                <span className="text-neutral-400">Color Palette</span>
                <span className="text-neutral-200">Camel • Slate • Espresso</span>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
