'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SlidersHorizontal, X } from 'lucide-react';
import type { Category } from '@/lib/types';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';

export function ProductFilters({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);

  const current = {
    categoryId: params.get('categoryId') ?? '',
    condition: params.get('condition') ?? '',
    minTrust: params.get('minTrust') ?? '',
    minPrice: params.get('minPrice') ?? '',
    maxPrice: params.get('maxPrice') ?? '',
  };

  function setParam(updates: Record<string, string>) {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    next.delete('page'); // reset pagination on filter change
    router.push(`/products?${next.toString()}`);
  }

  const hasFilters = Object.values(current).some(Boolean);

  const body = (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>Category</Label>
        <Select value={current.categoryId} onChange={(e) => setParam({ categoryId: e.target.value })}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Condition</Label>
        <Select value={current.condition} onChange={(e) => setParam({ condition: e.target.value })}>
          <option value="">Any condition</option>
          <option value="NEW">New</option>
          <option value="USED">Used</option>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Minimum seller trust</Label>
        <Select value={current.minTrust} onChange={(e) => setParam({ minTrust: e.target.value })}>
          <option value="">Any trust level</option>
          <option value="70">Trusted (70+)</option>
          <option value="45">Fair (45+)</option>
        </Select>
      </div>

      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const min = (form.elements.namedItem('minPrice') as HTMLInputElement).value;
          const max = (form.elements.namedItem('maxPrice') as HTMLInputElement).value;
          setParam({
            minPrice: min ? String(Math.round(Number(min) * 100)) : '',
            maxPrice: max ? String(Math.round(Number(max) * 100)) : '',
          });
        }}
      >
        <Label>Price range (₹)</Label>
        <div className="flex items-center gap-2">
          <Input
            name="minPrice"
            type="number"
            min={0}
            placeholder="Min"
            defaultValue={current.minPrice ? Number(current.minPrice) / 100 : ''}
          />
          <span className="text-muted-foreground">–</span>
          <Input
            name="maxPrice"
            type="number"
            min={0}
            placeholder="Max"
            defaultValue={current.maxPrice ? Number(current.maxPrice) / 100 : ''}
          />
        </div>
        <Button type="submit" variant="outline" size="sm" className="w-full">
          Apply price
        </Button>
      </form>

      {hasFilters && (
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-destructive"
          onClick={() => router.push('/products')}
        >
          <X className="size-4" /> Clear all filters
        </Button>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <div className="mb-4 lg:hidden">
        <Button variant="outline" size="sm" onClick={() => setOpen((v) => !v)}>
          <SlidersHorizontal className="size-4" /> Filters
          {hasFilters && <span className="ml-1 rounded-full bg-primary px-1.5 text-xs text-primary-foreground">•</span>}
        </Button>
        {open && <div className="mt-4 rounded-lg border border-border bg-card p-5">{body}</div>}
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden lg:block">
        <div className="sticky top-32 rounded-lg border border-border bg-card p-5">
          <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold">
            <SlidersHorizontal className="size-4" /> Filters
          </h2>
          {body}
        </div>
      </aside>
    </>
  );
}
