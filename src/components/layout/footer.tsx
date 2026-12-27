import Link from 'next/link';
import { Store, ShieldCheck, Sparkles, CreditCard, Truck } from 'lucide-react';
import { Container } from '@/components/layout/container';

const COLUMNS = [
  {
    title: 'Marketplace',
    links: [
      { label: 'All products', href: '/products' },
      { label: 'AI search', href: '/search' },
      { label: 'Your cart', href: '/cart' },
      { label: 'Your orders', href: '/orders' },
    ],
  },
  {
    title: 'Sell',
    links: [
      { label: 'Become a seller', href: '/seller/apply' },
      { label: 'Seller dashboard', href: '/seller' },
      { label: 'List a product', href: '/seller/products/new' },
    ],
  },
  {
    title: 'Trust & Safety',
    links: [
      { label: 'Buyer protection', href: '/' },
      { label: 'Seller verification', href: '/' },
      { label: 'Report a listing', href: '/products' },
    ],
  },
];

const TRUST = [
  { icon: ShieldCheck, label: 'Verified sellers & trust scores' },
  { icon: Sparkles, label: 'AI-powered semantic search' },
  { icon: CreditCard, label: 'Secure checkout' },
  { icon: Truck, label: 'Order tracking' },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-card">
      {/* Trust strip */}
      <div className="border-b border-border">
        <Container className="grid grid-cols-2 gap-4 py-6 lg:grid-cols-4">
          {TRUST.map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Icon className="size-5" />
              </span>
              <span className="text-sm font-medium text-muted-foreground">{label}</span>
            </div>
          ))}
        </Container>
      </div>

      <Container className="grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Store className="size-5" />
            </span>
            <span className="text-lg font-bold">Bazario</span>
          </Link>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            A trust-first marketplace where first-party and verified third-party sellers meet, powered by AI
            discovery and fraud protection.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h4 className="text-sm font-semibold">{col.title}</h4>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-sm text-muted-foreground hover:text-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>

      <div className="border-t border-border">
        <Container className="flex flex-col items-center justify-between gap-2 py-6 text-sm text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Bazario. Built as a portfolio demo.</p>
          <p className="flex items-center gap-1.5">
            <ShieldCheck className="size-4 text-success" /> Every seller is trust-scored.
          </p>
        </Container>
      </div>
    </footer>
  );
}
