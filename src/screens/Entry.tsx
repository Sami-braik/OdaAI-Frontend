import { type MutableRefObject, type UIEvent, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CatalogProduct } from '../api/types';
import type { Catalog } from '../catalog/useCatalog';
import { glyphFor, parseMaxPrice, productsLabel } from '../catalog/utils';
import { CatalogProductCard, LoadError, ProductCardSkeleton } from '../components/catalog';
import { FurnitureGlyph, HouseMark, IconBack, IconClose, IconFilter, IconSearch, IconSparkle } from '../components/icons';
import { HelpBox, SectionTitle } from '../components/ui';
import { formatIls } from '../labels';

export function OdaHeader({ search, onSearch }: { search: string; onSearch: (v: string) => void }) {
  return (
    <header className="oda-header">
      <div className="search" role="search">
        <IconSearch size={22} />
        <span className="sep" />
        <label htmlFor="catalog-search" className="sr-only">ابحث في المنتجات</label>
        <input
          id="catalog-search"
          type="search"
          className="grow"
          placeholder="ما الذي تبحث عنه؟"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          autoComplete="off"
          enterKeyHint="search"
        />
        {search && (
          <button type="button" className="clear" onClick={() => onSearch('')} aria-label="مسح البحث">
            <IconClose size={14} />
          </button>
        )}
      </div>
      <span className="oda-logo"><HouseMark /></span>
    </header>
  );
}

