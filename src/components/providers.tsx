'use client';

import { Toaster } from 'sonner';
import { AuthProvider } from '@/lib/auth';
import { CartProvider } from '@/lib/cart-context';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <CartProvider>
        {children}
        <Toaster position="top-center" richColors closeButton />
      </CartProvider>
    </AuthProvider>
  );
}
