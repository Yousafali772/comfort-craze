'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Minus, Plus, X, ShoppingBag, ArrowRight, Tag, Truck, ShieldCheck } from 'lucide-react';
import { useCart } from '@/hooks/use-cart';
import { useAuth } from '@/hooks/use-auth';
import { supabase, Product } from '@/lib/supabase';
import { toast } from 'sonner';

export default function CartPage() {
  const { items, isLoading, removeItem, updateQuantity, clearCart, subtotal, shipping, tax, total } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const handleApplyCoupon = async () => {
    if (!couponCode) return;

    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', couponCode.toUpperCase())
      .eq('is_active', true)
      .maybeSingle();

    if (error || !data) {
      toast.error('Invalid or expired coupon code');
      return;
    }

    const now = new Date();
    if (new Date(data.valid_from) > now || new Date(data.valid_until) < now) {
      toast.error('This coupon has expired');
      return;
    }

    if (subtotal < data.min_order_amount) {
      toast.error(`Minimum order ${formatPrice(data.min_order_amount)} required`);
      return;
    }

    let discount = 0;
    if (data.type === 'percentage') {
      discount = subtotal * (data.value / 100);
      if (data.max_discount) {
        discount = Math.min(discount, data.max_discount);
      }
    } else {
      discount = data.value;
    }

    setAppliedCoupon({ code: data.code, discount });
    toast.success(`Coupon applied! You save ${formatPrice(discount)}`);
    setCouponCode('');
  };

  const finalTotal = appliedCoupon ? total - appliedCoupon.discount : total;

  if (isLoading) {
    return (
      <div className="container-luxury section-padding">
        <div className="animate-pulse">
          <div className="h-8 bg-border rounded w-1/4 mb-8" />
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 bg-border rounded-2xl" />
              ))}
            </div>
            <div className="h-80 bg-border rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-luxury section-padding">
        <div className="text-center py-16">
          <div className="w-20 h-20 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-10 h-10 text-primary" />
          </div>
          <h1 className="heading-md mb-4">Your Cart is Empty</h1>
          <p className="text-text-light mb-8 max-w-md mx-auto">
            Looks like you haven&apos;t added any sofas to your cart yet. Start shopping to find your perfect piece!
          </p>
          <Link href="/shop" className="btn-primary">
            Start Shopping
            <ArrowRight className="w-5 h-5 ml-2" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container-luxury section-padding">
        <div className="flex items-center justify-between mb-8">
          <h1 className="heading-lg">Shopping Cart</h1>
          <button
            onClick={() => clearCart()}
            className="text-sm text-text-muted hover:text-red-500 transition-colors"
          >
            Clear Cart
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {items.map((item, index) => (
                <motion.div
                  key={item.id || index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-2xl p-4 md:p-6 shadow-soft"
                >
                  <div className="flex gap-4 md:gap-6">
                    <Link href={`/product/${item.product.slug}`} className="flex-shrink-0">
                      <div className="w-24 h-24 md:w-32 md:h-32 rounded-xl overflow-hidden">
                        <img
                          src={item.product.primary_image || (item.product.images?.[0] as string)}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </Link>

                    <div className="flex-1">
                      <div className="flex justify-between">
                        <div>
                          <Link href={`/product/${item.product.slug}`}>
                            <h3 className="font-semibold text-primary hover:text-accent transition-colors">
                              {item.product.name}
                            </h3>
                          </Link>
                          {item.isCustomItem && (
                            <span className="inline-block px-2 py-0.5 bg-accent/20 text-primary text-xs font-medium rounded-full mt-1">
                              Custom
                            </span>
                          )}
                          <p className="text-sm text-text-muted mt-1">{item.product.material}</p>
                        </div>
                        <button
                          onClick={() => removeItem(item.product.id)}
                          className="text-text-muted hover:text-red-500 transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      {item.customizationDetails && (
                        <div className="mt-2 text-xs text-text-light bg-background rounded-lg p-2">
                          {Object.entries(item.customizationDetails).slice(0, 4).map(([key, value]) => (
                            <span key={key} className="mr-3 capitalize">
                              {key}: {String(value)}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center border border-border rounded-xl">
                          <button
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                            className="p-2 hover:bg-background rounded-l-xl transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-10 text-center font-medium">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                            className="p-2 hover:bg-background rounded-r-xl transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="text-lg font-bold text-primary">
                            {formatPrice(
                              (item.product.sale_price || item.product.price) * item.quantity
                            )}
                          </p>
                          {item.product.sale_price && (
                            <p className="text-sm text-text-muted line-through">
                              {formatPrice(item.product.price * item.quantity)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-soft sticky top-24">
              <h2 className="font-semibold text-primary mb-6">Order Summary</h2>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-text-light">
                  <span>Subtotal ({items.reduce((sum, item) => sum + item.quantity, 0)} items)</span>
                  <span className="text-primary font-medium">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-text-light">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-green-600 font-medium' : 'text-primary font-medium'}>
                    {shipping === 0 ? 'FREE' : formatPrice(shipping)}
                  </span>
                </div>
                <div className="flex justify-between text-text-light">
                  <span>Tax (18% Sales Tax)</span>
                  <span className="text-primary font-medium">{formatPrice(tax)}</span>
                </div>

                {appliedCoupon && (
                  <div className="flex justify-between text-green-600">
                    <span>Coupon ({appliedCoupon.code})</span>
                    <span className="font-medium">-{formatPrice(appliedCoupon.discount)}</span>
                  </div>
                )}
              </div>

              {!appliedCoupon && (
                <div className="border-t border-border pt-4 mb-6">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Coupon code"
                      className="flex-1 input-luxury text-sm"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      className="px-4 py-2 bg-primary text-white rounded-xl font-medium hover:bg-primary-hover transition-colors"
                    >
                      <Tag className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}

              <div className="border-t border-border pt-4 mb-6">
                <div className="flex justify-between">
                  <span className="font-semibold text-primary text-lg">Total</span>
                  <span className="font-bold text-primary text-xl">{formatPrice(finalTotal)}</span>
                </div>
                <p className="text-xs text-text-muted mt-1">(Including all taxes)</p>
              </div>

              <Link href="/checkout" className="btn-primary w-full text-center">
                Proceed to Checkout
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>

              <Link
                href="/shop"
                className="btn-secondary w-full text-center mt-3"
              >
                Continue Shopping
              </Link>

              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-3 text-sm text-text-light">
                  <Truck className="w-5 h-5 text-accent" />
                  <span>Free shipping on orders over Rs 50,000</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-text-light">
                  <ShieldCheck className="w-5 h-5 text-accent" />
                  <span>Secure checkout with SSL encryption</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
