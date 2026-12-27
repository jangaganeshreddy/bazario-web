'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Check } from 'lucide-react';
import { toast } from 'sonner';
import { Button, type ButtonProps } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart-context';
import { searchApi } from '@/lib/endpoints';
import { cn } from '@/lib/utils';

export function AddToCartButton({
  productId,
  quantity = 1,
  disabled,
  label = 'Add to cart',
  className,
  size,
  variant,
}: {
  productId: string;
  quantity?: number;
  disabled?: boolean;
  label?: string;
  className?: string;
  size?: ButtonProps['size'];
  variant?: ButtonProps['variant'];
}) {
  const { user } = useAuth();
  const { add } = useCart();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleClick() {
    if (!user) {
      toast.info('Please sign in to add items to your cart.');
      router.push(`/login?next=/products/${productId}`);
      return;
    }
    setLoading(true);
    try {
      await add(productId, quantity);
      void searchApi.track('ADD_CART', { productId });
      setDone(true);
      toast.success('Added to cart');
      setTimeout(() => setDone(false), 1500);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not add to cart');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      onClick={handleClick}
      disabled={disabled || loading}
      size={size}
      variant={variant}
      className={cn(className)}
    >
      {loading ? <Spinner /> : done ? <Check /> : <ShoppingCart />}
      {label}
    </Button>
  );
}
