import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Store, Mail, Phone, ShieldCheck, Calendar, BadgeCheck } from 'lucide-react';
import { sellersApi } from '@/lib/endpoints';
import type { SellerProfile } from '@/lib/types';
import { formatDate, trustTone } from '@/lib/format';
import { Container } from '@/components/layout/container';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TrustBadge } from '@/components/product/trust-badge';

export const revalidate = 60;

type Params = Promise<{ id: string }>;

async function fetchSeller(id: string): Promise<SellerProfile | null> {
  try {
    return await sellersApi.publicProfile(id, { next: { revalidate: 60 } });
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Params }) {
  const { id } = await params;
  const seller = await fetchSeller(id);
  return { title: seller ? seller.businessName : 'Seller' };
}

const TRUST_COPY = {
  high: 'This seller has an excellent track record and strong verification.',
  medium: 'This seller is building their reputation on Bazario.',
  low: 'A newer seller — buy with standard care and use buyer protection.',
} as const;

export default async function SellerProfilePage({ params }: { params: Params }) {
  const { id } = await params;
  const seller = await fetchSeller(id);
  if (!seller) notFound();

  return (
    <Container className="py-10">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-xl border border-border bg-card p-8">
          <div className="flex items-start gap-5">
            <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <Store className="size-8" />
            </span>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold">{seller.businessName}</h1>
                <Badge variant={seller.status === 'ACTIVE' ? 'success' : 'destructive'}>{seller.status}</Badge>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <Calendar className="size-4" /> Seller since {formatDate(seller.memberSince)}
              </p>
              <div className="mt-3">
                <TrustBadge score={seller.trustScore} />
              </div>
            </div>
          </div>

          <p className="mt-6 rounded-lg bg-accent/50 p-4 text-sm text-accent-foreground">
            <ShieldCheck className="mr-1.5 inline size-4" />
            {TRUST_COPY[trustTone(seller.trustScore)]}
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <VerificationRow ok={seller.verified.email} icon={<Mail className="size-5" />} label="Email verified" />
            <VerificationRow ok={seller.verified.phone} icon={<Phone className="size-5" />} label="Phone verified" />
          </div>

          <div className="mt-8 flex justify-center">
            <Button asChild>
              <Link href="/products">Browse the marketplace</Link>
            </Button>
          </div>
        </div>
      </div>
    </Container>
  );
}

function VerificationRow({ ok, icon, label }: { ok: boolean; icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border p-3">
      <span className={ok ? 'text-success' : 'text-muted-foreground'}>{icon}</span>
      <span className="flex-1 text-sm font-medium">{label}</span>
      {ok ? <BadgeCheck className="size-5 text-success" /> : <span className="text-xs text-muted-foreground">—</span>}
    </div>
  );
}
