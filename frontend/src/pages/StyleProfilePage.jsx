import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Sparkles, Check, ArrowRight } from 'lucide-react';

const STYLES = ['Minimalist', 'Old Money', 'Casual Luxury', 'Streetwear', 'Formal Tailoring', 'Bohemian'];
const COLORS = ['Monochrome Noir', 'Warm Oatmeal & Sand', 'Navy & Midnight', 'Earthy Olive', 'Burgundy', 'Champagne'];
const OCCASIONS = ['Executive Workwear', 'Casual Weekend', 'Cocktail & Party', 'Black Tie Formal', 'Date Night', 'Resort Vacation'];
const BUDGETS = ['BUDGET (Under ₹3,000)', 'MID_RANGE (₹3,000 - ₹8,000)', 'PREMIUM (₹8,000 - ₹15,000)', 'LUXURY (Above ₹15,000)'];

export default function StyleProfilePage() {
  const navigate = useNavigate();
  const [selectedStyles, setSelectedStyles] = useState(['Minimalist']);
  const [selectedColors, setSelectedColors] = useState(['Warm Oatmeal & Sand']);
  const [selectedOccasions, setSelectedOccasions] = useState(['Casual Weekend', 'Executive Workwear']);
  const [budgetRange, setBudgetRange] = useState('PREMIUM (₹8,000 - ₹15,000)');
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/user/style-preferences')
      .then((res) => {
        if (res.data?.success && res.data.data) {
          const pref = res.data.data;
          if (pref.preferredStyles) setSelectedStyles(pref.preferredStyles.split(','));
          if (pref.preferredColors) setSelectedColors(pref.preferredColors.split(','));
          if (pref.preferredOccasions) setSelectedOccasions(pref.preferredOccasions.split(','));
          if (pref.budgetRange) setBudgetRange(pref.budgetRange);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const toggleItem = (list, setList, item) => {
    if (list.includes(item)) {
      setList(list.filter(i => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/user/style-preferences', {
        preferredStyles: selectedStyles.join(','),
        preferredColors: selectedColors.join(','),
        preferredOccasions: selectedOccasions.join(','),
        budgetRange
      });
      setSaved(true);
      setTimeout(() => navigate('/recommendations'), 1500);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      
      <div className="text-center max-w-xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-1.5 text-amber-700 text-xs uppercase tracking-[0.25em] font-bold">
          <Sparkles size={14} /> Style DNA Calibration
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">
          Your Personal Style Profile
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
          Calibrate your fashion preferences so our recommendation engine can curate bespoke outfits matched precisely to your taste.
        </p>
      </div>

      {saved && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg flex items-center justify-center gap-2">
          <Check size={16} />
          <span>Style DNA saved! Directing you to your tailored AI Outfits...</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-10 space-y-8 shadow-sm">
        
        {/* Preferred Styles */}
        <div>
          <h3 className="font-serif text-base font-bold text-neutral-900 mb-1">
            1. Preferred Aesthetics & Silhouettes
          </h3>
          <p className="text-xs text-neutral-400 mb-3">Select all styles that appeal to your wardrobe taste</p>
          <div className="flex flex-wrap gap-2.5">
            {STYLES.map((st) => (
              <button
                type="button"
                key={st}
                onClick={() => toggleItem(selectedStyles, setSelectedStyles, st)}
                className={`text-xs px-4 py-2.5 rounded-full border transition-all ${
                  selectedStyles.includes(st)
                    ? 'bg-black text-white border-black shadow'
                    : 'bg-neutral-50 border-neutral-200 text-neutral-700 hover:border-black'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Preferred Colors */}
        <div>
          <h3 className="font-serif text-base font-bold text-neutral-900 mb-1">
            2. Primary Color Preferences
          </h3>
          <p className="text-xs text-neutral-400 mb-3">Which tonal palettes do you wear most frequently?</p>
          <div className="flex flex-wrap gap-2.5">
            {COLORS.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => toggleItem(selectedColors, setSelectedColors, c)}
                className={`text-xs px-4 py-2.5 rounded-full border transition-all ${
                  selectedColors.includes(c)
                    ? 'bg-black text-white border-black shadow'
                    : 'bg-neutral-50 border-neutral-200 text-neutral-700 hover:border-black'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Preferred Occasions */}
        <div>
          <h3 className="font-serif text-base font-bold text-neutral-900 mb-1">
            3. Frequent Dressing Occasions
          </h3>
          <p className="text-xs text-neutral-400 mb-3">Where will you be wearing your StyleMatch curations?</p>
          <div className="flex flex-wrap gap-2.5">
            {OCCASIONS.map((occ) => (
              <button
                type="button"
                key={occ}
                onClick={() => toggleItem(selectedOccasions, setSelectedOccasions, occ)}
                className={`text-xs px-4 py-2.5 rounded-full border transition-all ${
                  selectedOccasions.includes(occ)
                    ? 'bg-black text-white border-black shadow'
                    : 'bg-neutral-50 border-neutral-200 text-neutral-700 hover:border-black'
                }`}
              >
                {occ}
              </button>
            ))}
          </div>
        </div>

        {/* Budget Tier */}
        <div>
          <h3 className="font-serif text-base font-bold text-neutral-900 mb-1">
            4. Typical Spending Boundary
          </h3>
          <p className="text-xs text-neutral-400 mb-3">Your preferred tier per outfit ensemble</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {BUDGETS.map((b) => (
              <label
                key={b}
                className={`p-3.5 rounded-lg border-2 text-xs font-semibold cursor-pointer flex items-center justify-between ${
                  budgetRange === b ? 'border-black bg-neutral-50' : 'border-neutral-200 text-neutral-700'
                }`}
              >
                <span>{b}</span>
                <input
                  type="radio"
                  name="budgetRange"
                  value={b}
                  checked={budgetRange === b}
                  onChange={() => setBudgetRange(b)}
                  className="accent-black"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-neutral-100 flex justify-center">
          <button
            type="submit"
            disabled={loading}
            className="bg-black hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-[0.2em] px-10 py-4 rounded shadow-lg flex items-center gap-2 transition-transform transform active:scale-95"
          >
            {loading ? 'Saving DNA...' : 'Save Preferences & View AI Outfits'} <ArrowRight size={14} />
          </button>
        </div>

      </form>

    </div>
  );
}
