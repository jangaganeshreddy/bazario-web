'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Lock, CreditCard } from 'lucide-react';
import { toast } from 'sonner';
import { useCart } from '@/lib/cart-context';
import { ordersApi } from '@/lib/endpoints';
import { formatPrice } from '@/lib/format';
import { RequireAuth } from '@/components/auth/require-auth';
import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/common/empty-state';

function CheckoutView() {
  const { cart, refresh } = useCart();
  const router = useRouter();
  const [placing, setPlacing] = useState(false);

  async function placeOrder() {
    setPlacing(true);
    try {
      const res = await ordersApi.checkout();
      if (res.mode === 'stripe' && res.checkoutUrl) {
        window.location.href = res.checkoutUrl;
        return;
      }
      // Dev/demo mode — confirm immediately (no Stripe configured).
      await ordersApi.confirmDev(res.orderId);
      await refresh();
      toast.success('Order placed successfully!');
      router.push('/orders?success=1');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Checkout failed');
      setPlacing(false);
    }
  }

  if (!cart || cart.items.length === 0) {
    return (
      <Container className="py-12">
        <EmptyState
          title="Nothing to check out"
          description="Your cart is empty."
          action={
            <Button asChild>
              <Link href="/products">Browse products</Link>
            </Button>
          }
        />
      </Container>
    );
  }

  return (
    <Container className="py-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Review */}
        <div>
          <h2 className="mb-4 text-lg font-semibold">Review your order</h2>
          <div className="divide-y divide-border rounded-lg border border-border bg-card">
            {cart.items.map((item) => (
              <div key={item.itemId} className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <p className="truncate font-medium">{item.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatPrice(item.priceCents, item.currency)} × {item.quantity} · {item.seller.name}
                  </p>
                </div>
                <span className="font-semibold">{formatPrice(item.lineTotalCents, item.currency)}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-lg border border-border bg-accent/50 p-4">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-success" />
            <div className="text-sm">
              <p className="font-medium">Buyer protection included</p>
              <p className="text-muted-foreground">
                Every order is covered by Bazario&apos;s trust &amp; safety guarantee. This is a demo checkout —
                no real payment is taken.
              </p>
            </div>
          </div>
        </div>

        {/* Payment summary */}
        <div className="lg:sticky lg:top-32 lg:self-start">
          <div className="rounded-lg border border-border bg-card p-6">
            <h2 className="text-lg font-semibold">Payment</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal ({cart.itemCount} items)</dt>
                <dd>{formatPrice(cart.subtotalCents)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Shipping</dt>
                <dd className="text-success">Free</dd>
              </div>
            </dl>
            <div className="mt-4 flex justify-between border-t border-border pt-4 text-base font-semibold">
              <span>Total</span>
              <span>{formatPrice(cart.subtotalCents)}</span>
            </div>
            <Button size="lg" className="mt-6 w-full" onClick={placeOrder} disabled={placing}>
              {placing ? <Spinner /> : <CreditCard />} Place order
            </Button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="size-3.5" /> Secure, encrypted checkout
            </p>
          </div>
        </div>
      </div>
    </Container>
  );
}

export default function CheckoutPage() {
  return (
    <RequireAuth>
      <PageHeader title="Checkout" />
      <CheckoutView />
    </RequireAuth>
  );
}
