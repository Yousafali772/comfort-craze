'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase, Product, CartItem as DBCartItem } from '@/lib/supabase';
import { useAuth } from './use-auth';

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  customizationDetails?: Record<string, unknown>;
  isCustomItem: boolean;
}

interface CartContextType {
  items: CartItem[];
  isLoading: boolean;
  addItem: (product: Product, quantity?: number, customizationDetails?: Record<string, unknown>, isCustomItem?: boolean) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  totalItems: number;
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const SHIPPING_THRESHOLD = 50000;
const SHIPPING_COST = 999;
const TAX_RATE = 0.18;

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchCart();
    } else {
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        setItems(JSON.parse(savedCart));
      }
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem('cart', JSON.stringify(items));
    }
  }, [items, user]);

  const fetchCart = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('cart_items')
      .select('*, product:products(*)')
      .eq('user_id', user.id);

    if (data && !error) {
      const cartItems: CartItem[] = data.map((item: DBCartItem & { product: Product }) => ({
        id: item.id,
        product: item.product,
        quantity: item.quantity,
        customizationDetails: item.customization_details as Record<string, unknown> | undefined,
        isCustomItem: item.is_custom_item,
      }));
      setItems(cartItems);
    }
    setIsLoading(false);
  };

  const addItem = async (
    product: Product,
    quantity = 1,
    customizationDetails?: Record<string, unknown>,
    isCustomItem = false
  ) => {
    if (user) {
      const existingItem = items.find(item =>
        item.product.id === product.id &&
        JSON.stringify(item.customizationDetails) === JSON.stringify(customizationDetails)
      );

      if (existingItem) {
        await updateQuantity(product.id, existingItem.quantity + quantity);
      } else {
        const { error } = await supabase.from('cart_items').insert({
          user_id: user.id,
          product_id: product.id,
          quantity,
          customization_details: customizationDetails,
          is_custom_item: isCustomItem,
        });
        if (!error) {
          await fetchCart();
        }
      }
    } else {
      const existingItem = items.find(item =>
        item.product.id === product.id &&
        JSON.stringify(item.customizationDetails) === JSON.stringify(customizationDetails)
      );

      if (existingItem) {
        setItems(items.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        ));
      } else {
        setItems([...items, {
          id: crypto.randomUUID(),
          product,
          quantity,
          customizationDetails,
          isCustomItem,
        }]);
      }
    }
  };

  const removeItem = async (productId: string) => {
    if (user) {
      await supabase.from('cart_items').delete().eq('user_id', user.id).eq('product_id', productId);
      await fetchCart();
    } else {
      setItems(items.filter(item => item.product.id !== productId));
    }
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    if (quantity < 1) {
      await removeItem(productId);
      return;
    }

    if (user) {
      await supabase
        .from('cart_items')
        .update({ quantity })
        .eq('user_id', user.id)
        .eq('product_id', productId);
      await fetchCart();
    } else {
      setItems(items.map(item =>
        item.product.id === productId ? { ...item, quantity } : item
      ));
    }
  };

  const clearCart = async () => {
    if (user) {
      await supabase.from('cart_items').delete().eq('user_id', user.id);
      setItems([]);
    } else {
      setItems([]);
      localStorage.removeItem('cart');
    }
  };

  const subtotal = items.reduce((sum, item) => {
    const price = item.product.sale_price || item.product.price;
    return sum + price * item.quantity;
  }, 0);

  const shipping = subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const tax = subtotal * TAX_RATE;
  const total = subtotal + shipping + tax;
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isLoading,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
        shipping,
        tax,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
