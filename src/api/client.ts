import type {
  CatalogCategory,
  CatalogProduct,
  CatalogProductDetail,
  ConfirmRequest,
  Paginated,
  ProductFilters,
  RoomRequest,
  RoomResult,
  Understanding,
} from './types';
import * as mock from './mock';

/**
 * The only place the UI talks to the backend.
 *
 * - VITE_API_BASE_URL: base of every request. Use the relative `/api/v1` in development:
 *   the Vite dev server proxies `/api` to the Django backend (see vite.config.ts).
 * - VITE_USE_MOCK: applies to the Room Assistant ONLY. The product catalog always calls the real backend.
 */
const USE_MOCK = (import.meta.env.VITE_USE_MOCK ?? 'true') !== 'false';
const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '/api/v1').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, init);
  if (!res.ok) {
    let message = 'حدث خطأ في الاتصال بالخادم';
    try {
      const body = await res.json();
      if (body?.message) message = body.message;
    } catch {
      /* body was not JSON */
    }
    throw new ApiError(message, res.status);
  }
  return res.json() as Promise<T>;
}

// ====================================================================
// Room Assistant (mock while VITE_USE_MOCK=true)
// ====================================================================

/** POST /uploads/photos  (multipart, field name "photos") */
export async function uploadPhotos(files: File[]): Promise<string[]> {
  if (USE_MOCK) return mock.uploadPhotos(files);
  const form = new FormData();
  files.forEach((f) => form.append('photos', f));
  const data = await request<{ photoIds: string[] }>('/uploads/photos', { method: 'POST', body: form });
  return data.photoIds;
}

/** POST /room-analyses */
export async function createAnalysis(body: RoomRequest): Promise<Understanding> {
  if (USE_MOCK) return mock.createAnalysis(body);
  return request<Understanding>('/room-analyses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

/** POST /room-analyses/{analysisId}/confirm */
export async function confirmAnalysis(analysisId: string, body: ConfirmRequest): Promise<RoomResult> {
  if (USE_MOCK) return mock.confirmAnalysis(analysisId, body);
  return request<RoomResult>(`/room-analyses/${encodeURIComponent(analysisId)}/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export const isMock = USE_MOCK;

// ====================================================================
// Product catalog (always the real backend — never falls back to mock data)
// ====================================================================

/** Safety limit when following `next` links. */
const MAX_PAGES = 50;

export const isAbortError = (e: unknown) => e instanceof DOMException && e.name === 'AbortError';

/** GET a catalog URL and turn every failure into an ApiError with an Arabic, user-facing message. */
async function catalogGet<T>(url: string, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  } catch (e) {
    if (isAbortError(e)) throw e;
    throw new ApiError('تعذّر الاتصال بالخادم. تأكد من اتصالك ومن تشغيل الخادم ثم أعد المحاولة.', 0);
  }
  if (!res.ok) {
    const message =
      res.status === 404
        ? 'لم نجد هذا المنتج، ربما لم يعد متاحًا.'
        : res.status === 400
          ? 'قيمة أحد الفلاتر غير صالحة. عدّل الفلاتر وحاول مجددًا.'
          : 'تعذّر تحميل البيانات من الخادم. حاول مرة أخرى بعد قليل.';
    throw new ApiError(message, res.status);
  }
  try {
    return (await res.json()) as T;
  } catch {
    throw new ApiError('وصل رد غير متوقع من الخادم.', res.status);
  }
}

/**
 * The backend returns absolute `next` links (http://127.0.0.1:8000/...). When the app uses a relative
 * base URL through the dev proxy, keep only path + query so the request still goes through the proxy.
 */
function resolveNext(next: string): string {
  if (/^https?:\/\//i.test(BASE_URL)) return next;
  const u = new URL(next, window.location.origin);
  return u.pathname + u.search;
}

/** GET /categories */
export async function fetchCategories(signal?: AbortSignal): Promise<CatalogCategory[]> {
  const data = await catalogGet<CatalogCategory[] | Paginated<CatalogCategory>>(`${BASE_URL}/categories`, signal);
  return Array.isArray(data) ? data : data.results;
}

/**
 * GET /products with filters, following every `next` page so client-side search covers
 * the full filtered result set, not only the first page.
 */
export async function fetchAllProducts(filters: ProductFilters, signal?: AbortSignal): Promise<{ count: number; results: CatalogProduct[] }> {
  const params = new URLSearchParams();
  if (filters.category) params.set('category', filters.category);
  if (filters.maxPriceIls != null) params.set('maxPriceIls', String(filters.maxPriceIls));
  const qs = params.toString();

  let url: string | null = `${BASE_URL}/products${qs ? `?${qs}` : ''}`;
  const seen = new Set<string>();
  const results: CatalogProduct[] = [];
  let count = 0;

  while (url && !seen.has(url) && seen.size < MAX_PAGES) {
    seen.add(url);
    const page: Paginated<CatalogProduct> = await catalogGet<Paginated<CatalogProduct>>(url, signal);
    results.push(...page.results);
    count = page.count;
    url = page.next ? resolveNext(page.next) : null;
  }
  return { count, results };
}

/** GET /products/{id} */
export function fetchProduct(id: string, signal?: AbortSignal): Promise<CatalogProductDetail> {
  return catalogGet<CatalogProductDetail>(`${BASE_URL}/products/${encodeURIComponent(id)}`, signal);
}