/** Oda home: product catalog with search and filters, plus the Room Assistant entry point. */
export function HomeScreen({
  catalog,
  onStart,
  onOpenProduct,
  scrollMemory,
}: {
  catalog: Catalog;
  onStart: () => void;
  onOpenProduct: (p: CatalogProduct) => void;
  /** Keeps the scroll position when coming back from a product's details */
  scrollMemory: MutableRefObject<number>;
}) {
  const { filters, setFilter, clearFilters, hasFilters, maxPriceIls, categories, products, visible } = catalog;
  const [sheetOpen, setSheetOpen] = useState(false);
  const cats = categories.status === 'ready' ? categories.data : [];
  const activeCat = cats.find((c) => c.slug === filters.category);
  const screenRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (screenRef.current) screenRef.current.scrollTop = scrollMemory.current;
  }, [scrollMemory]);

  const onScroll = (e: UIEvent<HTMLDivElement>) => {
    scrollMemory.current = e.currentTarget.scrollTop;
  };

  return (
    <>
      <OdaHeader search={filters.search} onSearch={(v) => setFilter('search', v)} />
      <div className="screen" ref={screenRef} onScroll={onScroll}>
        <section className="entry-banner" aria-labelledby="entry-title">
          <span className="new-pill">جديد في التطبيق</span>
          <h2 id="entry-title">
            رتّب <span className="hl">غرفة معيشتك</span>
            <br />
            قبل ما تشتري
          </h2>
          <p>صوّر غرفتك وأدخل قياساتها، ونقترح لك ترتيبًا أفضل ومنتجات من أوضة تناسب المساحة.</p>
          <button type="button" className="btn btn-yellow btn-sm" onClick={onStart}>
            <IconSparkle size={18} /> ساعدني في ترتيب غرفة المعيشة
          </button>
          <div className="art"><FurnitureGlyph type="sofa" size={96} /></div>
        </section>

        <SectionTitle title="تسوّق حسب القسم" />
        {categories.status === 'error' ? (
          <div className="pad" style={{ paddingTop: 0 }}>
            <LoadError compact message={categories.message} onRetry={catalog.retryCategories} />
          </div>
        ) : (
          <div className="cats" role="group" aria-label="الأقسام" aria-busy={categories.status === 'loading'}>
            {categories.status === 'loading' ? (
              Array.from({ length: 5 }, (_, i) => (
                <div className="cat" key={i} aria-hidden>
                  <span className="circle skeleton" />
                  <span className="skeleton line" style={{ width: 60 }} />
                </div>
              ))
            ) : (
              <>
                <button type="button" className="cat" aria-pressed={filters.category === null} onClick={() => setFilter('category', null)}>
                  <span className="circle"><HouseMark size={52} /></span>
                  كل المنتجات
                </button>
                {cats.map((c) => (
                  <button type="button" className="cat" key={c.id} aria-pressed={filters.category === c.slug} onClick={() => setFilter('category', c.slug)}>
                    <span className="circle"><FurnitureGlyph type={glyphFor(cats, c.name)} size={58} /></span>
                    {c.name}
                    <span className="count">{productsLabel(c.productCount)}</span>
                  </button>
                ))}
              </>
            )}
          </div>
        )}

        <div className="filter-row">
          <button type="button" className={`chip filter-btn${maxPriceIls !== null ? ' on' : ''}`} onClick={() => setSheetOpen(true)} aria-haspopup="dialog">
            <IconFilter size={18} /> السعر
            {maxPriceIls !== null && <span className="dot-count" aria-label="فلتر واحد مفعّل">1</span>}
          </button>
          {maxPriceIls !== null && (
            <button type="button" className="chip on" onClick={() => setFilter('maxPrice', '')} aria-label={`إزالة فلتر السعر: حتى ${formatIls(maxPriceIls)}`}>
              حتى <bdi dir="ltr">{formatIls(maxPriceIls)}</bdi> <IconClose size={14} />
            </button>
          )}
        </div>

        <div className="results-head" aria-live="polite">
          {products.status === 'ready' && (
            <div className="summary">
              <strong>{visible.length === 0 ? 'لا توجد نتائج' : productsLabel(visible.length)}</strong>
              <span className="muted small">
                {activeCat ? `في قسم ${activeCat.name}` : 'في كل الأقسام'}
                {filters.search.trim() && ` · «${filters.search.trim()}»`}
              </span>
            </div>
          )}
          {products.status === 'loading' && <span className="muted small">جارٍ تحميل المنتجات…</span>}
          {hasFilters && products.status !== 'loading' && (
            <button type="button" className="link blue" onClick={clearFilters}>مسح الفلاتر</button>
          )}
        </div>

        {products.status === 'loading' && (
          <div className="product-grid" aria-busy>
            {Array.from({ length: 6 }, (_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        )}

        {products.status === 'error' && (
          <div className="pad"><LoadError message={products.message} onRetry={catalog.retryProducts} /></div>
        )}

        {products.status === 'ready' && visible.length === 0 && (
          <div className="pad">
            <div className="empty-note">
              <p style={{ margin: '0 0 10px' }}>لا توجد منتجات تطابق اختياراتك. جرّب كلمة بحث أخرى أو غيّر الفلاتر.</p>
              {hasFilters && <button type="button" className="btn btn-sm btn-outline" onClick={clearFilters}>عرض كل المنتجات</button>}
            </div>
          </div>
        )}

        {products.status === 'ready' && visible.length > 0 && (
          <div className="product-grid">
            {visible.map((p) => (
              <CatalogProductCard key={p.id} product={p} glyph={glyphFor(cats, p.category)} onOpen={() => onOpenProduct(p)} />
            ))}
          </div>
        )}
      </div>
      {sheetOpen && (
        <PriceSheet
          value={filters.maxPrice}
          onClose={() => setSheetOpen(false)}
          onApply={(v) => {
            setFilter('maxPrice', v);
            setSheetOpen(false);
          }}
        />
      )}
    </>
  );
}

/** Bottom sheet for the maximum-price filter. Stays inside the app container. */
function PriceSheet({ value, onApply, onClose }: { value: string; onApply: (v: string) => void; onClose: () => void }) {
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);
  const invalid = draft.trim() !== '' && parseMaxPrice(draft) === null;

  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  // on open: focus the field, close on Escape; on close: return focus to the filter button
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeRef.current();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      opener?.focus();
    };
  }, []);

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="bottom-sheet" role="dialog" aria-modal="true" aria-labelledby="price-sheet-title" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" aria-hidden />
        <div className="sheet-head">
          <h3 id="price-sheet-title">تصفية حسب السعر</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="إغلاق">
            <IconClose size={18} />
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!invalid) onApply(draft.trim());
          }}
        >
          <div className="field">
            <label htmlFor="max-price">السعر الأقصى</label>
            <div className="unit-input">
              <input
                ref={inputRef}
                id="max-price"
                className={`input${invalid ? ' invalid' : ''}`}
                type="number"
                inputMode="numeric"
                min={1}
                placeholder="بدون حد"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                aria-invalid={invalid}
                aria-describedby="max-price-hint"
              />
              <span>₪</span>
            </div>
            {invalid ? (
              <div className="error-text" id="max-price-hint">أدخل رقمًا أكبر من صفر</div>
            ) : (
              <div className="hint" id="max-price-hint">نعرض المنتجات التي سعرها الحالي أقل من هذا المبلغ أو يساويه.</div>
            )}
          </div>
          <div className="row">
            <button type="button" className="btn btn-ghost" onClick={() => onApply('')}>بدون حد</button>
            <button type="submit" className="btn btn-primary" disabled={invalid}>عرض النتائج</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function IntroScreen({ onBack, onStart }: { onBack: () => void; onStart: () => void }) {
  const how = [
    { t: 'صوّر الغرفة', s: 'صورتان أو أكثر من زوايا مختلفة' },
    { t: 'أدخل القياسات', s: 'أبعاد الغرفة والأبواب والنوافذ والأثاث الموجود' },
    { t: 'اختر هدفك', s: 'مساحة أكبر، جلوس أكثر، أو ترتيب حول التلفاز' },
    { t: 'أكّد ما فهمناه', s: 'نعرض عليك ما لاحظناه في الصور لتصححه' },
    { t: 'استلم الاقتراح', s: 'مخطط مبسط وتوصيات ومنتجات من أوضة تناسب غرفتك' },
  ];
  return (
    <>
    <div className="screen" style={{ paddingBottom: 0 }}>
      <div className="hero">
        <button type="button" className="icon-btn" style={{ background: 'rgba(255,255,255,.18)', color: '#fff' }} onClick={onBack} aria-label="رجوع">
          <IconBack size={20} />
        </button>
        <h2>مساعد ترتيب غرفة المعيشة</h2>
        <p>نساعدك تفهم كيف تحسّن غرفة معيشتك، ونريك توزيعًا مقترحًا ومنتجات مناسبة قبل قرار الشراء.</p>
      </div>
      <div className="sheet">
        <h3>كيف يعمل؟</h3>
        <ol className="how-list">
          {how.map((h, i) => (
            <li key={h.t}>
              <span className="how-num">{i + 1}</span>
              <div>
                <strong>{h.t}</strong>
                <span>{h.s}</span>
              </div>
            </li>
          ))}
        </ol>
        <div className="divider" />
        <HelpBox warn>
          جهّز <strong>متر قياس</strong> قبل البدء. نعتمد على قياساتك أنت، ولا نخمّن الأبعاد من الصور.
        </HelpBox>
        <p className="small muted">يستغرق الأمر حوالي 5 دقائق. المخطط الناتج توضيحي وليس تصميمًا هندسيًا.</p>
      </div>
    </div>
    <div className="action-bar">
      <button type="button" className="btn btn-primary" onClick={onStart}>ابدأ</button>
    </div>
    </>
  );
}
