import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [wishlistItems, setWishlistItems] = useState([]);

  const fetchWishlist = async () => {
    if (!isAuthenticated) {
      setWishlistItems([]);
      return;
    }
    try {
      const res = await api.get('/wishlist');
      if (res.data?.success) {
        setWishlistItems(res.data.data?.items || []);
      }
    } catch (err) {
      console.error('Failed to fetch wishlist', err);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, [isAuthenticated]);

  const isInWishlist = (productId) => {
    return wishlistItems.some(item => item.product?.id === productId);
  };

  const toggleWishlist = async (product) => {
    if (!isAuthenticated) {
      window.location.href = '/login?redirect=' + encodeURIComponent(window.location.pathname);
      return;
    }
    const alreadyIn = isInWishlist(product.id);
    try {
      if (alreadyIn) {
        await api.delete(`/wishlist/${product.id}`);
        setWishlistItems(prev => prev.filter(item => item.product?.id !== product.id));
      } else {
        const res = await api.post(`/wishlist/${product.id}`);
        if (res.data?.success) {
          setWishlistItems(res.data.data?.items || []);
        }
      }
    } catch (err) {
      console.error('Wishlist toggle error', err);
    }
  };

  return (
    <WishlistContext.Provider value={{
      wishlistItems,
      isInWishlist,
      toggleWishlist,
      fetchWishlist
    }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
