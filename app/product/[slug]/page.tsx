'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star,
  Heart,
  Share2,
  Truck,
  Shield,
  Clock,
  ChevronRight,
  ChevronLeft,
  Check,
  Minus,
  Plus,
  MessageCircle,
} from 'lucide-react';
import { supabase, Product, Review } from '@/lib/supabase';
import { useCart } from '@/hooks/use-cart';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'sonner';

export default function ProductPage() {
  const params = useParams();
  const slug = params.slug as string;
  const { addItem } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [activeTab, setActiveTab] = useState<'description' | 'specifications' | 'reviews'>('description');

  useEffect(() => {
    async function fetchProduct() {
      setLoading(true);
      try {
        const { data: productData, error } = await supabase
          .from('products')
          .select('*, category:categories(*)')
          .eq('slug', slug)
          .maybeSingle();

        if (productData && !error) {
          setProduct(productData);

          const { data: reviewsData } = await supabase
            .from('reviews')
            .select('*')
            .eq('product_id', productData.id)
            .eq('is_approved', true)
            .order('created_at', { ascending: false });

          if (reviewsData) setReviews(reviewsData);

          if (productData.category_id) {
            const { data: related } = await supabase
              .from('products')
              .select('*')
              .eq('category_id', productData.category_id)
              .neq('id', productData.id)
              .limit(4);
            if (related) setRelatedProducts(related);
          }
        }
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setLoading(false);
      }
    }

    if (slug) {
      fetchProduct();
    }
  }, [slug]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const handleAddToCart = async () => {
    if (product) {
      await addItem(product, quantity);
      toast.success(`${product.name} added to cart`);
    }
  };

  const handleAddToWishlist = async () => {
    if (!user) {
      toast.error('Please login to add to wishlist');
      return;
    }
    if (!product) return;

    if (isWishlisted) {
      await supabase
        .from('wishlist')
        .delete()
        .eq('user_id', user.id)
        .eq('product_id', product.id);
      setIsWishlisted(false);
      toast.success('Removed from wishlist');
    } else {
      await supabase.from('wishlist').insert({
        user_id: user.id,
        product_id: product.id,
      });
      setIsWishlisted(true);
      toast.success('Added to wishlist');
    }
  };

  useEffect(() => {
    async function checkWishlist() {
      if (user && product) {
        const { data } = await supabase
          .from('wishlist')
          .select('id')
          .eq('user_id', user.id)
          .eq('product_id', product.id)
          .maybeSingle();
        setIsWishlisted(!!data);
      }
    }
    checkWishlist();
  }, [user, product]);

  if (loading) {
    return (
      <div className="container-luxury section-padding">
        <div className="animate-pulse">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="aspect-square bg-border rounded-2xl" />
            <div className="space-y-4">
              <div className="h-8 bg-border rounded w-3/4" />
              <div className="h-4 bg-border rounded w-1/2" />
              <div className="h-12 bg-border rounded w-1/3" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-luxury section-padding text-center">
        <h1 className="heading-lg text-primary mb-4">Product Not Found</h1>
        <p className="text-text-light mb-8">
          The product you&apos;re looking for doesn&apos;t exist or has been removed.
        </p>
        <Link href="/shop" className="btn-primary">
          Browse Products
        </Link>
      </div>
    );
  }

  const images = (product.images as string[]) || [product.primary_image || ''];
  const dimensions = product.dimensions as { width: number; height: number; depth: number; seat_height?: number; unit: string };
  const specifications = product.specifications as Record<string, string>;

  return (
    <>
      <div className="container-luxury py-8">
        <nav className="flex items-center gap-2 text-sm">
          <Link href="/" className="text-text-muted hover:text-primary transition-colors">
            Home
          </Link>
          <ChevronRight className="w-4 h-4 text-text-muted" />
          <Link href="/shop" className="text-text-muted hover:text-primary transition-colors">
            Shop
          </Link>
          <ChevronRight className="w-4 h-4 text-text-muted" />
          <span className="text-primary font-medium line-clamp-1">{product.name}</span>
        </nav>
      </div>

      <div className="container-luxury pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-4 min-w-0">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="relative aspect-square rounded-2xl overflow-hidden bg-white shadow-soft"
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={selectedImage}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                  src={images[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-contain"
                />
              </AnimatePresence>

              {selectedImage > 0 && (
                <button
                  onClick={() => setSelectedImage(selectedImage - 1)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full shadow-medium flex items-center justify-center hover:bg-white transition-colors"
                >
                  <ChevronLeft className="w-6 h-6 text-primary" />
                </button>
              )}
              {selectedImage < images.length - 1 && (
                <button
                  onClick={() => setSelectedImage(selectedImage + 1)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full shadow-medium flex items-center justify-center hover:bg-white transition-colors"
                >
                  <ChevronRight className="w-6 h-6 text-primary" />
                </button>
              )}
            </motion.div>

            <div className="flex gap-3 overflow-x-auto pb-2 max-w-full">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                    selectedImage === idx
                      ? 'border-accent shadow-medium'
                      : 'border-transparent'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="min-w-0">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              {product.new_arrival && (
                <span className="inline-block px-3 py-1 bg-accent/20 text-primary text-sm font-medium rounded-full mb-4">
                  New Arrival
                </span>
              )}

              <h1 className="heading-lg text-primary mb-3">{product.name}</h1>

              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < Math.round(product.avg_rating || 5)
                          ? 'text-accent fill-current'
                          : 'text-border'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-text-light">
                  {product.avg_rating?.toFixed(1) || '5.0'} ({reviews.length} reviews)
                </span>
              </div>

              <div className="flex items-center gap-4 mb-8">
                {product.sale_price ? (
                  <>
                    <span className="text-3xl font-bold text-primary">
                      {formatPrice(product.sale_price)}
                    </span>
                    <span className="text-xl text-text-muted line-through">
                      {formatPrice(product.price)}
                    </span>
                    <span className="px-3 py-1 bg-red-100 text-red-600 text-sm font-medium rounded-full">
                      Save {Math.round(((product.price - product.sale_price) / product.price) * 100)}%
                    </span>
                  </>
                ) : (
                  <span className="text-3xl font-bold text-primary">
                    {formatPrice(product.price)}
                  </span>
                )}
              </div>

              <p className="text-body mb-8">{product.short_description || product.description}</p>

              <div className="flex items-center gap-4 mb-8">
                <div className="flex items-center border border-border rounded-xl">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-3 hover:bg-background rounded-l-xl transition-colors"
                  >
                    <Minus className="w-5 h-5" />
                  </button>
                  <span className="w-12 text-center font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-3 hover:bg-background rounded-r-xl transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-sm text-text-muted">
                  {product.stock_quantity > 10
                    ? 'In Stock'
                    : product.stock_quantity > 0
                    ? `Only ${product.stock_quantity} left`
                    : 'Out of Stock'}
                </p>
              </div>

              <div className="flex gap-4 mb-8">
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock_quantity === 0}
                  className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add to Cart
                </button>
                <button
                  onClick={handleAddToWishlist}
                  className={`p-4 rounded-xl border-2 transition-colors ${
                    isWishlisted
                      ? 'border-red-500 bg-red-50'
                      : 'border-border hover:border-accent'
                  }`}
                >
                  <Heart
                    className={`w-6 h-6 ${
                      isWishlisted ? 'fill-red-500 text-red-500' : 'text-text'
                    }`}
                  />
                </button>
                <button className="p-4 rounded-xl border-2 border-border hover:border-accent transition-colors">
                  <Share2 className="w-6 h-6 text-text" />
                </button>
              </div>

              {product.is_customizable && (
                <Link
                  href={`/customize?product=${product.slug}`}
                  className="block w-full btn-secondary text-center mb-8"
                >
                  Customize This Sofa
                </Link>
              )}

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="flex items-start gap-3 p-4 bg-background rounded-xl">
                  <Truck className="w-6 h-6 text-accent flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-primary">Free Delivery</p>
                    <p className="text-sm text-text-muted">{product.delivery_days} business days</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 bg-background rounded-xl">
                  <Shield className="w-6 h-6 text-accent flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-primary">{product.warranty_years} Year Warranty</p>
                    <p className="text-sm text-text-muted">Full coverage</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 bg-background rounded-xl">
                  <Clock className="w-6 h-6 text-accent flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-primary">Made to Order</p>
                    <p className="text-sm text-text-muted">Handcrafted for you</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 bg-background rounded-xl">
                  <Check className="w-6 h-6 text-accent flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-primary">Easy Assembly</p>
                    <p className="text-sm text-text-muted">Professional setup</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-border pt-8">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-text-muted">Material</p>
                    <p className="font-medium text-primary">{product.material}</p>
                  </div>
                  <div>
                    <p className="text-text-muted">Fabric</p>
                    <p className="font-medium text-primary">{product.fabric}</p>
                  </div>
                  <div>
                    <p className="text-text-muted">Foam Type</p>
                    <p className="font-medium text-primary">{product.foam_type}</p>
                  </div>
                  <div>
                    <p className="text-text-muted">Wood Type</p>
                    <p className="font-medium text-primary">{product.wood_type}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="mt-16">
          <div className="flex border-b border-border mb-8 overflow-x-auto">
            {[
              { id: 'description', label: 'Description' },
              { id: 'specifications', label: 'Specifications' },
              { id: 'reviews', label: `Reviews (${reviews.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`px-4 sm:px-6 py-4 font-medium transition-colors relative whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'text-primary'
                    : 'text-text-muted hover:text-text-light'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent"
                  />
                )}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'description' && (
              <motion.div
                key="description"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="prose prose-lg max-w-none text-text-light"
              >
                <p className="whitespace-pre-line">{product.description}</p>
              </motion.div>
            )}

            {activeTab === 'specifications' && (
              <motion.div
                key="specifications"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid md:grid-cols-2 gap-8"
              >
                <div className="bg-white rounded-2xl p-6 shadow-soft">
                  <h3 className="font-semibold text-primary mb-4">Dimensions</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between py-2 border-b border-border">
                      <span className="text-text-muted">Width</span>
                      <span className="font-medium">{dimensions?.width} {dimensions?.unit}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-border">
                      <span className="text-text-muted">Height</span>
                      <span className="font-medium">{dimensions?.height} {dimensions?.unit}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-border">
                      <span className="text-text-muted">Depth</span>
                      <span className="font-medium">{dimensions?.depth} {dimensions?.unit}</span>
                    </div>
                    {dimensions?.seat_height && (
                      <div className="flex justify-between py-2 border-b border-border">
                        <span className="text-text-muted">Seat Height</span>
                        <span className="font-medium">{dimensions.seat_height} {dimensions?.unit}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-soft">
                  <h3 className="font-semibold text-primary mb-4">Additional Info</h3>
                  <div className="space-y-3">
                    {specifications && Object.entries(specifications).map(([key, value]) => (
                      <div key={key} className="flex justify-between py-2 border-b border-border">
                        <span className="text-text-muted capitalize">{key.replace(/_/g, ' ')}</span>
                        <span className="font-medium">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'reviews' && (
              <motion.div
                key="reviews"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                {reviews.length === 0 ? (
                  <div className="text-center py-12">
                    <MessageCircle className="w-12 h-12 text-text-muted mx-auto mb-4" />
                    <p className="text-text-light">No reviews yet. Be the first to review this product!</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {reviews.map((review) => (
                      <div
                        key={review.id}
                        className="bg-white rounded-2xl p-6 shadow-soft"
                      >
                        <div className="flex items-center gap-4 mb-4">
                          <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < review.rating
                                    ? 'text-accent fill-current'
                                    : 'text-border'
                                }`}
                              />
                            ))}
                          </div>
                          {review.is_verified_purchase && (
                            <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full flex items-center gap-1">
                              <Check className="w-3 h-3" />
                              Verified Purchase
                            </span>
                          )}
                        </div>
                        {review.title && (
                          <h4 className="font-semibold text-primary mb-2">{review.title}</h4>
                        )}
                        <p className="text-text-light">{review.content}</p>
                        <p className="text-sm text-text-muted mt-4">
                          {new Date(review.created_at).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="bg-gradient-to-b from-background to-white section-padding">
          <div className="container-luxury">
            <h2 className="heading-md mb-8">You May Also Like</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((product) => (
                <Link
                  key={product.id}
                  href={`/product/${product.slug}`}
                  className="card-luxury group"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <img
                      src={product.primary_image || (product.images?.[0] as string)}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-primary group-hover:text-accent transition-colors line-clamp-1">
                      {product.name}
                    </h3>
                    <p className="text-lg font-bold text-primary mt-2">
                      {formatPrice(product.sale_price || product.price)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
