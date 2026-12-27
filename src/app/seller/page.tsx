'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  Plus,
  Package,
  Clock,
  Receipt,
  ShieldCheck,
  Mail,
  Phone,
  AlertTriangle,
  TrendingUp,
} from 'lucide-react';
import { sellersApi, productsApi, ordersApi } from '@/lib/endpoints';
import type { ProductCard, SellerProfile, SellerOrderItem } from '@/lib/types';
import { formatDate } from '@/lib/format';
import { RequireAuth } from '@/components/auth/require-auth';
import { SellerShell } from '@/components/seller/seller-shell';
import { TrustBadge } from '@/components/product/trust-badge';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';

function StatCard({ icon: Icon, label, value, href }: { icon: React.ComponentType<{ className?: string }>; label: string; value: number | string; href: string }) {
  return (
    <Link href={href} className="rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary">
      <div className="flex items-center justify-between">
        <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <Icon className="size-5" />
        </span>
        <span className="text-2xl font-bold">{value}</span>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{label}</p>
    </Link>
  );
}

function Dashboard() {
  const [profile, setProfile] = useState<SellerProfile | null>(null);
  const [products, setProducts] = useState<ProductCard[]>([]);
  const [orders, setOrders] = useState<SellerOrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    Promise.all([
      sellersApi.me(),
      productsApi.mine().catch(() => []),
      ordersApi.sellerItems().catch(() => []),
    ])
      .then(([p, prods, ords]) => {
        setProfile(p);
        setProducts(prods);
        setOrders(ords);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[30vh] items-center justify-center">
        <Spinner className="size-6 text-primary" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="rounded-lg border border-border bg-card p-8 text-center">
        <AlertTriangle className="mx-auto size-8 text-warning" />
        <h2 className="mt-3 font-semibold">Finish your seller onboarding</h2>
        <p className="mt-1 text-sm text-muted-foreground">Complete your seller profile to start listing.</p>
        <Button asChild className="mt-4">
          <Link href="/seller/apply">Complete onboarding</Link>
        </Button>
      </div>
    );
  }

  const activeCount = products.filter((p) => p.status === 'ACTIVE').length;
  const pendingCount = products.filter((p) => p.status === 'PENDING_REVIEW').length;
  const toShip = orders.filter((o) => o.fulfilment === 'PENDING').length;

  return (
    <div className="space-y-8">
      {/* Profile header */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold">{profile.businessName}</h1>
            <Badge variant={profile.status === 'ACTIVE' ? 'success' : 'destructive'}>{profile.status}</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Seller since {formatDate(profile.memberSince)}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="flex items-center gap-1 text-xs text-muted-foreground"><TrendingUp className="size-3.5" /> Trust score</p>
            <TrustBadge score={profile.trustScore} />
          </div>
          <Button asChild>
            <Link href="/seller/products/new"><Plus /> New listing</Link>
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard icon={Package} label="Active listings" value={activeCount} href="/seller/products" />
        <StatCard icon={Clock} label="Pending review" value={pendingCount} href="/seller/products" />
        <StatCard icon={Receipt} label="Orders to ship" value={toShip} href="/seller/orders" />
      </div>

      {/* Verification */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="flex items-center gap-2 font-semibold"><ShieldCheck className="size-5 text-success" /> Verification &amp; trust</h2>
        <p className="mt-1 text-sm text-muted-foreground">Verified sellers rank higher and earn buyer trust.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-lg border border-border p-3">
            <Mail className={profile.verified.email ? 'size-5 text-success' : 'size-5 text-muted-foreground'} />
            <div className="flex-1">
              <p className="text-sm font-medium">Email</p>
              <p className="text-xs text-muted-foreground">{profile.verified.email ? 'Verified' : 'Not verified'}</p>
            </div>
            {profile.verified.email && <Badge variant="success">Done</Badge>}
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-border p-3">
            <Phone className={profile.verified.phone ? 'size-5 text-success' : 'size-5 text-muted-foreground'} />
            <div className="flex-1">
              <p className="text-sm font-medium">Phone</p>
              <p className="text-xs text-muted-foreground">{profile.verified.phone ? 'Verified' : 'Boost trust by verifying'}</p>
            </div>
            {profile.verified.phone ? (
              <Badge variant="success">Done</Badge>
            ) : (
              <Button asChild size="sm" variant="outline"><Link href="/seller/apply">Verify</Link></Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SellerDashboardPage() {
  return (
    <RequireAuth role="SELLER">
      <SellerShell>
        <Dashboard />
      </SellerShell>
    </RequireAuth>
  );
}
