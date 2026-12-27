'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Pagination({
  page,
  pageSize,
  total,
  basePath = '/products',
}: {
  page: number;
  pageSize: number;
  total: number;
  basePath?: string;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (totalPages <= 1) return null;

  function go(p: number) {
    const next = new URLSearchParams(params.toString());
    if (p <= 1) next.delete('page');
    else next.set('page', String(p));
    router.push(`${basePath}?${next.toString()}`);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  );

  return (
    <nav className="mt-10 flex items-center justify-center gap-1.5">
      <Button variant="outline" size="icon" disabled={page <= 1} onClick={() => go(page - 1)} aria-label="Previous">
        <ChevronLeft />
      </Button>
      {pages.map((p, idx) => {
        const prev = pages[idx - 1];
        const gap = prev && p - prev > 1;
        return (
          <span key={p} className="flex items-center gap-1.5">
            {gap && <span className="px-1 text-muted-foreground">…</span>}
            <Button
              variant={p === page ? 'default' : 'outline'}
              size="icon"
              onClick={() => go(p)}
              className="min-w-10"
            >
              {p}
            </Button>
          </span>
        );
      })}
      <Button variant="outline" size="icon" disabled={page >= totalPages} onClick={() => go(page + 1)} aria-label="Next">
        <ChevronRight />
      </Button>
    </nav>
  );
}
