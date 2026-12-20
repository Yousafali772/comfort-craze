'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  SlidersHorizontal,
  X,
  ChevronDown,
  Grid3X3,
  LayoutList,
  Star,
  Heart,
  ArrowUpDown,
} from 'lucide-react';
import { supabase, Product, Category } from '@/lib/supabase';
import { useCart } from '@/hooks/use-cart';
import { toast } from 'sonner';

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function ShopPage() {
  const searchParams = useSearchParams();
  const categorySlug = searchParams.get('category');
  const queryParam = searchParams.get('q');

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(queryParam ?? '');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(categorySlug);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000000]);
  const [sortBy, setSortBy] = useState<string>('featured');
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const { addItem } = useCart();

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          supabase.from('products').select('*').eq('is_active', true),
          supabase.from('categories').select('*').eq('is_active', true).order('display_order'),
        ]);

        if (productsRes.data) {
          setProducts(productsRes.data);
          const prices = productsRes.data.map(p => p.price);
          const minPrice = Math.min(...prices);
          const maxPrice = Math.max(...prices);
          setPriceRange([minPrice, maxPrice]);
        }
        if (categoriesRes.data) setCategories(categoriesRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    if (categorySlug) {
      setSelectedCategory(categorySlug);
    }
  }, [categorySlug]);

  useEffect(() => {
    setSearchQuery(queryParam ?? '');
  }, [queryParam]);

  const filteredProducts = useMemo(() => {
    let filtered = [...products];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description?.toLowerCase().includes(query) ||
          p.material?.toLowerCase().includes(query)
      );
    }

    if (selectedCategory) {
      const category = categories.find((c) => c.slug === selectedCategory);
      if (category) {
        filtered = filtered.filter((p) => p.category_id === category.id);
      }
    }

    filtered = filtered.filter(
      (p) => p.price >= priceRange[0] && p.price <= priceRange[1]
    );

    switch (sortBy) {
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        filtered.sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        break;
      case 'bestseller':
        filtered.sort((a, b) => (b.best_seller ? 1 : 0) - (a.best_seller ? 1 : 0));
        break;
      case 'rating':
        filtered.sort((a, b) => (b.avg_rating || 0) - (a.avg_rating || 0));
        break;
      default:
        filtered.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }

    return filtered;
  }, [products, searchQuery, selectedCategory, priceRange, sortBy, categories]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const handleAddToCart = async (product: Product) => {
    await addItem(product, 1);
    toast.success(`${product.name} added to cart`);
  };

  const clearFilters = () => {
    setSelectedCategory(null);
    setSearchQuery('');
    setSortBy('featured');
    if (products.length > 0) {
      const prices = products.map(p => p.price);
      setPriceRange([Math.min(...prices), Math.max(...prices)]);
    }
  };

  const activeFiltersCount = [
    selectedCategory,
    searchQuery,
    sortBy !== 'featured',
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-primary py-16 md:py-24">
        <div className="container-luxury text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="heading-xl text-white mb-4"
          >
            Our Collection
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-white/70 max-w-xl mx-auto"
          >
            Explore our handcrafted luxury sofas, designed for the modern home
          </motion.p>
        </div>
      </div>

      <div className="container-luxury section-padding">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside
            className={`lg:w-72 flex-shrink-0 ${
              showFilters ? 'block' : 'hidden lg:block'
            }`}
          >
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-2xl p-6 shadow-soft sticky top-24"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-primary">Filters</h3>
                {activeFiltersCount > 0 && (
                  <button
                    onClick={clearFilters}
                    className="text-sm text-accent hover:text-primary transition-colors"
                  >
                    Clear all
                  </button>
                )}
              </div>

              <div className="mb-6">
                <label className="text-sm font-medium text-text-light mb-2 block">
                  Search
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products..."
                    className="input-luxury pl-10"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                    >
                      <X className="w-4 h-4 text-text-muted" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mb-6">
                <label className="text-sm font-medium text-text-light mb-3 block">
                  Category
                </label>
                <div className="space-y-2">
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className={`w-full text-left px-4 py-2 rounded-xl transition-colors ${
                      !selectedCategory
                        ? 'bg-primary text-white'
                        : 'bg-background hover:bg-accent/10'
                    }`}
                  >
                    All Categories
                  </button>
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.slug)}
                      className={`w-full text-left px-4 py-2 rounded-xl transition-colors ${
                        selectedCategory === category.slug
                          ? 'bg-primary text-white'
                          : 'bg-background hover:bg-accent/10'
                      }`}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <label className="text-sm font-medium text-text-light mb-3 block">
                  Price Range
                </label>
                <div className="px-2">
                  <div className="flex justify-between text-sm text-text-muted mb-2">
                    <span>{formatPrice(priceRange[0])}</span>
                    <span>{formatPrice(priceRange[1])}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1000000}
                    step={5000}
                    value={priceRange[1]}
                    onChange={(e) =>
                      setPriceRange([priceRange[0], Number(e.target.value)])
                    }
                    className="w-full accent-accent"
                  />
                </div>
              </div>
            </motion.div>
          </aside>

          <div className="flex-1">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden flex items-center gap-2 px-4 py-2 bg-white rounded-xl shadow-soft"
                >
                  <SlidersHorizontal className="w-5 h-5" />
                  <span>Filters</span>
                  {activeFiltersCount > 0 && (
                    <span className="w-5 h-5 bg-accent text-primary text-xs font-bold rounded-full flex items-center justify-center">
                      {activeFiltersCount}
                    </span>
                  )}
                </button>
                <p className="text-text-light">
                  Showing{' '}
                  <span className="font-medium text-primary">
                    {filteredProducts.length}
                  </span>{' '}
                  products
                </p>
              </div>

              <div className="flex items-center gap-4 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-initial">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="appearance-none bg-white px-4 py-2 pr-10 rounded-xl shadow-soft border-none outline-none cursor-pointer"
                  >
                    <option value="featured">Featured</option>
                    <option value="newest">Newest</option>
                    <option value="bestseller">Best Sellers</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
                </div>

                <div className="hidden sm:flex items-center gap-2 bg-white rounded-xl p-1 shadow-soft">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-lg transition-colors ${
                      viewMode === 'grid'
                        ? 'bg-primary text-white'
                        : 'text-text-muted hover:bg-background'
                    }`}
                  >
                    <Grid3X3 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg transition-colors ${
                      viewMode === 'list'
                        ? 'bg-primary text-white'
                        : 'text-text-muted hover:bg-background'
                    }`}
                  >
                    <LayoutList className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="aspect-[4/3] bg-border rounded-2xl mb-4" />
                    <div className="h-4 bg-border rounded w-3/4 mb-2" />
                    <div className="h-4 bg-border rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-primary" />
                </div>
                <h3 className="heading-sm mb-2">No products found</h3>
                <p className="text-text-light mb-6">
                  Try adjusting your filters or search query
                </p>
                <button onClick={clearFilters} className="btn-primary">
                  Clear Filters
                </button>
              </div>
            ) : (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-6'
                    : 'space-y-6'
                }
              >
                <AnimatePresence mode="popLayout">
                  {filteredProducts.map((product, index) => (
                    <motion.div
                      key={product.id}
                      layout
                      initial="hidden"
                      animate="visible"
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      variants={fadeInUp}
                    >
                      <ProductCard
                        product={product}
                        formatPrice={formatPrice}
                        viewMode={viewMode}
                        onAddToCart={() => handleAddToCart(product)}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductCard({
  product,
  formatPrice,
  viewMode,
  onAddToCart,
}: {
  product: Product;
  formatPrice: (price: number) => string;
  viewMode: 'grid' | 'list';
  onAddToCart: () => void;
}) {
  const [isWishlisted, setIsWishlisted] = useState(false);

  if (viewMode === 'list') {
    return (
      <div className="card-luxury flex gap-6 p-4">
        <Link href={`/product/${product.slug}`} className="flex-shrink-0">
          <div className="relative w-48 aspect-[4/3] rounded-xl overflow-hidden">
            <img
              src={product.primary_image || (product.images?.[0] as string)}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {product.sale_price && (
              <div className="absolute top-2 left-2 bg-accent text-primary text-xs font-bold px-2 py-1 rounded-full">
                SALE
              </div>
            )}
          </div>
        </Link>
        <div className="flex-1 flex flex-col">
          <Link href={`/product/${product.slug}`}>
            <h3 className="font-semibold text-primary hover:text-accent transition-colors text-lg">
              {product.name}
            </h3>
          </Link>
          <p className="text-sm text-text-muted mt-1">{product.material}</p>
          <p className="text-text-light mt-2 line-clamp-2 flex-1">
            {product.short_description}
          </p>
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-2">
              {product.sale_price ? (
                <>
                  <span className="text-xl font-bold text-primary">
                    {formatPrice(product.sale_price)}
                  </span>
                  <span className="text-sm text-text-muted line-through">
                    {formatPrice(product.price)}
                  </span>
                </>
              ) : (
                <span className="text-xl font-bold text-primary">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>
            <button onClick={onAddToCart} className="btn-primary text-sm py-2 px-4">
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card-luxury group">
      <Link href={`/product/${product.slug}`}>
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={product.primary_image || (product.images?.[0] as string)}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {product.sale_price && (
            <div className="absolute top-4 left-4 bg-accent text-primary text-xs font-bold px-3 py-1 rounded-full">
              SALE
            </div>
          )}
          {product.new_arrival && (
            <div className="absolute top-4 right-4 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full">
              NEW
            </div>
          )}
          <button
            onClick={(e) => {
              e.preventDefault();
              setIsWishlisted(!isWishlisted);
            }}
            className="absolute bottom-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-large opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Heart
              className={`w-5 h-5 ${
                isWishlisted ? 'fill-red-500 text-red-500' : 'text-text'
              }`}
            />
          </button>
        </div>
      </Link>
      <div className="p-5">
        <Link href={`/product/${product.slug}`}>
          <h3 className="font-semibold text-primary group-hover:text-accent transition-colors line-clamp-1">
            {product.name}
          </h3>
        </Link>
        <p className="text-sm text-text-muted mt-1">{product.material}</p>
        <div className="flex items-center gap-2 mt-3">
          {product.sale_price ? (
            <>
              <span className="text-lg font-bold text-primary">
                {formatPrice(product.sale_price)}
              </span>
              <span className="text-sm text-text-muted line-through">
                {formatPrice(product.price)}
              </span>
            </>
          ) : (
            <span className="text-lg font-bold text-primary">
              {formatPrice(product.price)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 mt-2">
          <Star className="w-4 h-4 text-accent fill-current" />
          <span className="text-sm text-text-light">
            {product.avg_rating?.toFixed(1) || '5.0'} ({product.review_count || 0})
          </span>
        </div>
        <button
          onClick={onAddToCart}
          className="w-full btn-secondary mt-4 py-2 text-sm opacity-0 group-hover:opacity-100 transition-opacity"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
