'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Flag } from 'lucide-react';
import { toast } from 'sonner';
import { reportsApi } from '@/lib/endpoints';
import { useAuth } from '@/lib/auth';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

export function ReportButton({ productId }: { productId: string }) {
  const { user } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (reason.trim().length < 5) {
      toast.error('Please describe the issue (at least 5 characters).');
      return;
    }
    setLoading(true);
    try {
      await reportsApi.create(reason.trim(), { productId });
      toast.success('Report submitted. Our trust & safety team will review it.');
      setOpen(false);
      setReason('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not submit report');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={() => {
          if (!user) {
            router.push('/login');
            return;
          }
          setOpen(true);
        }}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-destructive"
      >
        <Flag className="size-4" /> Report this listing
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Report listing"
        description="Tell us what's wrong — counterfeit, misleading, unsafe, or a scam."
      >
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reason">Reason</Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Describe the problem…"
              rows={4}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={loading}>
              {loading && <Spinner />} Submit report
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
