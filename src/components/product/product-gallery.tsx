'use client';

import { useState } from 'react';
import { ProductImage } from '@/components/common/product-image';
import { cn } from '@/lib/utils';

export function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);
  const list = images.length > 0 ? images : [''];

  return (
    <div>
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <ProductImage src={list[active]} alt={title} />
      </div>
      {list.length > 1 && (
        <div className="mt-3 flex gap-3">
          {list.map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={cn(
                'size-16 overflow-hidden rounded-lg border-2 bg-card transition-colors',
                i === active ? 'border-primary' : 'border-border hover:border-muted-foreground',
              )}
            >
              <ProductImage src={img} alt={`${title} ${i + 1}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
