'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Select } from '@/components/ui/select';

export function SortSelect() {
  const router = useRouter();
  const params = useSearchParams();
  const value = params.get('sort') ?? 'newest';

  function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = new URLSearchParams(params.toString());
    if (e.target.value === 'newest') next.delete('sort');
    else next.set('sort', e.target.value);
    router.push(`/products?${next.toString()}`);
  }

  return (
    <Select value={value} onChange={onChange} className="h-9 w-44">
      <option value="newest">Newest</option>
      <option value="price_asc">Price: low to high</option>
      <option value="price_desc">Price: high to low</option>
    </Select>
  );
}
