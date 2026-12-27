import Link from 'next/link';
import {
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Laptop,
  Shirt,
  BookOpen,
  Home as HomeIcon,
  Dumbbell,
  Tag,
} from 'lucide-react';
import { productsApi, categoriesApi, searchApi } from '@/lib/endpoints';
import type { Category, ProductCard as ProductCardType } from '@/lib/types';
import { Container } from '@/components/layout/container';
import { Button } from '@/components/ui/button';
import { ProductGrid } from '@/components/product/product-grid';
import { EmptyState } from '@/components/common/empty-state';

export const revalidate = 30;

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  electronics: Laptop,
  fashion: Shirt,
  books: BookOpen,
  'home-kitchen': HomeIcon,
  'sports-outdoors': Dumbbell,
};

async function getData() {
  const [products, categories, recommended] = await Promise.all([
    productsApi.list({ pageSize: 8, sort: 'newest' }, { next: { revalidate: 30 } }).then((r) => r.items).catch(() => []),
    categoriesApi.list({ next: { revalidate: 300 } }).catch(() => [] as Category[]),
    searchApi.recommendations({ next: { revalidate: 30 } }).catch(() => [] as ProductCardType[]),
  ]);
  return { products, categories, recommended };
}

export default async function HomePage() {
  const { products, categories, recommended } = await getData();
  const featured = recommended.length > 0 ? recommended : products;

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-700 text-white">
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:24px_24px]" />
        <Container className="relative py-16 sm:py-24">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-sm font-medium backdrop-blur">
              <Sparkles className="size-4" /> AI-powered marketplace
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Shop a trusted marketplace, <span className="text-indigo-200">discovered by AI</span>.
            </h1>
            <p className="mt-4 text-lg text-indigo-100">
              First-party and verified third-party sellers, every one trust-scored. Find exactly what you mean —
              not just what you type — with semantic search.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-white text-indigo-700 hover:bg-indigo-50">
                <Link href="/products">
                  Browse products <ArrowRight className="size-5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white">
                <Link href="/search">
                  <Sparkles className="size-5" /> Try AI search
                </Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-indigo-100">
              <span className="flex items-center gap-1.5"><ShieldCheck className="size-4" /> Verified sellers</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="size-4" /> Fraud protection</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="size-4" /> Secure checkout</span>
            </div>
          </div>
        </Container>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <Container className="py-12">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-2xl font-bold">Shop by category</h2>
            <Link href="/products" className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              View all <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.slug] ?? Tag;
              return (
                <Link
                  key={cat.id}
                  href={`/products?categoryId=${cat.id}`}
                  className="group flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-6 text-center shadow-sm transition-all hover:border-primary hover:shadow-md"
                >
                  <span className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-6" />
                  </span>
                  <span className="text-sm font-medium">{cat.name}</span>
                </Link>
              );
            })}
          </div>
        </Container>
      )}

      {/* Featured */}
      <Container className="py-6 pb-16">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold">{recommended.length > 0 ? 'Recommended for you' : 'Fresh arrivals'}</h2>
            <p className="mt-1 text-sm text-muted-foreground">Handpicked across trusted sellers.</p>
          </div>
          <Link href="/products" className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            See more <ArrowRight className="size-4" />
          </Link>
        </div>
        {featured.length > 0 ? (
          <ProductGrid products={featured} />
        ) : (
          <EmptyState
            title="Catalog is warming up"
            description="The marketplace is loading its products. Refresh in a moment."
          />
        )}
      </Container>
    </div>
  );
}
