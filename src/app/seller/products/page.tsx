'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Package } from 'lucide-react';
import { toast } from 'sonner';
import { productsApi } from '@/lib/endpoints';
import type { ProductCard, ProductStatus } from '@/lib/types';
import { formatPrice } from '@/lib/format';
import { RequireAuth } from '@/components/auth/require-auth';
import { SellerShell } from '@/components/seller/seller-shell';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { Modal } from '@/components/ui/modal';
import { ProductImage } from '@/components/common/product-image';
import { EmptyState } from '@/components/common/empty-state';

const STATUS_VARIANT: Record<ProductStatus, 'success' | 'warning' | 'secondary' | 'destructive'> = {
  ACTIVE: 'success',
  PENDING_REVIEW: 'warning',
  DRAFT: 'secondary',
  SOLD_OUT: 'secondary',
  DISABLED: 'destructive',
};

function Listings() {
  const [products, setProducts] = useState<ProductCard[] | null>(null);
  const [toDelete, setToDelete] = useState<ProductCard | null>(null);
  const [deleting, setDeleting] = useState(false);

  function load() {
    productsApi
      .mine()
      .then((list) => setProducts(list.filter((p) => p.status !== 'DISABLED')))
      .catch(() => setProducts([]));
  }
  useEffect(load, []);

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await productsApi.remove(toDelete.id);
      toast.success('Listing deleted');
      setProducts((prev) => prev?.filter((p) => p.id !== toDelete.id) ?? null);
      setToDelete(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not delete');
    } finally {
      setDeleting(false);
    }
  }

  if (products === null) {
    return (
      <div className="flex min-h-[30vh] items-center justify-center">
        <Spinner className="size-6 text-primary" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">My listings</h1>
          <p className="text-sm text-muted-foreground">{products.length} total</p>
        </div>
        <Button asChild>
          <Link href="/seller/products/new"><Plus /> New listing</Link>
        </Button>
      </div>

      {products.length === 0 ? (
        <EmptyState
          icon={<Package className="size-6" />}
          title="No listings yet"
          description="Create your first product to start selling."
          action={
            <Button asChild><Link href="/seller/products/new"><Plus /> New listing</Link></Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          {products.map((p, i) => (
            <div
              key={p.id}
              className={`flex items-center gap-4 p-4 ${i > 0 ? 'border-t border-border' : ''}`}
            >
              <Link href={`/products/${p.id}`} className="size-14 shrink-0 overflow-hidden rounded-md">
                <ProductImage src={p.image} alt={p.title} />
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/products/${p.id}`} className="truncate font-medium hover:text-primary">
                  {p.title}
                </Link>
                <div className="mt-1 flex items-center gap-2">
                  <Badge variant={STATUS_VARIANT[p.status]}>{p.status.replace('_', ' ')}</Badge>
                  <span className="text-xs text-muted-foreground">Stock: {p.stock}</span>
                </div>
              </div>
              <span className="hidden font-semibold sm:block">{formatPrice(p.priceCents, p.currency)}</span>
              <div className="flex items-center gap-1">
                <Button asChild variant="ghost" size="icon" aria-label="Edit">
                  <Link href={`/seller/products/${p.id}/edit`}><Pencil /></Link>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Delete"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => setToDelete(p)}
                >
                  <Trash2 />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Delete listing?"
        description={toDelete ? `"${toDelete.title}" will be permanently removed.` : ''}
      >
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setToDelete(null)}>Cancel</Button>
          <Button variant="destructive" onClick={confirmDelete} disabled={deleting}>
            {deleting && <Spinner />} Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export default function SellerProductsPage() {
  return (
    <RequireAuth role="SELLER">
      <SellerShell>
        <Listings />
      </SellerShell>
    </RequireAuth>
  );
}
