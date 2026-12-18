import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchAllProducts, fetchCategories, isAbortError } from '../api/client';
import type { CatalogCategory, CatalogProduct } from '../api/types';
import { matchesSearch, parseMaxPrice } from './utils';

export type Remote<T> = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: T };

export interface CatalogFilters {
  /** Category slug, null = all products */
  category: string | null;
  /** Raw text of the max-price input */
  maxPrice: string;
  search: string;
}

const EMPTY_FILTERS: CatalogFilters = { category: null, maxPrice: '', search: '' };

/**
 * Catalog state. Called once in App so filters and loaded data survive
 * navigating to a product's details and back.
 *
 * Category and max price are filtered by the backend; search runs on the client
 * over every page of the filtered results (the backend has no search parameter).
 */
export function useCatalog() {
  const [filters, setFilters] = useState<CatalogFilters>(EMPTY_FILTERS);
  const [categories, setCategories] = useState<Remote<CatalogCategory[]>>({ status: 'loading' });
  const [products, setProducts] = useState<Remote<CatalogProduct[]>>({ status: 'loading' });
  const [categoriesKey, setCategoriesKey] = useState(0);
  const [productsKey, setProductsKey] = useState(0);

  // applied from the price bottom sheet, so no debounce is needed
  const maxPriceIls = parseMaxPrice(filters.maxPrice);

  useEffect(() => {
    const ctrl = new AbortController();
    setCategories({ status: 'loading' });
    fetchCategories(ctrl.signal)
      .then((data) => setCategories({ status: 'ready', data }))
      .catch((e) => {
        if (!isAbortError(e)) setCategories({ status: 'error', message: (e as Error).message });
      });
    return () => ctrl.abort();
  }, [categoriesKey]);

  useEffect(() => {
    const ctrl = new AbortController();
    setProducts({ status: 'loading' });
    fetchAllProducts({ category: filters.category, maxPriceIls }, ctrl.signal)
      .then((r) => setProducts({ status: 'ready', data: r.results }))
      .catch((e) => {
        if (!isAbortError(e)) setProducts({ status: 'error', message: (e as Error).message });
      });
    return () => ctrl.abort();
  }, [filters.category, maxPriceIls, productsKey]);

  const visible = useMemo(
    () => (products.status === 'ready' ? products.data.filter((p) => matchesSearch(filters.search, p.name, p.description)) : []),
    [products, filters.search],
  );

  const setFilter = useCallback(<K extends keyof CatalogFilters>(key: K, value: CatalogFilters[K]) => {
    setFilters((f) => ({ ...f, [key]: value }));
  }, []);

  const hasFilters = filters.category !== null || maxPriceIls !== null || filters.search.trim() !== '';

  return {
    filters,
    setFilter,
    clearFilters: () => setFilters(EMPTY_FILTERS),
    hasFilters,
    maxPriceIls,
    categories,
    products,
    visible,
    retryCategories: () => setCategoriesKey((k) => k + 1),
    retryProducts: () => setProductsKey((k) => k + 1),
  };
}

export type Catalog = ReturnType<typeof useCatalog>;
