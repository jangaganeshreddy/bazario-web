import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Container } from '@/components/layout/container';
import { AuthForm } from '@/components/auth/auth-form';

export const metadata: Metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <Container className="flex min-h-[70vh] items-center py-12">
      <Suspense>
        <AuthForm mode="login" />
      </Suspense>
    </Container>
  );
}
