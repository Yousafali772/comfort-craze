'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Calendar } from 'lucide-react';
import { supabase, Blog } from '@/lib/supabase';

export default function BlogPostPage({ params }: { params: { slug: string } }) {
  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBlog() {
      const { data } = await supabase
        .from('blogs')
        .select('*')
        .eq('slug', params.slug)
        .eq('is_published', true)
        .maybeSingle();
      setBlog(data ?? null);
      setLoading(false);
    }
    fetchBlog();
  }, [params.slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background section-padding">
        <p className="text-body text-center">Loading article…</p>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-background section-padding">
        <div className="container-luxury text-center max-w-md mx-auto">
          <h1 className="heading-lg mb-4">Article not found</h1>
          <p className="text-body mb-6">
            This article may have been moved or is no longer published.
          </p>
          <Link href="/blog" className="btn-primary">
            Back to Blog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <section className="py-20 bg-primary text-white">
        <div className="container-luxury max-w-3xl">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-white/70 hover:text-accent transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" /> All articles
          </Link>
          {blog.category && (
            <p className="text-accent text-sm uppercase tracking-wider mb-3">
              {blog.category}
            </p>
          )}
          <h1 className="heading-xl">{blog.title}</h1>
          <p className="text-white/60 mt-4 flex items-center gap-2 text-sm">
            <Calendar className="w-4 h-4" />
            {blog.published_at
              ? new Date(blog.published_at).toLocaleDateString('en-PK', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })
              : ''}
            {blog.author_name ? ` · ${blog.author_name}` : ''}
          </p>
        </div>
      </section>
      <section className="section-padding">
        <div className="container-luxury max-w-3xl">
          {blog.featured_image && (
            <div className="rounded-2xl overflow-hidden mb-10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={blog.featured_image} alt={blog.title} className="w-full object-cover" />
            </div>
          )}
          {(blog.content || blog.excerpt || '')
            .split(/\n{2,}/)
            .filter(Boolean)
            .map((paragraph, i) => (
              <p key={i} className="text-body mb-5 leading-relaxed">
                {paragraph}
              </p>
            ))}
        </div>
      </section>
    </div>
  );
}
