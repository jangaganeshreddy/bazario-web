'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Store, Mail, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

const DEMO = [
  { label: 'Seller demo', email: 'gadgethub@bazario.test', password: 'password123' },
  { label: 'Admin demo', email: 'admin@bazario.test', password: 'password123' },
];

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const { login, register } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next') || '/';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const isLogin = mode === 'login';

  async function run(e: string, p: string) {
    setLoading(true);
    try {
      const user = isLogin ? await login(e, p) : await register(e, p);
      toast.success(isLogin ? 'Welcome back!' : 'Account created!');
      router.push(user.role === 'ADMIN' ? '/admin' : next);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="mb-8 text-center">
        <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Store className="size-6" />
        </span>
        <h1 className="text-2xl font-bold">{isLogin ? 'Sign in to Bazario' : 'Create your account'}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {isLogin ? 'Welcome back — pick up where you left off.' : 'Join the trust-first marketplace.'}
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(email, password);
          }}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="pl-10"
                autoComplete="email"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                required
                minLength={isLogin ? undefined : 8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isLogin ? 'Your password' : 'At least 8 characters'}
                className="pl-10"
                autoComplete={isLogin ? 'current-password' : 'new-password'}
              />
            </div>
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading && <Spinner />} {isLogin ? 'Sign in' : 'Create account'}
          </Button>
        </form>

        {isLogin && (
          <div className="mt-5">
            <div className="relative mb-4 text-center">
              <span className="relative z-10 bg-card px-3 text-xs text-muted-foreground">or try a demo account</span>
              <span className="absolute left-0 top-1/2 h-px w-full bg-border" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {DEMO.map((d) => (
                <Button
                  key={d.email}
                  variant="outline"
                  size="sm"
                  disabled={loading}
                  onClick={() => run(d.email, d.password)}
                >
                  {d.label}
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {isLogin ? "Don't have an account? " : 'Already have an account? '}
        <Link href={isLogin ? '/register' : '/login'} className="font-medium text-primary hover:underline">
          {isLogin ? 'Sign up' : 'Sign in'}
        </Link>
      </p>
    </div>
  );
}
