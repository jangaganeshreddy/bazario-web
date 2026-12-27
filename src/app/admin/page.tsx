'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ShieldCheck, ShieldAlert, Check, X, Flag, AlertTriangle, Inbox } from 'lucide-react';
import { toast } from 'sonner';
import { adminApi } from '@/lib/endpoints';
import type { AdminReviewQueue } from '@/lib/types';
import { formatPrice, formatDateTime } from '@/lib/format';
import { RequireAuth } from '@/components/auth/require-auth';
import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/common/empty-state';

function riskVariant(score: number): 'destructive' | 'warning' | 'success' {
  if (score >= 60) return 'destructive';
  if (score >= 35) return 'warning';
  return 'success';
}

function AdminConsole() {
  const [queue, setQueue] = useState<AdminReviewQueue | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  function load() {
    adminApi.reviewQueue().then(setQueue).catch(() => setQueue({ pendingProducts: [], openReports: [] }));
  }
  useEffect(load, []);

  async function reviewProduct(id: string, action: 'APPROVE' | 'REJECT') {
    setBusy(id);
    try {
      await adminApi.reviewProduct(id, action);
      setQueue((q) => (q ? { ...q, pendingProducts: q.pendingProducts.filter((p) => p.id !== id) } : q));
      toast.success(action === 'APPROVE' ? 'Listing approved and published' : 'Listing rejected');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setBusy(null);
    }
  }

  async function handleReport(id: string, kind: 'dismiss' | 'action') {
    setBusy(id);
    try {
      if (kind === 'dismiss') await adminApi.dismissReport(id);
      else await adminApi.actionReport(id);
      setQueue((q) => (q ? { ...q, openReports: q.openReports.filter((r) => r.id !== id) } : q));
      toast.success(kind === 'dismiss' ? 'Report dismissed' : 'Report actioned');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setBusy(null);
    }
  }

  if (queue === null) {
    return (
      <Container className="flex min-h-[40vh] items-center justify-center">
        <Spinner className="size-6 text-primary" />
      </Container>
    );
  }

  return (
    <Container className="space-y-10 py-8">
      {/* Review queue */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <ShieldAlert className="size-5 text-primary" />
          <h2 className="text-lg font-semibold">Listings pending review</h2>
          <Badge variant="secondary">{queue.pendingProducts.length}</Badge>
        </div>
        {queue.pendingProducts.length === 0 ? (
          <EmptyState icon={<Check className="size-6" />} title="Queue is clear" description="No listings are awaiting review." />
        ) : (
          <div className="overflow-hidden rounded-lg border border-border bg-card">
            {queue.pendingProducts.map((p, i) => (
              <div key={p.id} className={`flex flex-wrap items-center gap-4 p-4 ${i > 0 ? 'border-t border-border' : ''}`}>
                <div className="min-w-0 flex-1">
                  <Link href={`/products/${p.id}`} className="font-medium hover:text-primary">{p.title}</Link>
                  <p className="text-xs text-muted-foreground">
                    {p.sellerName} · {formatPrice(p.priceCents)} · {formatDateTime(p.createdAt)}
                  </p>
                </div>
                <Badge variant={riskVariant(p.riskScore)}>
                  <AlertTriangle className="size-3.5" /> Risk {p.riskScore}
                </Badge>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" disabled={busy === p.id} onClick={() => reviewProduct(p.id, 'APPROVE')}>
                    <Check /> Approve
                  </Button>
                  <Button size="sm" variant="destructive" disabled={busy === p.id} onClick={() => reviewProduct(p.id, 'REJECT')}>
                    <X /> Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Reports */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <Flag className="size-5 text-primary" />
          <h2 className="text-lg font-semibold">Open reports</h2>
          <Badge variant="secondary">{queue.openReports.length}</Badge>
        </div>
        {queue.openReports.length === 0 ? (
          <EmptyState icon={<Inbox className="size-6" />} title="No open reports" description="User reports will appear here for review." />
        ) : (
          <div className="overflow-hidden rounded-lg border border-border bg-card">
            {queue.openReports.map((r, i) => (
              <div key={r.id} className={`flex flex-wrap items-center gap-4 p-4 ${i > 0 ? 'border-t border-border' : ''}`}>
                <div className="min-w-0 flex-1">
                  <p className="text-sm">{r.reason}</p>
                  <p className="text-xs text-muted-foreground">
                    {r.productId ? `Product report` : r.sellerId ? 'Seller report' : 'Report'} · {formatDateTime(r.createdAt)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" disabled={busy === r.id} onClick={() => handleReport(r.id, 'dismiss')}>
                    Dismiss
                  </Button>
                  <Button size="sm" variant="destructive" disabled={busy === r.id} onClick={() => handleReport(r.id, 'action')}>
                    Take action
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </Container>
  );
}

export default function AdminPage() {
  return (
    <RequireAuth role="ADMIN">
      <PageHeader title="Trust & Safety console" description="Review flagged listings and user reports." />
      <AdminConsole />
    </RequireAuth>
  );
}
