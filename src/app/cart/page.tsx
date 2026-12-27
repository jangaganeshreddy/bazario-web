'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ShoppingCart, Minus, Plus, Trash2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { useCart } from '@/lib/cart-context';
import { formatPrice } from '@/lib/format';
import { RequireAuth } from '@/components/auth/require-auth';
import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { ProductImage } from '@/components/common/product-image';
import { EmptyState } from '@/components/common/empty-state';

function CartView() {
  const { cart, update, remove, loading } = useCart();
  const [busy, setBusy] = useState<string | null>(null);

  async function changeQty(itemId: string, qty: number) {
    if (qty < 1) return;
    setBusy(itemId);
    try {
      await update(itemId, qty);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update quantity');
    } finally {
      setBusy(null);
    }
  }

  async function removeItem(itemId: string) {
    setBusy(itemId);
    try {
      await remove(itemId);
      toast.success('Removed from cart');
    } catch {
      toast.error('Could not remove item');
    } finally {
      setBusy(null);
    }
  }

  if (loading && !cart) {
    return (
      <Container className="flex min-h-[40vh] items-center justify-center">
        <Spinner className="size-6 text-primary" />
      </Container>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <Container className="py-12">
        <EmptyState
          icon={<ShoppingCart className="size-6" />}
          title="Your cart is empty"
          description="Browse the marketplace and add items you love."
          action={
            <Button asChild>
              <Link href="/products">Start shopping</Link>
            </Button>
          }
        />
      </Container>
    );
  }

  const hasBlocked = cart.items.some((i) => !i.purchasable);

  return (
    <Container className="py-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          {cart.items.map((item) => (
            <div key={item.itemId} className="flex gap-4 rounded-lg border border-border bg-card p-4">
              <Link href={`/products/${item.productId}`} className="size-24 shrink-0 overflow-hidden rounded-md">
                <ProductImage src={item.image} alt={item.title} />
              </Link>
              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link href={`/products/${item.productId}`} className="font-medium hover:text-primary">
                      {item.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">by {item.seller.name}</p>
                  </div>
                  <button
                    onClick={() => removeItem(item.itemId)}
                    disabled={busy === item.itemId}
                    className="text-muted-foreground hover:text-destructive"
                    aria-label="Remove"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>

                {!item.purchasable && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-destructive">
                    <AlertTriangle className="size-3.5" /> Currently unavailable — remove to check out
                  </p>
                )}

                <div className="mt-auto flex items-center justify-between pt-2">
                  <div className="flex items-center rounded-md border border-border">
                    <button
                      onClick={() => changeQty(item.itemId, item.quantity - 1)}
                      disabled={busy === item.itemId || item.quantity <= 1}
                      className="flex size-8 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                      aria-label="Decrease"
                    >
                      <Minus className="size-3.5" />
                    </button>
                    <span className="w-9 text-center text-sm font-medium">
                      {busy === item.itemId ? '…' : item.quantity}
                    </span>
                    <button
                      onClick={() => changeQty(item.itemId, item.quantity + 1)}
                      disabled={busy === item.itemId || item.quantity >= item.stock}
                      className="flex size-8 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                      aria-label="Increase"
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                  <span className="font-semibold">{formatPrice(item.lineTotalCents, item.currency)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:sticky lg:top-32 lg:self-start">
          <div className="rounded-lg border border-border bg-card p-6">
            <h2 className="text-lg font-semibold">Order summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Items ({cart.itemCount})</dt>
                <dd>{formatPrice(cart.subtotalCents)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Shipping</dt>
                <dd className="text-success">Free</dd>
              </div>
            </dl>
            <div className="mt-4 flex justify-between border-t border-border pt-4 text-base font-semibold">
              <span>Subtotal</span>
              <span>{formatPrice(cart.subtotalCents)}</span>
            </div>
            {hasBlocked ? (
              <Button size="lg" className="mt-6 w-full" disabled>
                Proceed to checkout
              </Button>
            ) : (
              <Button asChild size="lg" className="mt-6 w-full">
                <Link href="/checkout">Proceed to checkout</Link>
              </Button>
            )}
            {hasBlocked && (
              <p className="mt-2 text-center text-xs text-destructive">
                Remove unavailable items to continue.
              </p>
            )}
            <Link href="/products" className="mt-3 block text-center text-sm text-primary hover:underline">
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    </Container>
  );
}

export default function CartPage() {
  return (
    <RequireAuth>
      <PageHeader title="Your cart" />
      <CartView />
    </RequireAuth>
  );
}
