import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { 
  ShoppingBag, 
  Heart, 
  User, 
  Search, 
  Sparkles, 
  Layers, 
  Menu, 
  X, 
  ChevronDown, 
  LogOut, 
  Settings, 
  Store, 
  ShieldCheck 
} from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, isSeller, logout } = useAuth();
  const { itemCount } = useCart();
  const { wishlistItems } = useWishlist();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?query=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-[#faf9f6]/95 backdrop-blur-md border-b border-neutral-200/80 transition-all">
      {/* Announcement Bar */}
      <div className="bg-black text-white text-[11px] tracking-widest uppercase py-1.5 text-center px-4 font-medium">
        Complimentary Express Shipping on Orders Above ₹1,999 • Code: <span className="underline font-bold">WELCOME10</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Mobile Menu Button */}
          <div className="flex items-center lg:hidden">
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-neutral-800 hover:text-black focus:outline-none"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Logo */}
          <div className="min-w-0 flex items-center">
            <Link to="/" className="flex min-w-0 flex-col items-start group">
              <span className="font-serif text-lg sm:text-3xl tracking-[0.1em] sm:tracking-[0.2em] font-bold text-black uppercase whitespace-nowrap">
                STYLEMATCH
              </span>
              <span className="text-[9px] tracking-[0.35em] text-neutral-400 font-sans uppercase -mt-1 group-hover:text-black transition-colors">
                AI Fashion Atelier
              </span>
            </Link>
          </div>

          {/* Right Action Icons & Search */}
          <div className="flex items-center space-x-2 sm:space-x-6">
            
            {/* Search Input Bar */}
            <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center relative">
              <input
                type="text"
                placeholder="Search styles, blazers, silk..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-44 lg:w-56 text-xs bg-neutral-100/90 text-neutral-800 placeholder-neutral-400 rounded-full pl-8 pr-3 py-1.5 border border-transparent focus:border-neutral-300 focus:bg-white focus:outline-none transition-all"
              />
              <Search size={14} className="absolute left-2.5 text-neutral-400 pointer-events-none" />
            </form>

            {/* Wishlist Icon */}
            <Link to="/dashboard?tab=wishlist" className="relative p-1 sm:p-1.5 text-neutral-700 hover:text-black transition-colors" title="Wishlist">
              <Heart size={20} strokeWidth={1.8} />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-black text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            {/* Shopping Cart Icon */}
            <Link to="/cart" className="relative p-1 sm:p-1.5 text-neutral-700 hover:text-black transition-colors" title="Shopping Bag">
              <ShoppingBag size={20} strokeWidth={1.8} />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-amber-700 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold animate-bounce">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* User Account Menu */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center space-x-1.5 text-xs uppercase tracking-wider font-medium text-neutral-800 hover:text-black py-1 px-2 rounded-md hover:bg-neutral-100 transition-colors"
                >
                  <User size={18} strokeWidth={1.8} />
                  <span className="hidden xl:inline max-w-[100px] truncate">{user?.fullName?.split(' ')[0]}</span>
                  <ChevronDown size={12} />
                </button>

                {userDropdownOpen && (
                  <div 
                    className="absolute right-0 mt-2 w-56 bg-white border border-neutral-200 rounded-lg shadow-xl py-2 z-50 text-xs"
                    onMouseLeave={() => setUserDropdownOpen(false)}
                  >
                    <div className="px-4 py-2 border-b border-neutral-100">
                      <p className="font-semibold text-neutral-900 truncate">{user?.fullName}</p>
                      <p className="text-neutral-500 text-[11px] truncate">{user?.email}</p>
                    </div>

                    <Link to="/dashboard" onClick={() => setUserDropdownOpen(false)} className="flex items-center px-4 py-2 hover:bg-neutral-50 text-neutral-700 hover:text-black">
                      <User size={14} className="mr-2" /> My Profile & Orders
                    </Link>
                    <Link to="/style-profile" onClick={() => setUserDropdownOpen(false)} className="flex items-center px-4 py-2 hover:bg-neutral-50 text-neutral-700 hover:text-black">
                      <Sparkles size={14} className="mr-2 text-amber-600" /> Style DNA Preferences
                    </Link>

                    {isSeller && (
                      <Link to="/seller" onClick={() => setUserDropdownOpen(false)} className="flex items-center px-4 py-2 hover:bg-neutral-50 text-neutral-700 hover:text-black font-medium border-t border-neutral-100">
                        <Store size={14} className="mr-2 text-indigo-600" /> Seller Studio
                      </Link>
                    )}

                    {isAdmin && (
                      <Link to="/admin" onClick={() => setUserDropdownOpen(false)} className="flex items-center px-4 py-2 hover:bg-neutral-50 text-neutral-700 hover:text-black font-medium border-t border-neutral-100">
                        <ShieldCheck size={14} className="mr-2 text-rose-600" /> Executive Admin
                      </Link>
                    )}

                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                        navigate('/');
                      }}
                      className="w-full text-left flex items-center px-4 py-2 hover:bg-neutral-50 text-rose-600 border-t border-neutral-100 mt-1"
                    >
                      <LogOut size={14} className="mr-2" /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2 sm:space-x-3">
                <Link to="/login" className="whitespace-nowrap border border-neutral-300 sm:border-0 rounded sm:rounded-none px-1.5 py-1.5 sm:px-0 sm:py-0 text-[10px] sm:text-xs uppercase tracking-[0.08em] sm:tracking-widest font-semibold text-neutral-800 hover:text-black">
                  Sign In
                </Link>
                <Link to="/register" className="hidden sm:inline-block bg-black text-white text-xs uppercase tracking-widest font-semibold px-3.5 py-2 rounded hover:bg-neutral-800 transition-colors">
                  Join
                </Link>
              </div>
            )}

          </div>

        </div>
      </div>

      {/* Desktop Navigation Links */}
      <nav className="hidden lg:flex items-center justify-center gap-8 border-t border-neutral-200/70 py-3">
        <Link to="/shop" className="text-xs tracking-[0.18em] uppercase font-medium text-neutral-700 hover:text-black transition-colors">
          Collections
        </Link>
        <Link to="/outfit-builder" className="text-xs tracking-[0.18em] uppercase font-medium text-neutral-700 hover:text-black transition-colors flex items-center gap-1.5">
          <Layers size={14} className="text-neutral-500" />
          Outfit Builder
        </Link>
        <Link to="/recommendations" className="text-xs tracking-[0.18em] uppercase font-medium text-neutral-900 hover:text-black transition-colors flex items-center gap-1.5 bg-neutral-100 px-3 py-1.5 rounded-full border border-neutral-300">
          <Sparkles size={14} className="text-amber-600 animate-pulse" />
          AI Stylist
        </Link>
        <Link to="/shop?category=outerwear-coats" className="text-xs tracking-[0.18em] uppercase font-medium text-neutral-700 hover:text-black transition-colors">
          Coats & Outerwear
        </Link>
        <Link to="/shop?category=dresses" className="text-xs tracking-[0.18em] uppercase font-medium text-neutral-700 hover:text-black transition-colors">
          Occasionwear
        </Link>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-neutral-200 px-6 py-6 space-y-4">
          <form onSubmit={handleSearchSubmit} className="relative mb-4">
            <input
              type="text"
              placeholder="Search fashion..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-sm bg-neutral-100 rounded-md pl-9 pr-4 py-2 border border-neutral-300 focus:outline-none"
            />
            <Search size={16} className="absolute left-3 top-3 text-neutral-400" />
          </form>

          <nav className="flex flex-col space-y-3 text-sm font-medium tracking-wider uppercase">
            <Link to="/shop" onClick={() => setMobileMenuOpen(false)} className="text-neutral-800 py-1">All Collections</Link>
            <Link to="/outfit-builder" onClick={() => setMobileMenuOpen(false)} className="text-neutral-800 py-1 flex items-center gap-2">
              <Layers size={16} /> Outfit Builder
            </Link>
            <Link to="/recommendations" onClick={() => setMobileMenuOpen(false)} className="text-amber-800 py-1 flex items-center gap-2">
              <Sparkles size={16} /> AI Stylist Discovery
            </Link>
            <Link to="/shop?category=outerwear-coats" onClick={() => setMobileMenuOpen(false)} className="text-neutral-800 py-1">Coats & Outerwear</Link>
            <Link to="/shop?category=dresses" onClick={() => setMobileMenuOpen(false)} className="text-neutral-800 py-1">Occasionwear</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
