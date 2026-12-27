'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Store, Phone, CheckCircle2, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { sellersApi } from '@/lib/endpoints';
import { useAuth } from '@/lib/auth';
import { RequireAuth } from '@/components/auth/require-auth';
import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

type Step = 'apply' | 'verify' | 'done' | 'loading';

function Onboarding() {
  const { user, reauth } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState<Step>('loading');
  const [businessName, setBusinessName] = useState('');
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (user.role === 'BUYER') {
      setStep('apply');
      return;
    }
    // Already a seller — check phone verification state.
    sellersApi
      .me()
      .then((p) => setStep(p.verified.phone ? 'done' : 'verify'))
      .catch(() => setStep('verify'));
  }, [user]);

  async function apply(e: React.FormEvent) {
    e.preventDefault();
    if (businessName.trim().length < 2) {
      toast.error('Enter your business name.');
      return;
    }
    setBusy(true);
    try {
      await sellersApi.apply(businessName.trim());
      await reauth(); // activate the SELLER role in a fresh token
      toast.success('Seller account created! One more step: verify your phone.');
      setStep('verify');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not create seller account.');
    } finally {
      setBusy(false);
    }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await sellersApi.verifyPhone(otp.trim());
      toast.success('Phone verified — your trust score just went up!');
      setStep('done');
      setTimeout(() => router.push('/seller'), 800);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Verification failed. Check the code.');
    } finally {
      setBusy(false);
    }
  }

  if (step === 'loading') {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner className="size-6 text-primary" />
      </div>
    );
  }

  return (
    <Container className="py-12">
      <div className="mx-auto max-w-md">
        {/* Steps indicator */}
        <div className="mb-8 flex items-center justify-center gap-2 text-xs font-medium">
          <StepDot active={step === 'apply'} done={step !== 'apply'} label="Business" />
          <span className="h-px w-8 bg-border" />
          <StepDot active={step === 'verify'} done={step === 'done'} label="Verify" />
          <span className="h-px w-8 bg-border" />
          <StepDot active={step === 'done'} done={step === 'done'} label="Done" />
        </div>

        {step === 'apply' && (
          <div className="rounded-xl border border-border bg-card p-6">
            <span className="mb-4 flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Store className="size-6" />
            </span>
            <h1 className="text-xl font-bold">Become a seller</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Start listing products on Bazario. Verified sellers earn higher trust scores and visibility.
            </p>
            <form onSubmit={apply} className="mt-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="biz">Business / store name</Label>
                <Input id="biz" value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="e.g. Nova Electronics" required minLength={2} />
              </div>
              <Button type="submit" size="lg" className="w-full" disabled={busy}>
                {busy ? <Spinner /> : <Store />} Create seller account
              </Button>
            </form>
          </div>
        )}

        {step === 'verify' && (
          <div className="rounded-xl border border-border bg-card p-6">
            <span className="mb-4 flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Phone className="size-6" />
            </span>
            <h1 className="text-xl font-bold">Verify your phone</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Enter the 6-digit code to boost your trust score.
            </p>
            <div className="mt-3 rounded-lg bg-accent/60 px-3 py-2 text-xs text-accent-foreground">
              Demo mode — use code <span className="font-mono font-semibold">123456</span>
            </div>
            <form onSubmit={verify} className="mt-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otp">Verification code</Label>
                <Input
                  id="otp"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  inputMode="numeric"
                  className="text-center text-lg tracking-[0.3em]"
                  required
                />
              </div>
              <Button type="submit" size="lg" className="w-full" disabled={busy || otp.length !== 6}>
                {busy ? <Spinner /> : <ShieldCheck />} Verify phone
              </Button>
              <button type="button" onClick={() => router.push('/seller')} className="w-full text-center text-sm text-muted-foreground hover:text-foreground">
                Skip for now
              </button>
            </form>
          </div>
        )}

        {step === 'done' && (
          <div className="rounded-xl border border-border bg-card p-8 text-center">
            <CheckCircle2 className="mx-auto size-12 text-success" />
            <h1 className="mt-4 text-xl font-bold">You&apos;re all set!</h1>
            <p className="mt-1 text-sm text-muted-foreground">Your seller account is ready. Start listing products.</p>
            <Button asChild className="mt-5">
              <Link href="/seller">Go to dashboard</Link>
            </Button>
          </div>
        )}
      </div>
    </Container>
  );
}

function StepDot({ active, done, label }: { active: boolean; done: boolean; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span
        className={`flex size-6 items-center justify-center rounded-full text-[11px] ${
          active ? 'bg-primary text-primary-foreground' : done ? 'bg-success text-white' : 'bg-muted text-muted-foreground'
        }`}
      >
        {done && !active ? '✓' : '•'}
      </span>
      <span className={active ? 'text-foreground' : 'text-muted-foreground'}>{label}</span>
    </span>
  );
}

export default function SellerApplyPage() {
  return (
    <RequireAuth>
      <PageHeader title="Seller onboarding" />
      <Onboarding />
    </RequireAuth>
  );
}
