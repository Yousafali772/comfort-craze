"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Clock,
  Shield,
  Truck,
  Star,
  Play,
} from "lucide-react";
import { supabase, Product, Category, Blog } from "@/lib/supabase";

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [productsRes, categoriesRes, bestSellersRes, blogsRes] =
          await Promise.all([
            supabase.from("products").select("*").eq("featured", true).limit(4),
            supabase
              .from("categories")
              .select("*")
              .eq("is_active", true)
              .order("display_order"),
            supabase
              .from("products")
              .select("*")
              .eq("best_seller", true)
              .limit(4),
            supabase
              .from("blogs")
              .select("*")
              .eq("is_published", true)
              .limit(3),
          ]);

        if (productsRes.data) setFeaturedProducts(productsRes.data);
        if (categoriesRes.data) setCategories(categoriesRes.data);
        if (bestSellersRes.data) setBestSellers(bestSellersRes.data);
        if (blogsRes.data) setBlogs(blogsRes.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency: "PKR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div>
      <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-gradient-to-br from-background via-background to-primary/5">
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
              rotate: [0, 5, 0],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute -top-20 -right-20 w-96 h-96 bg-accent/20 rounded-full blur-3xl"
          />
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, -5, 0],
            }}
            transition={{
              duration: 15,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-primary/10 rounded-full blur-3xl"
          />
        </div>

        <div className="container-luxury relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={staggerContainer}
              className="text-center lg:text-left"
            >
              <motion.span
                variants={fadeInUp}
                className="inline-block px-4 py-2 bg-accent/20 text-primary rounded-full text-sm font-medium mb-6"
              >
                Handcrafted Luxury Since 2020
              </motion.span>
              <motion.h1 variants={fadeInUp} className="heading-xl mb-6">
                Luxury Sofas <span className="text-accent">Crafted</span> for
                Modern Living
              </motion.h1>
              <motion.p
                variants={fadeInUp}
                className="text-body-lg mb-8 max-w-lg mx-auto lg:mx-0"
              >
                Experience timeless comfort with handcrafted sofas designed
                exclusively for elegant living spaces. Each piece tells a story
                of exceptional craftsmanship.
              </motion.p>
              <motion.div
                variants={fadeInUp}
                className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
              >
                <Link href="/shop" className="btn-primary group">
                  Explore Collection
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link href="/customize" className="btn-secondary">
                  Customize Your Sofa
                </Link>
              </motion.div>
              <motion.div
                variants={fadeInUp}
                className="flex items-center justify-center lg:justify-start gap-8 mt-10"
              >
                <div className="text-center">
                  <p className="text-3xl font-playfair font-bold text-primary">
                    10K+
                  </p>
                  <p className="text-sm text-text-light">Happy Customers</p>
                </div>
                <div className="w-px h-12 bg-border" />
                <div className="text-center">
                  <p className="text-3xl font-playfair font-bold text-primary">
                    500+
                  </p>
                  <p className="text-sm text-text-light">Custom Sofas</p>
                </div>
                <div className="w-px h-12 bg-border" />
                <div className="text-center">
                  <p className="text-3xl font-playfair font-bold text-primary">
                    10
                  </p>
                  <p className="text-sm text-text-light">Year Warranty</p>
                </div>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="relative"
            >
              <div className="relative aspect-square max-w-xl mx-auto">
                <div className="absolute inset-0 bg-gradient-to-br from-accent/30 to-primary/20 rounded-full blur-3xl transform -rotate-6" />
                <img
                  src="https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200"
                  alt="Luxury Sofa"
                  className="relative rounded-[2rem] shadow-large object-cover w-full h-full"
                />
                <motion.div
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 }}
                  className="absolute -right-4 top-1/4 bg-white rounded-2xl shadow-large p-4 hidden md:block"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center">
                      <Shield className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-primary">
                        10 Year Warranty
                      </p>
                      <p className="text-sm text-text-light">On all products</p>
                    </div>
                  </div>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1 }}
                  className="absolute -left-4 bottom-1/4 bg-white rounded-2xl shadow-large p-4 hidden md:block"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <Star className="w-6 h-6 text-accent" />
                    </div>
                    <div>
                      <p className="font-semibold text-primary">4.9/5 Rating</p>
                      <p className="text-sm text-text-light">2,500+ Reviews</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-8 border-b border-border bg-white">
        <div className="container-luxury overflow-hidden">
          <motion.div
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="flex items-center gap-16 whitespace-nowrap"
          >
            {[...Array(2)].map((_, setIndex) => (
              <div key={setIndex} className="flex items-center gap-16">
                {[
                  "Featured in Architectural Digest",
                  "Preferred by Interior Designers",
                  "Export Quality Certified",
                  "ISO 9001:2015 Certified",
                  "Eco-Friendly Manufacturing",
                  "Handcrafted with Love",
                ].map((text, idx) => (
                  <span
                    key={idx}
                    className="text-text-muted text-sm uppercase tracking-widest flex items-center gap-4"
                  >
                    <span className="w-2 h-2 bg-accent rounded-full" />
                    {text}
                  </span>
                ))}
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-luxury">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.span
              variants={fadeInUp}
              className="text-accent font-medium uppercase tracking-wider text-sm"
            >
              Our Collections
            </motion.span>
            <motion.h2 variants={fadeInUp} className="heading-lg mt-3">
              Explore by Category
            </motion.h2>
            <motion.p
              variants={fadeInUp}
              className="text-body mt-4 max-w-2xl mx-auto"
            >
              From classic Chesterfields to modern sectionals, find the perfect
              sofa for your space
            </motion.p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {categories.slice(0, 8).map((category, index) => (
              <motion.div
                key={category.id}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeInUp}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  href={`/shop?category=${category.slug}`}
                  className="group relative block"
                >
                  <div className="aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-primary/5 to-accent/10">
                    <div className="absolute inset-0 flex items-center justify-center p-6">
                      <span className="text-4xl font-playfair font-bold text-primary/20 group-hover:text-accent/30 transition-colors">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="font-semibold text-primary group-hover:text-accent transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-sm text-text-muted flex items-center justify-between mt-1">
                      <span>Explore</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-gradient-to-b from-white to-background">
        <div className="container-luxury">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8 mb-16"
          >
            <div>
              <motion.span
                variants={fadeInUp}
                className="text-accent font-medium uppercase tracking-wider text-sm"
              >
                Featured Products
              </motion.span>
              <motion.h2 variants={fadeInUp} className="heading-lg mt-3">
                Best Sellers
              </motion.h2>
            </div>
            <motion.div variants={fadeInUp}>
              <Link href="/shop" className="btn-secondary">
                View All Products
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </motion.div>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(bestSellers.length > 0 ? bestSellers : featuredProducts).map(
              (product, index) => (
                <motion.div
                  key={product.id}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeInUp}
                  transition={{ delay: index * 0.1 }}
                >
                  <ProductCard product={product} formatPrice={formatPrice} />
                </motion.div>
              ),
            )}
          </div>
        </div>
      </section>

      <section className="section-padding bg-primary text-white relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-accent/20 to-transparent" />
        </div>

        <div className="container-luxury relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={staggerContainer}
            >
              <motion.span
                variants={fadeInUp}
                className="text-accent font-medium uppercase tracking-wider text-sm"
              >
                Our Process
              </motion.span>
              <motion.h2
                variants={fadeInUp}
                className="heading-lg mt-3 text-white"
              >
                Why Choose Comfort Craze?
              </motion.h2>
              <motion.p variants={fadeInUp} className="text-white/70 mt-4 mb-8">
                Every sofa is a masterpiece, crafted with passion and precision
                by skilled artisans who take pride in their work.
              </motion.p>

              <div className="space-y-6">
                {[
                  {
                    icon: Award,
                    title: "Premium Materials",
                    desc: "Only the finest hardwoods, premium leathers, and luxury fabrics",
                  },
                  {
                    icon: Shield,
                    title: "10 Year Warranty",
                    desc: "We stand behind every piece with our comprehensive warranty",
                  },
                  {
                    icon: Clock,
                    title: "Made to Order",
                    desc: "Each sofa is crafted specifically for you, not mass-produced",
                  },
                  {
                    icon: Truck,
                    title: "White Glove Delivery",
                    desc: "Professional installation and setup at your doorstep",
                  },
                ].map((item, index) => (
                  <motion.div
                    key={item.title}
                    variants={fadeInUp}
                    className="flex gap-4 group"
                  >
                    <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-accent/30 transition-colors">
                      <item.icon className="w-6 h-6 text-accent" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-white">{item.title}</h4>
                      <p className="text-white/60 text-sm">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              <motion.div variants={fadeInUp} className="mt-8">
                <Link href="/about#process" className="btn-accent">
                  Learn Our Process
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Link>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="relative rounded-2xl overflow-hidden">
                <img
                  src="https://images.pexels.com/photos/1866145/pexels-photo-1866145.jpeg?auto=compress&cs=tinysrgb&w=1000"
                  alt="Craftsmanship"
                  className="w-full aspect-square object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-accent rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
                      <Play className="w-6 h-6 text-primary ml-1" />
                    </div>
                    <div>
                      <p className="text-white font-semibold">
                        Watch Our Story
                      </p>
                      <p className="text-white/60 text-sm">2 min video</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-luxury">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.span
              variants={fadeInUp}
              className="text-accent font-medium uppercase tracking-wider text-sm"
            >
              Customer Love
            </motion.span>
            <motion.h2 variants={fadeInUp} className="heading-lg mt-3">
              What Our Customers Say
            </motion.h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: "Ayesha Khan",
                location: "Lahore",
                rating: 5,
                text: "The Buckingham 3-seater transformed our living room. The quality is exceptional, and the attention to detail is remarkable. Worth every rupee!",
                image:
                  "https://images.pexels.com/photos/3764119/pexels-photo-3764119.jpeg?auto=compress&cs=tinysrgb&w=100",
              },
              {
                name: "Ahmed Malik",
                location: "Karachi",
                rating: 5,
                text: "I customized my sofa through Comfort Craze, and it exceeded all expectations. The team was incredibly helpful throughout the process.",
                image:
                  "https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=100",
              },
              {
                name: "Fatima Hassan",
                location: "Islamabad",
                rating: 5,
                text: "From ordering to delivery, everything was seamless. The white-glove service was a nice touch. Our Chesterfield is absolutely stunning!",
                image:
                  "https://images.pexels.com/photos/3756012/pexels-photo-3756012.jpeg?auto=compress&cs=tinysrgb&w=100",
              },
            ].map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeInUp}
                transition={{ delay: index * 0.1 }}
                className="card-luxury p-8"
              >
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-5 h-5 text-accent fill-current"
                    />
                  ))}
                </div>
                <p className="text-text-light leading-relaxed mb-6">
                  {testimonial.text}
                </p>
                <div className="flex items-center gap-4">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-semibold text-primary">
                      {testimonial.name}
                    </p>
                    <p className="text-sm text-text-muted">
                      {testimonial.location}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-gradient-to-b from-background to-white">
        <div className="container-luxury">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.span
              variants={fadeInUp}
              className="text-accent font-medium uppercase tracking-wider text-sm"
            >
              Design Inspiration
            </motion.span>
            <motion.h2 variants={fadeInUp} className="heading-lg mt-3">
              From Our Blog
            </motion.h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {blogs.map((blog, index) => (
              <motion.div
                key={blog.id}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeInUp}
                transition={{ delay: index * 0.1 }}
              >
                <Link href={`/blog/${blog.slug}`} className="group block">
                  <div className="aspect-[4/3] rounded-2xl overflow-hidden">
                    <img
                      src={
                        blog.featured_image ||
                        "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=600"
                      }
                      alt={blog.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="mt-4">
                    <span className="text-accent text-sm uppercase tracking-wider">
                      {blog.category}
                    </span>
                    <h3 className="font-semibold text-primary text-lg mt-2 group-hover:text-accent transition-colors">
                      {blog.title}
                    </h3>
                    <p className="text-text-light mt-2 line-clamp-2">
                      {blog.excerpt}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <Link href="/blog" className="btn-secondary">
              View All Articles
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-r from-primary via-primary to-primary-hover">
        <div className="container-luxury text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            <motion.h2
              variants={fadeInUp}
              className="heading-lg text-white mb-6"
            >
              Ready to Transform Your Space?
            </motion.h2>
            <motion.p
              variants={fadeInUp}
              className="text-white/70 mb-8 max-w-xl mx-auto"
            >
              Explore our collection or design your dream sofa with our
              customization options
            </motion.p>
            <motion.div
              variants={fadeInUp}
              className="flex flex-wrap justify-center gap-4"
            >
              <Link href="/shop" className="btn-accent">
                Shop Collection
              </Link>
              <Link
                href="/customize"
                className="inline-flex items-center justify-center px-8 py-4 bg-transparent border-2 border-white text-white font-medium rounded-xl transition-all duration-300 hover:bg-white hover:text-primary"
              >
                Customize Now
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

function ProductCard({
  product,
  formatPrice,
}: {
  product: Product;
  formatPrice: (price: number) => string;
}) {
  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="card-luxury">
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={
              product.primary_image ||
              (product.images?.[0] as string) ||
              "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=600"
            }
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
        </div>
        <div className="p-5">
          <h3 className="font-semibold text-primary group-hover:text-accent transition-colors line-clamp-1">
            {product.name}
          </h3>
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
              {product.avg_rating?.toFixed(1) || "5.0"} (
              {product.review_count || 0})
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
