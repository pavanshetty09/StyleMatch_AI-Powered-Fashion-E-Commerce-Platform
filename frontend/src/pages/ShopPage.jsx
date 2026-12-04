import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import { Filter, X, SlidersHorizontal, ArrowUpDown } from 'lucide-react';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const selectedCategory = searchParams.get('category') || '';
  const selectedBrand = searchParams.get('brand') || '';
  const selectedOccasion = searchParams.get('occasion') || '';
  const selectedStyle = searchParams.get('styleTag') || '';
  const selectedGender = searchParams.get('gender') || '';
  const searchQuery = searchParams.get('query') || '';
  const sortBy = searchParams.get('sortBy') || 'createdAt';
  const sortDir = searchParams.get('sortDir') || 'desc';

  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/categories'),
      api.get('/brands')
    ]).then(([catRes, brandRes]) => {
      if (catRes.data?.success) setCategories(catRes.data.data);
      if (brandRes.data?.success) setBrands(brandRes.data.data);
    });
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [searchParams]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams(searchParams);
      if (!params.has('size')) params.set('size', '60');
      const res = await api.get(`/products?${params.toString()}`);
      if (res.data?.success) {
        setProducts(res.data.data.content || []);
      }
    } catch (err) {
      console.error('Failed to fetch products', err);
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearchParams({});
    setMinPrice('');
    setMaxPrice('');
  };

  const renderFilterOptions = () => (
    <>
      {/* Gender */}
      <div>
        <h4 className="uppercase tracking-wider font-semibold text-neutral-900 mb-3">Shop By</h4>
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: 'All', value: '' },
            { label: 'Men', value: 'MEN' },
            { label: 'Women', value: 'WOMEN' },
            { label: 'Children', value: 'CHILDREN' }
          ].map((gender) => (
            <button
              key={gender.label}
              onClick={() => updateFilter('gender', gender.value)}
              className={`text-[11px] px-2.5 py-1 rounded border transition-colors ${
                selectedGender === gender.value ? 'bg-black text-white border-black' : 'border-neutral-300 text-neutral-600 hover:border-black'
              }`}
            >
              {gender.label}
            </button>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div>
        <h4 className="uppercase tracking-wider font-semibold text-neutral-900 mb-3">Categories</h4>
        <div className="space-y-2">
          <button
            onClick={() => updateFilter('category', '')}
            className={`block w-full text-left py-0.5 ${!selectedCategory ? 'font-bold text-black' : 'text-neutral-500 hover:text-black'}`}
          >
            All Garments
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => updateFilter('category', category.slug)}
              className={`block w-full text-left py-0.5 ${selectedCategory === category.slug ? 'font-bold text-black' : 'text-neutral-500 hover:text-black'}`}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      {/* Occasion */}
      <div>
        <h4 className="uppercase tracking-wider font-semibold text-neutral-900 mb-3">Occasion</h4>
        <div className="flex flex-wrap gap-1.5">
          {['CASUAL', 'FORMAL', 'WORKWEAR', 'PARTY', 'DATE_NIGHT', 'VACATION'].map((occasion) => (
            <button
              key={occasion}
              onClick={() => updateFilter('occasion', selectedOccasion === occasion ? '' : occasion)}
              className={`text-[11px] px-2.5 py-1 rounded border transition-colors ${
                selectedOccasion === occasion ? 'bg-black text-white border-black' : 'border-neutral-300 text-neutral-600 hover:border-black'
              }`}
            >
              {occasion.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Style Aesthetic */}
      <div>
        <h4 className="uppercase tracking-wider font-semibold text-neutral-900 mb-3">Style Aesthetic</h4>
        <div className="flex flex-wrap gap-1.5">
          {['MINIMALIST', 'LUXURY', 'STREETWEAR', 'OLD_MONEY', 'BOHEMIAN'].map((style) => (
            <button
              key={style}
              onClick={() => updateFilter('styleTag', selectedStyle === style ? '' : style)}
              className={`text-[11px] px-2.5 py-1 rounded border transition-colors ${
                selectedStyle === style ? 'bg-black text-white border-black' : 'border-neutral-300 text-neutral-600 hover:border-black'
              }`}
            >
              {style.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div>
        <h4 className="uppercase tracking-wider font-semibold text-neutral-900 mb-3">Brand</h4>
        <div className="space-y-1.5">
          {brands.map((brand) => (
            <button
              key={brand.id}
              onClick={() => updateFilter('brand', selectedBrand === brand.slug ? '' : brand.slug)}
              className={`block w-full text-left py-0.5 ${selectedBrand === brand.slug ? 'font-bold text-black' : 'text-neutral-500 hover:text-black'}`}
            >
              {brand.name}
            </button>
          ))}
        </div>
      </div>
    </>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Title & Filter Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-neutral-200 gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.25em] font-semibold text-neutral-400">Atelier Catalog</span>
          <h1 className="font-serif text-3xl font-bold text-neutral-900 capitalize">
            {selectedCategory ? selectedCategory.replace('-', ' & ') : 'All Fashion Collections'}
          </h1>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setMobileFilterOpen(true)}
            className="md:hidden flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-neutral-100 px-3.5 py-2 rounded"
          >
            <Filter size={14} /> Filters
          </button>

          {/* Sort Dropdown */}
          <div className="flex items-center space-x-2 text-xs">
            <ArrowUpDown size={14} className="text-neutral-400" />
            <select
              value={`${sortBy}-${sortDir}`}
              onChange={(e) => {
                const [sb, sd] = e.target.value.split('-');
                const next = new URLSearchParams(searchParams);
                next.set('sortBy', sb);
                next.set('sortDir', sd);
                setSearchParams(next);
              }}
              className="bg-transparent text-neutral-800 font-medium focus:outline-none cursor-pointer"
            >
              <option value="createdAt-desc">Newest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pt-8">
        
        {/* Desktop Sidebar Filters */}
        <aside className="hidden md:block self-start sticky top-40 max-h-[calc(100vh-11rem)] overflow-y-auto pr-2 space-y-8 text-xs">
          
          <div className="flex items-center justify-between pb-2 border-b border-neutral-200">
            <span className="uppercase tracking-widest font-bold text-neutral-900">Filters</span>
            <button onClick={clearFilters} className="text-[11px] text-neutral-400 hover:text-black underline">Reset All</button>
          </div>
          {renderFilterOptions()}
        </aside>

        {/* Product Grid Area */}
        <section className="md:col-span-3">
          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="aspect-[3/4] bg-neutral-200 animate-pulse rounded" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 bg-white rounded border border-neutral-200 space-y-3">
              <h3 className="font-serif text-lg font-bold text-neutral-900">No Pieces Found</h3>
              <p className="text-xs text-neutral-500">Try adjusting your style filters or search query.</p>
              <button onClick={clearFilters} className="bg-black text-white text-xs uppercase px-4 py-2 rounded">
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>

      </div>

      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-[60] md:hidden"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div className="absolute inset-0 bg-black/40" />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Product filters"
            className="absolute right-0 top-0 h-full w-[min(90vw,24rem)] overflow-y-auto bg-[#faf9f6] p-5 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-neutral-200 pb-4 mb-5">
              <h2 className="flex items-center gap-2 font-semibold uppercase tracking-widest text-sm">
                <SlidersHorizontal size={16} /> Filters
              </h2>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFilterOpen(false)}
                className="p-2 text-neutral-600 hover:text-black"
              >
                <X size={20} />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                clearFilters();
                setMobileFilterOpen(false);
              }}
              className="mb-6 text-[11px] text-neutral-500 hover:text-black underline"
            >
              Reset All
            </button>
            <div className="space-y-8 text-xs">
              {renderFilterOptions()}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
