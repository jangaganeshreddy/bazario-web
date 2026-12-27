'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { Sparkles, X, Send } from 'lucide-react';
import { assistantApi } from '@/lib/endpoints';
import { formatPrice } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import type { ProductCard } from '@/lib/types';
import { cn } from '@/lib/utils';

interface Msg {
  role: 'user' | 'assistant';
  text: string;
  products?: ProductCard[];
}

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: 'assistant',
      text: "Hi! I'm your Bazario shopping assistant. Tell me what you're looking for — like \"a durable water bottle for hiking\" — and I'll find it.",
    },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text }]);
    setLoading(true);
    try {
      const res = await assistantApi.chat(text);
      setMessages((m) => [...m, { role: 'assistant', text: res.reply, products: res.products }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: 'assistant', text: 'Sorry, I had trouble answering just now. Please try again.' },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }), 50);
    }
  }

  return (
    <>
      {/* Launcher */}
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'fixed bottom-5 right-5 z-50 flex h-14 items-center gap-2 rounded-full bg-primary px-5 text-primary-foreground shadow-lg transition-transform hover:scale-105',
          open && 'hidden',
        )}
        aria-label="Open shopping assistant"
      >
        <Sparkles className="size-5" />
        <span className="text-sm font-semibold">Ask AI</span>
      </button>

      {/* Panel */}
      {open && (
        <div className="fixed bottom-5 right-5 z-50 flex h-[32rem] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
          <div className="flex items-center justify-between bg-primary px-4 py-3 text-primary-foreground">
            <div className="flex items-center gap-2">
              <Sparkles className="size-5" />
              <span className="font-semibold">Shopping Assistant</span>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close">
              <X className="size-5" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((m, i) => (
              <div key={i} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
                <div
                  className={cn(
                    'max-w-[85%] rounded-2xl px-3.5 py-2 text-sm',
                    m.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-foreground',
                  )}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>
                  {m.products && m.products.length > 0 && (
                    <div className="mt-2 space-y-1.5">
                      {m.products.slice(0, 4).map((p) => (
                        <Link
                          key={p.id}
                          href={`/products/${p.id}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-2 rounded-lg bg-card p-2 ring-1 ring-border hover:ring-primary"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.image ?? ''}
                            alt=""
                            className="size-10 shrink-0 rounded-md bg-muted object-cover"
                          />
                          <span className="flex-1 truncate text-xs font-medium text-foreground">{p.title}</span>
                          <span className="text-xs font-semibold text-foreground">
                            {formatPrice(p.priceCents, p.currency)}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl bg-muted px-3.5 py-2 text-sm text-muted-foreground">
                  <Spinner /> Finding products…
                </div>
              </div>
            )}
          </div>

          <form onSubmit={send} className="flex items-center gap-2 border-t border-border p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe what you need…"
              className="h-10 flex-1 rounded-full border border-input bg-background px-4 text-sm focus-visible:outline-none focus-visible:border-ring"
            />
            <Button type="submit" size="icon" className="rounded-full" disabled={loading}>
              <Send />
            </Button>
          </form>
        </div>
      )}
    </>
  );
}
