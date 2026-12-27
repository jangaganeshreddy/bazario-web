'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShoppingCart,
  Search,
  Menu,
  X,
  User,
  Package,
  Store,
  ShieldCheck,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart-context';
import { Button } from '@/components/ui/button';
import { Container } from '@/components/layout/container';
import { cn } from '@/lib/utils';

export function Header() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : '/products');
    setMobileOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <Container className="flex h-16 items-center gap-4">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Store className="size-5" />
          </span>
          <span className="text-lg font-bold tracking-tight">Bazario</span>
        </Link>

        {/* Search (desktop) */}
        <form onSubmit={submitSearch} className="relative hidden flex-1 md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products with AI — e.g. 'gift for dad who likes fishing'"
            className="h-10 w-full rounded-full border border-input bg-background pl-10 pr-4 text-sm shadow-sm focus-visible:outline-none focus-visible:border-ring"
          />
        </form>

        {/* Right actions */}
        <div className="flex items-center gap-1.5">
          <Link href="/cart" className="relative">
            <Button variant="ghost" size="icon" aria-label="Cart">
              <ShoppingCart />
            </Button>
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
                {count}
              </span>
            )}
          </Link>

          {user ? (
            <div className="relative" ref={menuRef}>
              <Button variant="ghost" size="icon" onClick={() => setMenuOpen((v) => !v)} aria-label="Account">
                <User />
              </Button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-lg border border-border bg-card shadow-lg">
                  <div className="border-b border-border px-4 py-3">
                    <p className="truncate text-sm font-medium">{user.email}</p>
                    <p className="text-xs text-muted-foreground">{user.role}</p>
                  </div>
                  <nav className="p-1.5" onClick={() => setMenuOpen(false)}>
                    <MenuLink href="/orders" icon={<Package className="size-4" />}>My orders</MenuLink>
                    {user.role === 'SELLER' && (
                      <MenuLink href="/seller" icon={<Store className="size-4" />}>Seller dashboard</MenuLink>
                    )}
                    {user.role === 'BUYER' && (
                      <MenuLink href="/seller/apply" icon={<Store className="size-4" />}>Become a seller</MenuLink>
                    )}
                    {user.role === 'ADMIN' && (
                      <MenuLink href="/admin" icon={<ShieldCheck className="size-4" />}>Admin console</MenuLink>
                    )}
                    <button
                      onClick={() => {
                        logout();
                        router.push('/');
                      }}
                      className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-destructive hover:bg-accent"
                    >
                      <LogOut className="size-4" /> Sign out
                    </button>
                  </nav>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button variant="ghost" onClick={() => router.push('/login')}>
                Sign in
              </Button>
              <Button onClick={() => router.push('/register')}>Sign up</Button>
            </div>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Menu"
          >
            {mobileOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </Container>

      {/* Secondary nav (desktop) */}
      <div className="hidden border-t border-border bg-card md:block">
        <Container className="flex h-11 items-center gap-6 text-sm">
          <NavLink href="/products">All products</NavLink>
          <NavLink href="/search">
            <Sparkles className="size-3.5 text-primary" /> AI search
          </NavLink>
          <NavLink href="/seller">Sell on Bazario</NavLink>
          <span className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5 text-success" /> Trust &amp; safety protected
          </span>
        </Container>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-border bg-card md:hidden">
          <Container className="space-y-3 py-4">
            <form onSubmit={submitSearch} className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search with AI…"
                className="h-10 w-full rounded-full border border-input bg-background pl-10 pr-4 text-sm focus-visible:outline-none focus-visible:border-ring"
              />
            </form>
            <nav className="grid gap-1" onClick={() => setMobileOpen(false)}>
              <MenuLink href="/products" icon={<Package className="size-4" />}>All products</MenuLink>
              <MenuLink href="/search" icon={<Sparkles className="size-4" />}>AI search</MenuLink>
              <MenuLink href="/seller" icon={<Store className="size-4" />}>Sell on Bazario</MenuLink>
              {!user && (
                <>
                  <MenuLink href="/login" icon={<User className="size-4" />}>Sign in</MenuLink>
                  <MenuLink href="/register" icon={<User className="size-4" />}>Sign up</MenuLink>
                </>
              )}
            </nav>
          </Container>
        </div>
      )}
    </header>
  );
}

function NavLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn('flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground', className)}
    >
      {children}
    </Link>
  );
}

function MenuLink({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link href={href} className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent">
      {icon}
      {children}
    </Link>
  );
}
