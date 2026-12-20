'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Star } from 'lucide-react';
import { supabase, Review } from '@/lib/supabase';

type ReviewWithProduct = Review & { productName?: string; productSlug?: string };

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<ReviewWithProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchReviews() {
      const { data } = await supabase
        .from('reviews')
        .select('*')
        .eq('is_approved', true)
        .order('created_at', { ascending: false })
        .limit(60);
      if (data && data.length > 0) {
        const ids = Array.from(new Set(data.map((r) => r.product_id)));
        const { data: products } = await supabase
          .from('products')
          .select('id, name, slug')
          .in('id', ids);
        const byId = new Map((products ?? []).map((p) => [p.id, p]));
        setReviews(
          data.map((r) => ({
            ...r,
            productName: byId.get(r.product_id)?.name,
            productSlug: byId.get(r.product_id)?.slug,
          })),
        );
      }
      setLoading(false);
    }
    fetchReviews();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <section className="py-20 bg-primary text-white">
        <div className="container-luxury text-center">
          <h1 className="heading-xl">Customer Reviews</h1>
          <p className="text-white/70 mt-4 max-w-xl mx-auto">
            Real reviews from Comfort Craze customers.
          </p>
        </div>
      </section>
      <section className="section-padding">
        <div className="container-luxury">
          {loading ? (
            <p className="text-body text-center">Loading reviews…</p>
          ) : reviews.length === 0 ? (
            <div className="text-center max-w-md mx-auto">
              <p className="text-body mb-6">
                No reviews yet. When customers review their sofas, their
                reviews will appear here.
              </p>
              <Link href="/shop" className="btn-primary">
                Explore Collection
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {reviews.map((review) => (
                <div key={review.id} className="card-luxury p-8">
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${i < review.rating ? 'text-accent fill-current' : 'text-text-muted'}`}
                      />
                    ))}
                  </div>
                  {review.title && (
                    <h3 className="font-semibold text-primary mb-2">{review.title}</h3>
                  )}
                  {review.content && (
                    <p className="text-text-light leading-relaxed mb-4">{review.content}</p>
                  )}
                  {review.productName &&
                    (review.productSlug ? (
                      <Link
                        href={`/product/${review.productSlug}`}
                        className="text-sm text-accent font-medium"
                      >
                        {review.productName}
                      </Link>
                    ) : (
                      <p className="text-sm text-text-muted">{review.productName}</p>
                    ))}
                  {review.is_verified_purchase && (
                    <p className="text-xs text-text-muted mt-2">Verified purchase</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
