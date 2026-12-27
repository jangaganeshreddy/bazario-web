'use client';

import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Package, CheckCircle2, Clock, Truck, XCircle } from 'lucide-react';
import { ordersApi } from '@/lib/endpoints';
import type { Order, OrderStatus } from '@/lib/types';
import { formatPrice, formatDateTime } from '@/lib/format';
import { RequireAuth } from '@/components/auth/require-auth';
import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/common/empty-state';

const STATUS: Record<OrderStatus, { variant: 'success' | 'warning' | 'secondary' | 'destructive' | 'default'; icon: React.ComponentType<{ className?: string }>; label: string }> = {
  PENDING: { variant: 'warning', icon: Clock, label: 'Pending' },
  PAID: { variant: 'success', icon: CheckCircle2, label: 'Paid' },
  SHIPPED: { variant: 'default', icon: Truck, label: 'Shipped' },
  DELIVERED: { variant: 'success', icon: CheckCircle2, label: 'Delivered' },
  CANCELLED: { variant: 'destructive', icon: XCircle, label: 'Cancelled' },
};

function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const s = STATUS[status] ?? STATUS.PENDING;
  const Icon = s.icon;
  return (
    <Badge variant={s.variant}>
      <Icon className="size-3.5" /> {s.label}
    </Badge>
  );
}

function OrdersView() {
  const params = useSearchParams();
  const justOrdered = params.get('success') === '1';
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    ordersApi.mine().then(setOrders).catch(() => setOrders([]));
  }, []);

  if (orders === null) {
    return (
      <Container className="flex min-h-[40vh] items-center justify-center">
        <Spinner className="size-6 text-primary" />
      </Container>
    );
  }

  return (
    <Container className="py-8">
      {justOrdered && (
        <div className="mb-6 flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
          <CheckCircle2 className="size-5" />
          <p className="text-sm font-medium">Your order was placed successfully. Thank you for shopping on Bazario!</p>
        </div>
      )}

      {orders.length === 0 ? (
        <EmptyState
          icon={<Package className="size-6" />}
          title="No orders yet"
          description="When you place an order, it'll show up here."
          action={
            <Button asChild>
              <Link href="/products">Browse products</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="rounded-lg border border-border bg-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
                <div>
                  <p className="text-sm font-semibold">Order #{order.id.slice(0, 8).toUpperCase()}</p>
                  <p className="text-xs text-muted-foreground">{formatDateTime(order.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <OrderStatusBadge status={order.status} />
                  <span className="font-semibold">{formatPrice(order.totalCents)}</span>
                </div>
              </div>
              <div className="divide-y divide-border">
                {order.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between gap-4 p-4 text-sm">
                    <Link href={`/products/${item.productId}`} className="font-medium hover:text-primary">
                      {item.title}
                    </Link>
                    <span className="text-muted-foreground">
                      {formatPrice(item.unitPriceCents)} × {item.quantity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </Container>
  );
}

export default function OrdersPage() {
  return (
    <RequireAuth>
      <PageHeader title="Your orders" description="Track and review everything you've bought." />
      <Suspense>
        <OrdersView />
      </Suspense>
    </RequireAuth>
  );
}
