'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import type { Role } from '@/lib/types';
import { Spinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/common/empty-state';
import { Button } from '@/components/ui/button';
import { Container } from '@/components/layout/container';

/** Client-side guard for authenticated / role-gated pages. */
export function RequireAuth({
  children,
  role,
}: {
  children: React.ReactNode;
  role?: Role | Role[];
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [loading, user, router, pathname]);

  if (loading) {
    return (
      <Container className="flex min-h-[50vh] items-center justify-center">
        <Spinner className="size-6 text-primary" />
      </Container>
    );
  }

  if (!user) return null;

  const allowed = role ? (Array.isArray(role) ? role : [role]) : null;
  if (allowed && !allowed.includes(user.role)) {
    return (
      <Container className="py-16">
        <EmptyState
          icon={<Lock className="size-6" />}
          title="Access restricted"
          description={`This area is for ${allowed.join(' / ')} accounts. You're signed in as ${user.role}.`}
          action={
            <Button onClick={() => router.push('/')}>Back to home</Button>
          }
        />
      </Container>
    );
  }

  return <>{children}</>;
}
