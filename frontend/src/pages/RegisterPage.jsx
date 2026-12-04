import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, User, Store, ArrowRight, AlertCircle } from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [role, setRole] = useState('CUSTOMER');
  const [storeName, setStoreName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({
        fullName,
        email,
        password,
        phoneNumber,
        role,
        storeName: role === 'SELLER' ? storeName : null
      });
      navigate(role === 'SELLER' ? '/seller' : '/style-profile');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white border border-neutral-200/90 rounded-2xl p-8 shadow-sm space-y-6">
        
        <div className="text-center space-y-2">
          <span className="font-serif text-2xl font-bold tracking-[0.2em] uppercase text-black">
            STYLEMATCH
          </span>
          <h2 className="text-lg font-serif font-bold text-neutral-900">
            Create an Account
          </h2>
          <p className="text-xs text-neutral-500">Join our personalized fashion & styling platform</p>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded flex items-center gap-2">
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
        )}

        {/* Account Role Selector */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-neutral-100 rounded-lg text-xs font-semibold">
          <button
            type="button"
            onClick={() => setRole('CUSTOMER')}
            className={`py-2 rounded-md transition-all ${role === 'CUSTOMER' ? 'bg-white shadow text-black' : 'text-neutral-500'}`}
          >
            Customer
          </button>
          <button
            type="button"
            onClick={() => setRole('SELLER')}
            className={`py-2 rounded-md transition-all ${role === 'SELLER' ? 'bg-white shadow text-black' : 'text-neutral-500'}`}
          >
            Brand / Seller
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-neutral-700 font-semibold mb-1">Full Legal Name</label>
            <div className="relative">
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Eleanor Vance"
                className="w-full bg-neutral-50 border border-neutral-200 pl-9 pr-3 py-2.5 rounded focus:outline-none focus:border-black"
              />
              <User size={14} className="absolute left-3 top-3 text-neutral-400" />
            </div>
          </div>

          <div>
            <label className="block text-neutral-700 font-semibold mb-1">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="w-full bg-neutral-50 border border-neutral-200 pl-9 pr-3 py-2.5 rounded focus:outline-none focus:border-black"
              />
              <Mail size={14} className="absolute left-3 top-3 text-neutral-400" />
            </div>
          </div>

          <div>
            <label className="block text-neutral-700 font-semibold mb-1">Password (min. 6 characters)</label>
            <div className="relative">
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-neutral-50 border border-neutral-200 pl-9 pr-3 py-2.5 rounded focus:outline-none focus:border-black"
              />
              <Lock size={14} className="absolute left-3 top-3 text-neutral-400" />
            </div>
          </div>

          <div>
            <label className="block text-neutral-700 font-semibold mb-1">Phone Number</label>
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+91 9876543210"
              className="w-full bg-neutral-50 border border-neutral-200 p-2.5 rounded focus:outline-none focus:border-black"
            />
          </div>

          {role === 'SELLER' && (
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Atelier / Store Name</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="e.g. Laurent Haute Curation"
                  className="w-full bg-neutral-50 border border-neutral-200 pl-9 pr-3 py-2.5 rounded focus:outline-none focus:border-black"
                />
                <Store size={14} className="absolute left-3 top-3 text-neutral-400" />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black hover:bg-neutral-800 disabled:bg-neutral-400 text-white font-bold uppercase tracking-[0.18em] py-3.5 rounded shadow flex items-center justify-center gap-2 transition-transform transform active:scale-95"
          >
            {loading ? 'Creating Account...' : 'Register'} <ArrowRight size={14} />
          </button>
        </form>

        <div className="text-center text-xs text-neutral-500">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-black underline">Sign In</Link>
        </div>

      </div>
    </div>
  );
}
