'use client';

import { RequireAuth } from '@/components/auth/require-auth';
import { SellerShell } from '@/components/seller/seller-shell';
import { ProductForm } from '@/components/seller/product-form';

export default function NewProductPage() {
  return (
    <RequireAuth role="SELLER">
      <SellerShell>
        <div className="mb-6">
          <h1 className="text-xl font-bold">New listing</h1>
          <p className="text-sm text-muted-foreground">Add a product to your storefront.</p>
        </div>
        <ProductForm mode="create" />
      </SellerShell>
    </RequireAuth>
  );
}
