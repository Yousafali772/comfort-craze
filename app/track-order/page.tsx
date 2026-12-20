'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PackageSearch } from 'lucide-react';
import { supabase, Order } from '@/lib/supabase';
import { useAuth } from '@/hooks/use-auth';

export default function TrackOrderPage() {
  const { user, loading: authLoading } = useAuth();
  const [orderNumber, setOrderNumber] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const track = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !orderNumber.trim()) return;
    setLoading(true);
    setSearched(false);
    const { data } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', user.id)
      .eq('order_number', orderNumber.trim())
      .maybeSingle();
    setOrder(data ?? null);
    setSearched(true);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <section className="py-20 bg-primary text-white">
        <div className="container-luxury text-center">
          <h1 className="heading-xl">Track Your Order</h1>
          <p className="text-white/70 mt-4 max-w-xl mx-auto">
            Enter your order number to see its latest status.
          </p>
        </div>
      </section>
      <section className="section-padding">
        <div className="container-luxury max-w-xl">
          {authLoading ? (
            <p className="text-body text-center">Loading…</p>
          ) : !user ? (
            <div className="text-center">
              <PackageSearch className="w-10 h-10 text-accent mx-auto mb-4" />
              <p className="text-body mb-6">
                Sign in with the account you ordered from to track your order.
              </p>
              <Link href="/auth/login" className="btn-primary">
                Sign In
              </Link>
            </div>
          ) : (
            <>
              <form onSubmit={track} className="flex gap-3">
                <input
                  type="text"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="Order number, e.g. CC-1001"
                  className="flex-1 px-5 py-4 rounded-xl border border-border outline-none focus:border-accent bg-white"
                  required
                />
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? 'Checking…' : 'Track'}
                </button>
              </form>
              {searched && !order && (
                <p className="text-body mt-8 text-center">
                  No order with that number was found on your account. Please
                  check the number and try again, or contact us for help.
                </p>
              )}
              {order && (
                <div className="card-luxury p-8 mt-8">
                  <p className="text-sm text-text-muted">Order</p>
                  <p className="font-semibold text-primary text-lg">{order.order_number}</p>
                  <div className="grid grid-cols-2 gap-4 mt-6">
                    <div>
                      <p className="text-sm text-text-muted">Status</p>
                      <p className="font-medium text-primary capitalize">
                        {order.status.replace(/_/g, ' ')}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-text-muted">Payment</p>
                      <p className="font-medium text-primary capitalize">
                        {order.payment_status.replace(/_/g, ' ')}
                      </p>
                    </div>
                    {order.tracking_number && (
                      <div>
                        <p className="text-sm text-text-muted">Tracking number</p>
                        <p className="font-medium text-primary">{order.tracking_number}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-sm text-text-muted">Ordered on</p>
                      <p className="font-medium text-primary">
                        {new Date(order.created_at).toLocaleDateString('en-PK')}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
