'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, Trash2 } from 'lucide-react';
import { supabase, Product } from '@/lib/supabase';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'sonner';

interface WishlistRow {
  id: string;
  product_id: string;
  products: Product | null;
}

export default function WishlistPage() {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<WishlistRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWishlist() {
      if (!user) {
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from('wishlist')
        .select('id, product_id, products(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      setItems((data as unknown as WishlistRow[]) ?? []);
      setLoading(false);
    }
    if (!authLoading) fetchWishlist();
  }, [user, authLoading]);

  const remove = async (id: string) => {
    const { error } = await supabase.from('wishlist').delete().eq('id', id);
    if (error) {
      toast.error('Could not remove this item. Please try again.');
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      maximumFractionDigits: 0,
    }).format(price);

  return (
    <div className="min-h-screen bg-background">
      <section className="py-20 bg-primary text-white">
        <div className="container-luxury text-center">
          <h1 className="heading-xl">My Wishlist</h1>
          <p className="text-white/70 mt-4 max-w-xl mx-auto">
            Sofas you have saved for later.
          </p>
        </div>
      </section>
      <section className="section-padding">
        <div className="container-luxury">
          {authLoading || loading ? (
            <p className="text-body text-center">Loading…</p>
          ) : !user ? (
            <div className="text-center max-w-md mx-auto">
              <Heart className="w-10 h-10 text-accent mx-auto mb-4" />
              <p className="text-body mb-6">
                Sign in to see the sofas you have saved.
              </p>
              <Link href="/auth/login" className="btn-primary">
                Sign In
              </Link>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center max-w-md mx-auto">
              <Heart className="w-10 h-10 text-accent mx-auto mb-4" />
              <p className="text-body mb-6">Your wishlist is empty.</p>
              <Link href="/shop" className="btn-primary">
                Explore Collection
              </Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {items
                .filter((i) => i.products)
                .map((item) => (
                  <div key={item.id} className="card-luxury">
                    <Link href={`/product/${item.products!.slug}`} className="block">
                      <div className="relative aspect-[4/3] overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={
                            item.products!.primary_image ||
                            'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=600'
                          }
                          alt={item.products!.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-5">
                        <h3 className="font-semibold text-primary line-clamp-1">
                          {item.products!.name}
                        </h3>
                        <p className="text-lg font-bold text-primary mt-2">
                          {formatPrice(item.products!.sale_price ?? item.products!.price)}
                        </p>
                      </div>
                    </Link>
                    <div className="px-5 pb-5">
                      <button
                        onClick={() => remove(item.id)}
                        className="flex items-center gap-2 text-sm text-text-muted hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" /> Remove
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
