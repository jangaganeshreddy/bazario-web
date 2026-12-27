'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Save, Wand2 } from 'lucide-react';
import { toast } from 'sonner';
import { productsApi, categoriesApi, assistantApi, type CreateProductInput } from '@/lib/endpoints';
import type { Category, Condition } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';

export interface ProductFormInitial {
  title?: string;
  description?: string;
  priceCents?: number;
  condition?: Condition;
  stock?: number;
  categoryId?: string | null;
  imageUrls?: string[];
}

export function ProductForm({
  mode,
  productId,
  initial,
}: {
  mode: 'create' | 'edit';
  productId?: string;
  initial?: ProductFormInitial;
}) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [price, setPrice] = useState(initial?.priceCents ? String(initial.priceCents / 100) : '');
  const [condition, setCondition] = useState<Condition>(initial?.condition ?? 'NEW');
  const [stock, setStock] = useState(initial?.stock !== undefined ? String(initial.stock) : '1');
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? '');
  const [imageText, setImageText] = useState((initial?.imageUrls ?? []).join('\n'));
  const [hint, setHint] = useState('');
  const [drafting, setDrafting] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    categoriesApi.list().then(setCategories).catch(() => setCategories([]));
  }, []);

  async function draftWithAI() {
    if (hint.trim().length < 3) {
      toast.error('Add a short hint first (e.g. "vintage leather camera bag").');
      return;
    }
    setDrafting(true);
    try {
      const draft = await assistantApi.listingDraft(hint.trim());
      if (draft.title) setTitle(draft.title);
      if (draft.description) setDescription(draft.description);
      if (draft.suggestedPriceCents) setPrice(String(draft.suggestedPriceCents / 100));
      toast.success('Draft generated — review and edit as needed.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'AI drafting is unavailable right now.');
    } finally {
      setDrafting(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const priceCents = Math.round(Number(price) * 100);
    if (!Number.isFinite(priceCents) || priceCents < 0) {
      toast.error('Enter a valid price.');
      return;
    }
    const imageUrls = imageText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const dto: CreateProductInput = {
      title: title.trim(),
      description: description.trim() || undefined,
      priceCents,
      condition,
      stock: Math.max(0, Math.trunc(Number(stock) || 0)),
      categoryId: categoryId || undefined,
      imageUrls: imageUrls.length ? imageUrls : undefined,
    };

    setSaving(true);
    try {
      if (mode === 'create') {
        const res = await productsApi.create(dto);
        toast.success(
          res.status === 'PENDING_REVIEW'
            ? 'Listing submitted — held for trust & safety review.'
            : 'Listing published!',
        );
      } else if (productId) {
        await productsApi.update(productId, dto);
        toast.success('Listing updated.');
      }
      router.push('/seller/products');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save listing.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-5">
        {/* AI helper */}
        <div className="rounded-lg border border-indigo-200 bg-accent/60 p-4">
          <Label className="flex items-center gap-1.5 text-accent-foreground">
            <Sparkles className="size-4" /> Draft with AI
          </Label>
          <p className="mb-2 mt-1 text-xs text-muted-foreground">
            Describe the item in a few words and let AI write the title &amp; description.
          </p>
          <div className="flex gap-2">
            <Input
              value={hint}
              onChange={(e) => setHint(e.target.value)}
              placeholder="e.g. noise-cancelling over-ear headphones, like new"
            />
            <Button type="button" variant="secondary" onClick={draftWithAI} disabled={drafting}>
              {drafting ? <Spinner /> : <Wand2 />} Draft
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input id="title" required minLength={3} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Product title" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" rows={6} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe condition, features, what's included…" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="images">Image URLs</Label>
          <Textarea id="images" rows={3} value={imageText} onChange={(e) => setImageText(e.target.value)} placeholder={'One URL per line\nhttps://picsum.photos/seed/myitem/600/600'} />
          <p className="text-xs text-muted-foreground">Paste image links, one per line (up to 6).</p>
        </div>
      </div>

      {/* Sidebar */}
      <div className="space-y-5">
        <div className="rounded-lg border border-border bg-card p-5 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="price">Price (₹)</Label>
            <Input id="price" type="number" min={0} step="0.01" required value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="stock">Stock</Label>
            <Input id="stock" type="number" min={0} required value={stock} onChange={(e) => setStock(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Condition</Label>
            <Select value={condition} onChange={(e) => setCondition(e.target.value as Condition)}>
              <option value="NEW">New</option>
              <option value="USED">Used</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={categoryId ?? ''} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">Uncategorised</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={saving}>
          {saving ? <Spinner /> : <Save />} {mode === 'create' ? 'Publish listing' : 'Save changes'}
        </Button>
        <Button type="button" variant="ghost" className="w-full" onClick={() => router.push('/seller/products')}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
