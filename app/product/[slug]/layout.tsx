import type { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';
import { SITE_URL } from '@/lib/site';

export const revalidate = 3600;

type ProductSeo = {
  name: string;
  slug: string;
  description: string | null;
  short_description: string | null;
  price: number;
  sale_price: number | null;
  primary_image: string | null;
  stock_quantity: number;
  seo_title: string | null;
  seo_description: string | null;
};

async function fetchProduct(slug: string): Promise<ProductSeo | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  try {
    const supabase = createClient(url, key);
    const { data } = await supabase
      .from('products')
      .select(
        'name, slug, description, short_description, price, sale_price, primary_image, stock_quantity, seo_title, seo_description'
      )
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle();
    return data ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const product = await fetchProduct(params.slug);
  if (!product) {
    return { title: 'Product', alternates: { canonical: `/product/${params.slug}` } };
  }
  const title = (product.seo_title || product.name).replace(/\s*\|\s*Comfort Craze\s*$/i, '');
  const description =
    product.seo_description ||
    product.short_description ||
    product.description?.slice(0, 160) ||
    `${product.name} by Comfort Craze, handcrafted made to order in Pakistan with a 10-year warranty.`;
  return {
    title,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      type: 'website',
      title: `${title} | Comfort Craze`,
      description,
      url: `/product/${product.slug}`,
      images: product.primary_image ? [{ url: product.primary_image, alt: product.name }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | Comfort Craze`,
      description,
      images: product.primary_image ? [product.primary_image] : undefined,
    },
  };
}

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { slug: string };
}) {
  const product = await fetchProduct(params.slug);
  const jsonLd = product
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: product.short_description || product.description || undefined,
        image: product.primary_image || undefined,
        brand: { '@type': 'Brand', name: 'Comfort Craze' },
        offers: {
          '@type': 'Offer',
          url: `${SITE_URL}/product/${product.slug}`,
          priceCurrency: 'PKR',
          price: product.sale_price ?? product.price,
          availability:
            product.stock_quantity > 0
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
        },
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      {children}
    </>
  );
}
