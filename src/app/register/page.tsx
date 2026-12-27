import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Container } from '@/components/layout/container';
import { AuthForm } from '@/components/auth/auth-form';

export const metadata: Metadata = { title: 'Create account' };

export default function RegisterPage() {
  return (
    <Container className="flex min-h-[70vh] items-center py-12">
      <Suspense>
        <AuthForm mode="register" />
      </Suspense>
    </Container>
  );
}
