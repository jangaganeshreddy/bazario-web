'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { productsApi } from '@/lib/endpoints';
import type { ProductDetail } from '@/lib/types';
import { RequireAuth } from '@/components/auth/require-auth';
import { SellerShell } from '@/components/seller/seller-shell';
import { ProductForm, type ProductFormInitial } from '@/components/seller/product-form';
import { Spinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/common/empty-state';

function EditProduct() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    productsApi
      .detail(id)
      .then((p) => {
        setProduct(p);
        setState('ready');
      })
      .catch(() => setState('error'));
  }, [id]);

  if (state === 'loading') {
    return (
      <div className="flex min-h-[30vh] items-center justify-center">
        <Spinner className="size-6 text-primary" />
      </div>
    );
  }

  if (state === 'error' || !product) {
    return <EmptyState title="Listing not found" description="This product may have been removed." />;
  }

  const initial: ProductFormInitial = {
    title: product.title,
    description: product.description ?? '',
    priceCents: product.priceCents,
    condition: product.condition,
    stock: product.stock,
    categoryId: product.categoryId,
    imageUrls: product.images,
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-xl font-bold">Edit listing</h1>
        <p className="text-sm text-muted-foreground">Update details for “{product.title}”.</p>
      </div>
      <ProductForm mode="edit" productId={product.id} initial={initial} />
    </>
  );
}

export default function EditProductPage() {
  return (
    <RequireAuth role="SELLER">
      <SellerShell>
        <EditProduct />
      </SellerShell>
    </RequireAuth>
  );
}
