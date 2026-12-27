import { Search } from 'lucide-react';
import { productsApi, categoriesApi } from '@/lib/endpoints';
import type { Category, ProductFilters, ProductListResponse } from '@/lib/types';
import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { ProductGrid } from '@/components/product/product-grid';
import { ProductFilters as Filters } from '@/components/product/product-filters';
import { SortSelect } from '@/components/product/sort-select';
import { Pagination } from '@/components/product/pagination';
import { EmptyState } from '@/components/common/empty-state';

export const revalidate = 20;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function toInt(v: string | undefined): number | undefined {
  if (v === undefined || v === '') return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : undefined;
}

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const get = (k: string) => {
    const v = sp[k];
    return Array.isArray(v) ? v[0] : v;
  };

  const filters: ProductFilters = {
    q: get('q') || undefined,
    categoryId: get('categoryId') || undefined,
    condition: (get('condition') as ProductFilters['condition']) || undefined,
    minPrice: toInt(get('minPrice')),
    maxPrice: toInt(get('maxPrice')),
    minTrust: toInt(get('minTrust')),
    sort: (get('sort') as ProductFilters['sort']) || undefined,
    page: toInt(get('page')) ?? 1,
    pageSize: 20,
  };

  const [list, categories] = await Promise.all([
    productsApi
      .list(filters, { next: { revalidate: 20 } })
      .catch(() => ({ items: [], page: 1, pageSize: 20, total: 0 }) as ProductListResponse),
    categoriesApi.list({ next: { revalidate: 300 } }).catch(() => [] as Category[]),
  ]);

  const activeCategory = categories.find((c) => c.id === filters.categoryId);
  const title = activeCategory ? activeCategory.name : filters.q ? `Results for “${filters.q}”` : 'All products';

  return (
    <div>
      <PageHeader title={title} description={`${list.total} ${list.total === 1 ? 'product' : 'products'} available`} />
      <Container className="py-8">
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <Filters categories={categories} />

          <div>
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {list.items.length} of {list.total}
              </p>
              <SortSelect />
            </div>

            {list.items.length > 0 ? (
              <>
                <ProductGrid products={list.items} />
                <Pagination page={list.page} pageSize={list.pageSize} total={list.total} />
              </>
            ) : (
              <EmptyState
                icon={<Search className="size-6" />}
                title="No products match your filters"
                description="Try widening your price range, lowering the trust filter, or clearing filters."
              />
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}
