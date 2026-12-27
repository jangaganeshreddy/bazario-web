import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, BadgeCheck, Package, ShieldCheck, Store } from 'lucide-react';
import { productsApi } from '@/lib/endpoints';
import type { ProductDetail } from '@/lib/types';
import { formatPrice } from '@/lib/format';
import { Container } from '@/components/layout/container';
import { Badge } from '@/components/ui/badge';
import { ProductGallery } from '@/components/product/product-gallery';
import { BuyBox } from '@/components/product/buy-box';
import { TrustBadge } from '@/components/product/trust-badge';
import { ReportButton } from '@/components/product/report-button';
import { ViewTracker } from '@/components/product/view-tracker';
import { ProductGrid } from '@/components/product/product-grid';

export const revalidate = 20;

type Params = Promise<{ id: string }>;

async function fetchProduct(id: string): Promise<ProductDetail | null> {
  try {
    return await productsApi.detail(id, { next: { revalidate: 20 } });
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Params }) {
  const { id } = await params;
  const product = await fetchProduct(id);
  if (!product) return { title: 'Product not found' };
  return {
    title: product.title,
    description: product.description ?? `${product.title} on Bazario`,
  };
}

export default async function ProductDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const product = await fetchProduct(id);
  if (!product) notFound();

  const soldOut = product.stock <= 0 || product.status === 'SOLD_OUT';

  return (
    <div>
      <ViewTracker productId={product.id} />
      <Container className="py-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="size-3.5" />
          <Link href="/products" className="hover:text-foreground">Products</Link>
          <ChevronRight className="size-3.5" />
          <span className="truncate text-foreground">{product.title}</span>
        </nav>

        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          <ProductGallery images={product.images} title={product.title} />

          <div>
            <div className="flex flex-wrap items-center gap-2">
              {product.isFirstParty && (
                <Badge variant="default"><BadgeCheck className="size-3.5" /> Bazario Official</Badge>
              )}
              <Badge variant={product.condition === 'NEW' ? 'success' : 'secondary'}>
                {product.condition === 'NEW' ? 'Brand new' : 'Used'}
              </Badge>
            </div>

            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{product.title}</h1>

            <div className="mt-4 flex items-end gap-3">
              <span className="text-3xl font-bold">{formatPrice(product.priceCents, product.currency)}</span>
            </div>

            <div className="mt-4 flex items-center gap-2 text-sm">
              {soldOut ? (
                <span className="font-medium text-destructive">Out of stock</span>
              ) : (
                <span className="flex items-center gap-1.5 font-medium text-success">
                  <Package className="size-4" /> In stock ({product.stock} available)
                </span>
              )}
            </div>

            <div className="mt-6 border-t border-border pt-6">
              <BuyBox productId={product.id} stock={product.stock} />
            </div>

            {/* Seller card */}
            <Link
              href={`/sellers/${product.seller.id}`}
              className="mt-6 flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary"
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
                <Store className="size-5" />
              </span>
              <div className="flex-1">
                <p className="text-sm font-semibold">{product.seller.name}</p>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  {product.seller.phoneVerified && <ShieldCheck className="size-3.5 text-success" />}
                  {product.seller.phoneVerified ? 'Verified seller' : 'Seller'}
                </p>
              </div>
              <TrustBadge score={product.seller.trustScore} />
            </Link>

            {product.description && (
              <div className="mt-6 border-t border-border pt-6">
                <h2 className="text-sm font-semibold">Description</h2>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                  {product.description}
                </p>
              </div>
            )}

            <div className="mt-6">
              <ReportButton productId={product.id} />
            </div>
          </div>
        </div>

        {/* Similar */}
        {product.similar.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 text-xl font-bold">Similar products</h2>
            <ProductGrid products={product.similar} />
          </section>
        )}
      </Container>
    </div>
  );
}
