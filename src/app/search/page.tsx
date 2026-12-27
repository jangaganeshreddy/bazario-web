'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Sparkles, Search as SearchIcon } from 'lucide-react';
import { searchApi } from '@/lib/endpoints';
import type { ProductCard } from '@/lib/types';
import { Container } from '@/components/layout/container';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { ProductGrid, ProductGridSkeleton } from '@/components/product/product-grid';
import { EmptyState } from '@/components/common/empty-state';

const EXAMPLES = [
  'gift for dad who likes fishing',
  'something to keep coffee warm',
  'a good book for a programmer',
  'durable shoes for running',
];

function SearchView() {
  const router = useRouter();
  const params = useSearchParams();
  const q = params.get('q') ?? '';
  const [input, setInput] = useState(q);
  const [results, setResults] = useState<ProductCard[] | null>(null);
  const [loading, setLoading] = useState(false);

  const runSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      setResults(null);
      return;
    }
    setLoading(true);
    try {
      const res = await searchApi.ai(query);
      setResults(res.items);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setInput(q);
    void runSearch(q);
  }, [q, runSearch]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const query = input.trim();
    router.push(query ? `/search?q=${encodeURIComponent(query)}` : '/search');
  }

  return (
    <div>
      {/* Search hero */}
      <section className="border-b border-border bg-gradient-to-br from-indigo-600 to-violet-700 text-white">
        <Container className="py-12">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-sm font-medium backdrop-blur">
              <Sparkles className="size-4" /> AI semantic search
            </span>
            <h1 className="mt-4 text-3xl font-bold">Search by meaning, not just keywords</h1>
            <p className="mt-2 text-indigo-100">Describe what you need in plain language — our AI understands intent.</p>
            <form onSubmit={submit} className="relative mt-6">
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="e.g. a thoughtful gift for a coffee lover"
                className="h-14 w-full rounded-full border-0 bg-white pl-12 pr-32 text-foreground shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              />
              <Button type="submit" className="absolute right-2 top-2 h-10 rounded-full bg-indigo-700 hover:bg-indigo-800">
                Search
              </Button>
            </form>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  onClick={() => router.push(`/search?q=${encodeURIComponent(ex)}`)}
                  className="rounded-full bg-white/10 px-3 py-1 text-xs text-indigo-50 backdrop-blur transition-colors hover:bg-white/20"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <Container className="py-8">
        {loading ? (
          <>
            <p className="mb-5 flex items-center gap-2 text-sm text-muted-foreground">
              <Spinner /> Searching for “{q}”…
            </p>
            <ProductGridSkeleton />
          </>
        ) : results === null ? (
          <EmptyState
            icon={<Sparkles className="size-6" />}
            title="Start a search"
            description="Type what you're looking for above, or pick one of the examples."
          />
        ) : results.length > 0 ? (
          <>
            <p className="mb-5 text-sm text-muted-foreground">
              {results.length} result{results.length === 1 ? '' : 's'} for “{q}”
            </p>
            <ProductGrid products={results} />
          </>
        ) : (
          <EmptyState
            icon={<SearchIcon className="size-6" />}
            title={`No matches for “${q}”`}
            description="Try describing it differently or broadening your request."
          />
        )}
      </Container>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense>
      <SearchView />
    </Suspense>
  );
}
