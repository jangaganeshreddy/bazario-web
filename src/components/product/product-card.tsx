import Link from 'next/link';
import { BadgeCheck } from 'lucide-react';
import type { ProductCard as ProductCardType } from '@/lib/types';
import { formatPrice } from '@/lib/format';
import { ProductImage } from '@/components/common/product-image';
import { TrustBadge } from '@/components/product/trust-badge';
import { AddToCartButton } from '@/components/product/add-to-cart-button';
import { Badge } from '@/components/ui/badge';

export function ProductCard({ product }: { product: ProductCardType }) {
  const soldOut = product.stock <= 0 || product.status === 'SOLD_OUT';
  return (
    <div className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
      <Link href={`/products/${product.id}`} className="block">
        <div className="relative">
          <ProductImage src={product.image} alt={product.title} />
          <div className="absolute left-2 top-2 flex gap-1.5">
            {product.isFirstParty && (
              <Badge variant="default" className="shadow-sm">
                <BadgeCheck className="size-3.5" /> Official
              </Badge>
            )}
            {product.condition === 'USED' && (
              <Badge variant="secondary" className="shadow-sm">
                Used
              </Badge>
            )}
          </div>
          {soldOut && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/60">
              <span className="rounded-md bg-foreground/80 px-3 py-1 text-xs font-semibold text-background">
                Sold out
              </span>
            </div>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <Link href={`/products/${product.id}`} className="block">
          <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-medium leading-tight hover:text-primary">
            {product.title}
          </h3>
        </Link>
        <div className="mt-auto flex items-center justify-between">
          <span className="text-lg font-semibold">{formatPrice(product.priceCents, product.currency)}</span>
          <TrustBadge score={product.seller.trustScore} showLabel={false} />
        </div>
        <p className="truncate text-xs text-muted-foreground">by {product.seller.name}</p>
        <AddToCartButton
          productId={product.id}
          disabled={soldOut}
          label={soldOut ? 'Unavailable' : 'Add to cart'}
          size="sm"
          variant="outline"
          className="mt-1 w-full"
        />
      </div>
    </div>
  );
}
