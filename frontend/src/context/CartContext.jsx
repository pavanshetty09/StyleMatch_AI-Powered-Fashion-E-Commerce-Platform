import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(null);
  const [items, setItems] = useState([]);
  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchCart = async () => {
    if (!isAuthenticated) {
      setItems([]);
      setCart(null);
      return;
    }
    try {
      setLoading(true);
      const res = await api.get('/cart');
      if (res.data?.success) {
        setCart(res.data.data);
        setItems(res.data.data.items || []);
      }
    } catch (err) {
      console.error('Failed to fetch cart', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [isAuthenticated]);

  const addToCart = async (productId, size = 'M', color = 'Default', quantity = 1, variantId = null) => {
    if (!isAuthenticated) {
      window.location.href = '/login?redirect=' + encodeURIComponent(window.location.pathname);
      return;
    }
    try {
      const res = await api.post('/cart/items', { productId, size, color, quantity, variantId });
      if (res.data?.success) {
        setCart(res.data.data);
        setItems(res.data.data.items || []);
        return true;
      }
    } catch (err) {
      console.error('Failed to add to cart', err);
      throw err;
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      const res = await api.put(`/cart/items/${itemId}`, { quantity });
      if (res.data?.success) {
        setCart(res.data.data);
        setItems(res.data.data.items || []);
      }
    } catch (err) {
      console.error('Failed to update quantity', err);
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      const res = await api.delete(`/cart/items/${itemId}`);
      if (res.data?.success) {
        setCart(res.data.data);
        setItems(res.data.data.items || []);
      }
    } catch (err) {
      console.error('Failed to remove item', err);
    }
  };

  const clearCart = async () => {
    try {
      await api.delete('/cart/clear');
      setItems([]);
      setCart(null);
    } catch (err) {
      console.error('Failed to clear cart', err);
    }
  };

  const applyCoupon = (code) => {
    const trimmed = code.trim().toUpperCase();
    if (trimmed === 'WELCOME10') {
      const calcDiscount = Math.round(subtotal * 0.1);
      setDiscountAmount(Math.min(calcDiscount, 500));
      setCouponCode(trimmed);
      return { success: true, message: 'WELCOME10 applied (10% off up to ₹500)' };
    } else if (trimmed === 'STYLE20') {
      if (subtotal < 2999) {
        return { success: false, message: 'STYLE20 requires a minimum order of ₹2,999' };
      }
      const calcDiscount = Math.round(subtotal * 0.2);
      setDiscountAmount(Math.min(calcDiscount, 1500));
      setCouponCode(trimmed);
      return { success: true, message: 'STYLE20 applied (20% off up to ₹1,500)' };
    } else if (trimmed === 'LUXE500') {
      if (subtotal < 4999) {
        return { success: false, message: 'LUXE500 requires a minimum order of ₹4,999' };
      }
      setDiscountAmount(500);
      setCouponCode(trimmed);
      return { success: true, message: 'LUXE500 applied (Flat ₹500 off)' };
    }
    return { success: false, message: 'Invalid or expired coupon code' };
  };

  const subtotal = items.reduce((sum, item) => sum + (Number(item.priceAtAddition) * item.quantity), 0);
  const shippingFee = subtotal >= 1999 || items.length === 0 ? 0 : 99;
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider value={{
      cart,
      items,
      itemCount,
      subtotal,
      shippingFee,
      discountAmount,
      totalAmount,
      couponCode,
      loading,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      applyCoupon,
      fetchCart
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
