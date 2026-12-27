'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Minus, Plus, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { AddToCartButton } from '@/components/product/add-to-cart-button';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart-context';

export function BuyBox({ productId, stock }: { productId: string; stock: number }) {
  const { user } = useAuth();
  const { add } = useCart();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [buying, setBuying] = useState(false);
  const soldOut = stock <= 0;
  const max = Math.min(stock, 100);

  async function buyNow() {
    if (!user) {
      router.push(`/login?next=/products/${productId}`);
      return;
    }
    setBuying(true);
    try {
      await add(productId, qty);
      router.push('/checkout');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not start checkout');
      setBuying(false);
    }
  }

  if (soldOut) {
    return (
      <Button disabled size="lg" className="w-full">
        Sold out
      </Button>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium">Quantity</span>
        <div className="flex items-center rounded-md border border-border">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1}
            className="flex size-9 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
            aria-label="Decrease"
          >
            <Minus className="size-4" />
          </button>
          <span className="w-10 text-center text-sm font-medium">{qty}</span>
          <button
            onClick={() => setQty((q) => Math.min(max, q + 1))}
            disabled={qty >= max}
            className="flex size-9 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
            aria-label="Increase"
          >
            <Plus className="size-4" />
          </button>
        </div>
        <span className="text-xs text-muted-foreground">{stock} in stock</span>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <AddToCartButton productId={productId} quantity={qty} size="lg" variant="outline" className="flex-1" />
        <Button size="lg" className="flex-1" onClick={buyNow} disabled={buying}>
          {buying ? <Spinner /> : <Zap />} Buy now
        </Button>
      </div>
    </div>
  );
}
