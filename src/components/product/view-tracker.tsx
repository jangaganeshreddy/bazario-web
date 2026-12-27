'use client';

import { useEffect } from 'react';
import { searchApi } from '@/lib/endpoints';
import { tokenStore } from '@/lib/api';

/** Records a VIEW event (best-effort, only when signed in) to power recommendations. */
export function ViewTracker({ productId }: { productId: string }) {
  useEffect(() => {
    if (!tokenStore.access) return;
    void searchApi.track('VIEW', { productId });
  }, [productId]);
  return null;
}
