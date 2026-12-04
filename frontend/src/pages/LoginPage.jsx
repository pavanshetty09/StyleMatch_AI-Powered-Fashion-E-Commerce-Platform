import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, ArrowRight, AlertCircle, Key } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate(redirect);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Password@123');
  };

  return (
    <div className="min-h-[65vh] sm:min-h-[75vh] flex items-center justify-center py-8 sm:py-12 px-3 sm:px-6 lg:px-8">
      <div className="max-w-md w-full min-w-0 bg-white border border-neutral-200/90 rounded-2xl p-5 sm:p-8 shadow-sm space-y-6">
        
        <div className="text-center space-y-2">
          <span className="font-serif text-2xl font-bold tracking-[0.12em] sm:tracking-[0.2em] uppercase text-black">
            STYLEMATCH
          </span>
          <h2 className="text-lg font-serif font-bold text-neutral-900">
            Welcome to the Atelier
          </h2>
          <p className="text-xs text-neutral-500">Sign in to access your curated looks and shopping bag</p>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded flex items-center gap-2">
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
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
            <div className="flex justify-between items-center mb-1">
              <label className="text-neutral-700 font-semibold">Password</label>
              <a href="#" className="text-[11px] text-neutral-400 hover:text-black">Forgot?</a>
            </div>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-neutral-50 border border-neutral-200 pl-9 pr-3 py-2.5 rounded focus:outline-none focus:border-black"
              />
              <Lock size={14} className="absolute left-3 top-3 text-neutral-400" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black hover:bg-neutral-800 disabled:bg-neutral-400 text-white font-bold uppercase tracking-[0.18em] py-3.5 rounded shadow flex items-center justify-center gap-2 transition-transform transform active:scale-95"
          >
            {loading ? 'Authenticating...' : 'Sign In'} <ArrowRight size={14} />
          </button>
        </form>

        {/* Demo Fast-Fill helper */}
        <div className="pt-4 border-t border-neutral-100">
          <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold block mb-2 text-center">
            Instant Demo Credentials (1-Click Fill)
          </span>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => fillDemo('customer@stylematch.com')}
              className="p-1.5 bg-neutral-100 hover:bg-neutral-200 rounded text-[10px] font-semibold text-neutral-800 text-center transition-colors"
            >
              Customer
            </button>
            <button
              onClick={() => fillDemo('seller@zara-boutique.com')}
              className="p-1.5 bg-neutral-100 hover:bg-neutral-200 rounded text-[10px] font-semibold text-neutral-800 text-center transition-colors"
            >
              Seller
            </button>
            <button
              onClick={() => fillDemo('admin@stylematch.com')}
              className="p-1.5 bg-neutral-100 hover:bg-neutral-200 rounded text-[10px] font-semibold text-neutral-800 text-center transition-colors"
            >
              Admin
            </button>
          </div>
        </div>

        <div className="text-center text-xs text-neutral-500">
          Don't have an account yet?{' '}
          <Link to="/register" className="font-bold text-black underline">Create one</Link>
        </div>

      </div>
    </div>
  );
}
