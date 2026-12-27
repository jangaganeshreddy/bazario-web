'use client';

import { useEffect, useState } from 'react';
import { Receipt, Truck, CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { ordersApi } from '@/lib/endpoints';
import type { Fulfilment, SellerOrderItem } from '@/lib/types';
import { formatPrice, formatDate } from '@/lib/format';
import { RequireAuth } from '@/components/auth/require-auth';
import { SellerShell } from '@/components/seller/seller-shell';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/common/empty-state';

const FULFILMENT: Record<Fulfilment, { variant: 'warning' | 'default' | 'success'; icon: React.ComponentType<{ className?: string }>; label: string }> = {
  PENDING: { variant: 'warning', icon: Clock, label: 'To ship' },
  SHIPPED: { variant: 'default', icon: Truck, label: 'Shipped' },
  DELIVERED: { variant: 'success', icon: CheckCircle2, label: 'Delivered' },
};

function SellerOrders() {
  const [items, setItems] = useState<SellerOrderItem[] | null>(null);
  const [shipping, setShipping] = useState<string | null>(null);

  useEffect(() => {
    ordersApi.sellerItems().then(setItems).catch(() => setItems([]));
  }, []);

  async function ship(itemId: string) {
    setShipping(itemId);
    try {
      await ordersApi.ship(itemId);
      setItems((prev) => prev?.map((i) => (i.itemId === itemId ? { ...i, fulfilment: 'SHIPPED' } : i)) ?? null);
      toast.success('Marked as shipped');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update');
    } finally {
      setShipping(null);
    }
  }

  if (items === null) {
    return (
      <div className="flex min-h-[30vh] items-center justify-center">
        <Spinner className="size-6 text-primary" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold">Orders</h1>
        <p className="text-sm text-muted-foreground">Fulfil orders for your listings.</p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Receipt className="size-6" />}
          title="No orders yet"
          description="When buyers purchase your products, their orders appear here to fulfil."
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          {items.map((item, i) => {
            const f = FULFILMENT[item.fulfilment] ?? FULFILMENT.PENDING;
            const Icon = f.icon;
            return (
              <div key={item.itemId} className={`flex flex-wrap items-center gap-4 p-4 ${i > 0 ? 'border-t border-border' : ''}`}>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{item.title}</p>
                  <p className="text-xs text-muted-foreground">
                    Order #{item.orderId.slice(0, 8).toUpperCase()} · {formatDate(item.createdAt)}
                  </p>
                </div>
                <div className="text-sm text-muted-foreground">
                  {formatPrice(item.unitPriceCents)} × {item.quantity}
                </div>
                <Badge variant={f.variant}><Icon className="size-3.5" /> {f.label}</Badge>
                {item.fulfilment === 'PENDING' ? (
                  <Button size="sm" onClick={() => ship(item.itemId)} disabled={shipping === item.itemId}>
                    {shipping === item.itemId ? <Spinner /> : <Truck />} Mark shipped
                  </Button>
                ) : (
                  <div className="w-[120px]" />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function SellerOrdersPage() {
  return (
    <RequireAuth role="SELLER">
      <SellerShell>
        <SellerOrders />
      </SellerShell>
    </RequireAuth>
  );
}
