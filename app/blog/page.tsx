'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Calendar, ArrowRight, Search } from 'lucide-react';
import { supabase, Blog } from '@/lib/supabase';

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

export default function BlogPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    async function fetchBlogs() {
      const { data, error } = await supabase
        .from('blogs')
        .select('*')
        .eq('is_published', true)
        .order('published_at', { ascending: false });

      if (data && !error) {
        setBlogs(data);
      }
      setLoading(false);
    }
    fetchBlogs();
  }, []);

  const categories = Array.from(new Set(blogs.map((b) => b.category).filter(Boolean) as string[]));

  const filteredBlogs = blogs.filter((blog) => {
    const matchesSearch = searchQuery
      ? blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blog.excerpt?.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    const matchesCategory = selectedCategory
      ? blog.category === selectedCategory
      : true;
    return matchesSearch && matchesCategory;
  });

  const featuredBlog = filteredBlogs[0];
  const otherBlogs = filteredBlogs.slice(1);

  return (
    <div className="min-h-screen bg-background">
      <section className="py-20 bg-primary text-white">
        <div className="container-luxury text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="heading-xl"
          >
            Design Journal
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-white/70 mt-4 max-w-xl mx-auto"
          >
            Insights, inspiration, and behind-the-scenes stories from the world of luxury furniture
          </motion.p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-luxury">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles..."
                className="input-luxury pl-12"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-4 py-2 rounded-full text-sm transition-colors ${
                  !selectedCategory ? 'bg-primary text-white' : 'bg-white text-text-light hover:bg-accent/10'
                }`}
              >
                All
              </button>
              {categories.map((category) => (
                <button
                  key={category as string}
                  onClick={() => setSelectedCategory(category as string)}
                  className={`px-4 py-2 rounded-full text-sm transition-colors ${
                    selectedCategory === category
                      ? 'bg-primary text-white'
                      : 'bg-white text-text-light hover:bg-accent/10'
                  }`}
                >
                  {category as string}
                </button>
              ))}
            </div>
          </div>

          {featuredBlog && (
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              className="mb-12"
            >
              <Link href={`/blog/${featuredBlog.slug}`} className="group block">
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  <div className="aspect-[16/10] rounded-2xl overflow-hidden">
                    <img
                      src={featuredBlog.featured_image || 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=800'}
                      alt={featuredBlog.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      {featuredBlog.category && (
                        <span className="px-3 py-1 bg-accent/20 text-primary text-sm font-medium rounded-full">
                          {featuredBlog.category}
                        </span>
                      )}
                      {featuredBlog.published_at && (
                        <span className="text-sm text-text-muted flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(featuredBlog.published_at).toLocaleDateString('en-IN', {
                            month: 'long',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      )}
                    </div>
                    <h2 className="heading-md mb-4 group-hover:text-accent transition-colors">
                      {featuredBlog.title}
                    </h2>
                    <p className="text-body">{featuredBlog.excerpt}</p>
                    <div className="mt-4 flex items-center text-accent font-medium group-hover:text-primary transition-colors">
                      Read Article
                      <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          )}

          {otherBlogs.length > 0 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {otherBlogs.map((blog, index) => (
                <motion.div
                  key={blog.id}
                  initial="hidden"
                  animate="visible"
                  variants={fadeInUp}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link href={`/blog/${blog.slug}`} className="group block">
                    <div className="card-luxury">
                      <div className="aspect-[4/3] overflow-hidden">
                        <img
                          src={blog.featured_image || 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=600'}
                          alt={blog.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="p-6">
                        <div className="flex items-center gap-2 mb-3">
                          {blog.category && (
                            <span className="text-accent text-sm">{blog.category}</span>
                          )}
                          <span className="text-border">|</span>
                          <span className="text-sm text-text-muted">
                            {blog.published_at && new Date(blog.published_at).toLocaleDateString('en-IN', {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        </div>
                        <h3 className="font-semibold text-primary group-hover:text-accent transition-colors line-clamp-2">
                          {blog.title}
                        </h3>
                        <p className="text-sm text-text-light mt-2 line-clamp-2">{blog.excerpt}</p>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}

          {!loading && filteredBlogs.length === 0 && (
            <div className="text-center py-12">
              <p className="text-text-light">No articles found matching your criteria</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
