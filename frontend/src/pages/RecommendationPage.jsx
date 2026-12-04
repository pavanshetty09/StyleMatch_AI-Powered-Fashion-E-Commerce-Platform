import React, { useState } from 'react';
import api from '../services/api';
import OutfitCard from '../components/OutfitCard';
import ProductCard from '../components/ProductCard';
import { Sparkles, Sliders, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

export default function RecommendationPage() {
  const [audience, setAudience] = useState('');
  const [occasion, setOccasion] = useState('CASUAL');
  const [style, setStyle] = useState('MINIMALIST');
  const [budget, setBudget] = useState(15000);
  const [color, setColor] = useState('Neutral');

  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setRecommendations(null);
    setLoading(true);
    try {
      const res = await api.post('/recommendations/generate', {
        audience,
        occasion,
        style,
        budget,
        color
      });
      if (res.data?.success) {
        setRecommendations(res.data.data);
      } else {
        setError(res.data?.message || 'The stylist could not generate recommendations. Please try again.');
      }
    } catch (err) {
      console.error(err);
      const responseMessage = err.response?.data?.message;
      const backendUnavailable = err.code === 'ERR_NETWORK'
        || (err.response?.status === 500 && !responseMessage);
      setError(
        responseMessage
        || (backendUnavailable
          ? 'Unable to reach the backend. Start it with run-backend-h2.bat, then try again.'
          : err.message || 'The stylist could not generate recommendations. Please try again.')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* Header */}
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 text-amber-700 text-xs uppercase tracking-[0.25em] font-bold">
          <Sparkles size={14} /> Style Intelligence Algorithm
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900 mt-2">
          AI Fashion Stylist & Outfit Recommender
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 mt-2 leading-relaxed">
          Configure your situational parameters. Our engine evaluates silhouette proportions, color affinities, and price caps to return harmonized complete outfits and individual pieces.
        </p>
      </div>

      {/* Interactive Controls Card */}
      <form onSubmit={handleGenerate} className="bg-white border border-neutral-200/90 rounded-2xl p-6 sm:p-8 shadow-sm space-y-8">
        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">

          {/* Audience */}
          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-900 mb-2">
              1. Shop For
            </label>
            <select
              required
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="w-full text-xs bg-neutral-100 rounded-lg p-3 border border-neutral-200 focus:outline-none focus:border-black font-medium"
            >
              <option value="" disabled>Select an audience</option>
              <option value="MEN">Men</option>
              <option value="WOMEN">Women</option>
              <option value="CHILDREN">Children</option>
              <option value="UNISEX">Unisex</option>
            </select>
          </div>
          
          {/* Occasion */}
          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-900 mb-2">
              2. Event / Occasion
            </label>
            <select
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              className="w-full text-xs bg-neutral-100 rounded-lg p-3 border border-neutral-200 focus:outline-none focus:border-black font-medium"
            >
              <option value="CASUAL">Casual Weekend / Brunch</option>
              <option value="WORKWEAR">Boardroom / Executive Workwear</option>
              <option value="PARTY">Cocktail & Evening Party</option>
              <option value="FORMAL">Black Tie Gala / Red Carpet</option>
              <option value="DATE_NIGHT">Intimate Date Night</option>
              <option value="VACATION">Mediterranean Summer Resort</option>
            </select>
          </div>

          {/* Style Aesthetic */}
          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-900 mb-2">
              3. Desired Aesthetic
            </label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full text-xs bg-neutral-100 rounded-lg p-3 border border-neutral-200 focus:outline-none focus:border-black font-medium"
            >
              <option value="MINIMALIST">Minimalist Architecture</option>
              <option value="OLD_MONEY">Old Money / Quiet Luxury</option>
              <option value="LUXURY">Contemporary Haute Couture</option>
              <option value="STREETWEAR">Elevated Streetwear Tailoring</option>
              <option value="BOHEMIAN">Fluid Modern Bohemian</option>
            </select>
          </div>

          {/* Color Palette */}
          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-900 mb-2">
              4. Color Direction
            </label>
            <select
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-full text-xs bg-neutral-100 rounded-lg p-3 border border-neutral-200 focus:outline-none focus:border-black font-medium"
            >
              <option value="Neutral">Oatmeal, Ecru, Sand Neutrals</option>
              <option value="Monochrome">Strict Noir & Crisp White</option>
              <option value="Navy">Classic Midnight Navy</option>
              <option value="Earth">Olive, Moss & Charcoal</option>
            </select>
          </div>

          {/* Budget Range */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs uppercase tracking-wider font-semibold text-neutral-900">
                5. Maximum Budget
              </label>
              <span className="font-serif text-sm font-bold text-black">₹{budget.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min="3000"
              max="50000"
              step="1000"
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full accent-black cursor-pointer"
            />
          </div>

        </div>

        <div className="pt-2 flex justify-center">
          <button
            type="submit"
            disabled={loading}
            className="bg-black hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-[0.2em] px-10 py-4 rounded shadow-lg flex items-center gap-2 transition-transform transform active:scale-95 disabled:bg-neutral-400"
          >
            <Sparkles size={16} className="text-amber-400" />
            {loading ? 'Synthesizing Wardrobe...' : 'Generate Stylist Recommendations'}
          </button>
        </div>
      </form>

      {/* Recommendation Results */}
      {recommendations && (
        <div className="space-y-12 animate-fade-in">
          
          {/* AI Stylist Note Banner */}
          <div className="bg-neutral-900 text-white p-6 sm:p-8 rounded-xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
                <CheckCircle2 size={16} /> Stylist Match Score: {recommendations.matchScore}%
              </div>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-light">
                "{recommendations.aiStylistNote}"
              </p>
            </div>
          </div>

          {/* Recommended Outfits */}
          {recommendations.outfits?.length > 0 && (
            <section className="space-y-6">
              <h2 className="font-serif text-2xl font-bold text-neutral-900">
                Calibrated Outfits for You
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {recommendations.outfits.map((outfit) => (
                  <OutfitCard key={outfit.id} outfit={outfit} />
                ))}
              </div>
            </section>
          )}

          {/* Matching Products */}
          {recommendations.products?.length > 0 && (
            <section className="space-y-6">
              <h2 className="font-serif text-2xl font-bold text-neutral-900">
                Matching Wardrobe Elements
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {recommendations.products.map((prod) => (
                  <ProductCard key={prod.id} product={prod} />
                ))}
              </div>
            </section>
          )}

          {recommendations.outfits?.length === 0 && recommendations.products?.length === 0 && (
            <div className="rounded-xl border border-neutral-200 bg-white p-8 text-center space-y-2">
              <h2 className="font-serif text-xl font-bold text-neutral-900">No recommendations found</h2>
              <p className="text-sm text-neutral-500">
                Try another audience, occasion, style, or a higher budget.
              </p>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
