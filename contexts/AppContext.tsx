import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Product, CartItem, Sale, UserRole } from '../types';
import * as db from '../services/db';

interface AppContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
  products: Product[];
  refreshProducts: () => Promise<void>;
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  processSale: (paymentMethod: 'CASH' | 'CARD') => Promise<Sale | null>;
  isOffline: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children?: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    db.initDB().then(() => refreshProducts());
    
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const refreshProducts = async () => {
    const items = await db.getProducts();
    setProducts(items);
  };

  const login = (userData: User) => setUser(userData);
  const logout = () => {
      setUser(null);
      setCart([]);
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const clearCart = () => setCart([]);

  const processSale = async (paymentMethod: 'CASH' | 'CARD'): Promise<Sale | null> => {
    if (!user) return null;
    
    const totalAmount = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const sale: Sale = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      cashierId: user.id,
      items: cart.map(item => ({
        productId: item.id,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        total: item.price * item.quantity
      })),
      totalAmount,
      paymentMethod,
      synced: false
    };

    await db.addSale(sale);
    await refreshProducts(); // Update local stock display
    clearCart();
    return sale;
  };

  return (
    <AppContext.Provider value={{ 
      user, login, logout, 
      products, refreshProducts, 
      cart, addToCart, removeFromCart, clearCart, processSale,
      isOffline 
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};