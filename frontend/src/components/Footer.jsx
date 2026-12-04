import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowRight, Instagram, Twitter, Facebook } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#111111] text-neutral-300 pt-16 pb-12 border-t border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-neutral-800">
          
          {/* Brand Pillar */}
          <div className="lg:col-span-2 space-y-4">
            <span className="font-serif text-2xl tracking-[0.25em] font-bold text-white uppercase">
              STYLEMATCH
            </span>
            <p className="text-neutral-400 text-xs leading-relaxed max-w-sm tracking-wide">
              An intelligent fashion destination unifying artisanal tailoring, bespoke outfit curation, and intelligent styling algorithms. Experience modern luxury crafted for individual expression.
            </p>
            <div className="flex space-x-4 pt-2 text-neutral-400">
              <a href="#" className="hover:text-white transition-colors"><Instagram size={18} /></a>
              <a href="#" className="hover:text-white transition-colors"><Twitter size={18} /></a>
              <a href="#" className="hover:text-white transition-colors"><Facebook size={18} /></a>
            </div>
          </div>

          {/* Collections */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-[0.2em] font-semibold text-white">Collections</h4>
            <ul className="space-y-2 text-xs text-neutral-400">
              <li><Link to="/shop?category=tops-shirts" className="hover:text-white transition-colors">Tops & Tailored Shirts</Link></li>
              <li><Link to="/shop?category=trousers-tailoring" className="hover:text-white transition-colors">Pleated Trousers & Denim</Link></li>
              <li><Link to="/shop?category=outerwear-coats" className="hover:text-white transition-colors">Wool Coats & Trenches</Link></li>
              <li><Link to="/shop?category=footwear" className="hover:text-white transition-colors">Handcrafted Loafers</Link></li>
              <li><Link to="/shop?category=dresses" className="hover:text-white transition-colors">Silk Satin Slip Dresses</Link></li>
            </ul>
          </div>

          {/* AI Styling */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-[0.2em] font-semibold text-white">Smart Wardrobe</h4>
            <ul className="space-y-2 text-xs text-neutral-400">
              <li><Link to="/recommendations" className="hover:text-white transition-colors">AI Style Generator</Link></li>
              <li><Link to="/outfit-builder" className="hover:text-white transition-colors">Visual Outfit Builder</Link></li>
              <li><Link to="/style-profile" className="hover:text-white transition-colors">Personal Style DNA</Link></li>
              <li><Link to="/shop?occasion=FORMAL" className="hover:text-white transition-colors">Black Tie & Gala Looks</Link></li>
              <li><Link to="/shop?occasion=CASUAL" className="hover:text-white transition-colors">Off-Duty Minimalist</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-[0.2em] font-semibold text-white">Editorial Gazette</h4>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Subscribe for private capsule previews, seasonal runway notes, and exclusive discount codes.
            </p>
            <form onSubmit={(e) => { e.preventDefault(); alert('Subscribed to StyleMatch editorial notes!'); }} className="flex">
              <input
                type="email"
                placeholder="Enter your email"
                required
                className="bg-neutral-900 border border-neutral-700 text-xs px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-neutral-400 flex-1 rounded-l"
              />
              <button
                type="submit"
                className="bg-white text-black px-3.5 py-2 hover:bg-neutral-200 transition-colors rounded-r"
              >
                <ArrowRight size={14} />
              </button>
            </form>
          </div>

        </div>

        {/* Bottom Credits & Payment Security */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-[11px] text-neutral-500 space-y-4 md:space-y-0">
          <p>© {new Date().getFullYear()} StyleMatch Inc. All rights reserved. Precision Craftsmanship & Style Intelligence.</p>
          <div className="flex items-center space-x-4">
            <span className="flex items-center gap-1"><ShieldCheck size={14} className="text-emerald-500" /> Razorpay Verified 256-bit Encrypted Checkout</span>
            <span>•</span>
            <Link to="/privacy" className="hover:text-neutral-400">Privacy Policy</Link>
            <span>•</span>
            <Link to="/terms" className="hover:text-neutral-400">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
