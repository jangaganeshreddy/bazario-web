import { ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Robust product image for arbitrary seller-supplied URLs.
 * Uses a native <img> (no domain allowlist) over a muted backdrop, so broken
 * or missing images degrade gracefully to a neutral placeholder.
 */
export function ProductImage({
  src,
  alt,
  className,
  sizes = 'square',
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
  sizes?: 'square' | 'wide';
}) {
  return (
    <div
      className={cn(
        'relative overflow-hidden bg-muted',
        sizes === 'square' ? 'aspect-square' : 'aspect-[4/3]',
        className,
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
          <ImageIcon className="size-8" />
        </div>
      )}
    </div>
  );
}
