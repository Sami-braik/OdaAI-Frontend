import { useEffect, useState } from 'react';
import { fetchProduct, isAbortError } from '../api/client';
import type { CatalogCategory, CatalogProductDetail, Style } from '../api/types';
import type { Remote } from '../catalog/useCatalog';
import { glyphFor } from '../catalog/utils';
import { AvailabilityTag, DiscountBadge, LoadError, PriceBlock, ProductImage } from '../components/catalog';
import { IconRuler, IconSparkle } from '../components/icons';
import { STYLE_LABELS } from '../labels';
import { FlowTopBar } from './Wizard';

function DetailsSkeleton() {
  return (
    <div className="detail" aria-hidden>
      <div className="detail-media skeleton" />
      <div className="detail-info">
        <span className="skeleton line" style={{ width: '30%' }} />
        <span className="skeleton line" style={{ width: '75%', height: 24 }} />
        <span className="skeleton line" style={{ width: '45%', height: 22 }} />
        <span className="skeleton line" style={{ width: '100%' }} />
        <span className="skeleton line" style={{ width: '90%' }} />
        <span className="skeleton line" style={{ width: '100%', height: 64 }} />
      </div>
    </div>
  );
}

export function ProductDetailsScreen({
  productId,
  fallbackTitle,
  categories,
  onBack,
  onStartAssistant,
}: {
  productId: string;
  /** Name from the list, shown in the top bar while the details load */
  fallbackTitle: string;
  categories: CatalogCategory[];
  onBack: () => void;
  onStartAssistant: () => void;
}) {
  const [state, setState] = useState<Remote<CatalogProductDetail>>({ status: 'loading' });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    setState({ status: 'loading' });
    fetchProduct(productId, ctrl.signal)
      .then((data) => setState({ status: 'ready', data }))
      .catch((e) => {
        if (!isAbortError(e)) setState({ status: 'error', message: (e as Error).message });
      });
    return () => ctrl.abort();
  }, [productId, reloadKey]);

  const p = state.status === 'ready' ? state.data : null;

  return (
    <>
      <FlowTopBar title={p?.name ?? fallbackTitle} onBack={onBack} />
      <div className="screen alt">
        {state.status === 'loading' && <DetailsSkeleton />}

        {state.status === 'error' && (
          <div className="pad">
            <LoadError message={state.message} onRetry={() => setReloadKey((k) => k + 1)} />
            <button type="button" className="btn btn-ghost" style={{ width: '100%' }} onClick={onBack}>العودة إلى المنتجات</button>
          </div>
        )}

        {p && (
          <div className="detail">
            <div className="detail-media">
              <ProductImage src={p.imageUrl} alt={p.name} glyph={glyphFor(categories, p.category, p.categoryId)} size={200} />
            </div>

            <div className="detail-info">
              <span className="tag tag-blue" style={{ alignSelf: 'flex-start' }}>{p.category}</span>
              <h2>{p.name}</h2>
              <div className="price-line">
                <PriceBlock price={p.priceIls} oldPrice={p.oldPriceIls} large />
                <DiscountBadge price={p.priceIls} oldPrice={p.oldPriceIls} />
              </div>
              <div><AvailabilityTag value={p.availability} /></div>

              {p.description && <p className="lead">{p.description}</p>}

              <div className="card flat">
                <h3><IconRuler size={18} style={{ verticalAlign: -3 }} /> الأبعاد</h3>
                <dl className="dims-grid">
                  <div className="dim"><dt>العرض</dt><dd><bdi>{p.widthCm}</bdi> سم</dd></div>
                  <div className="dim"><dt>العمق</dt><dd><bdi>{p.depthCm}</bdi> سم</dd></div>
                  <div className="dim"><dt>الارتفاع</dt><dd><bdi>{p.heightCm}</bdi> سم</dd></div>
                </dl>
              </div>

              {p.colors.length > 0 && (
                <div className="spec">
                  <h3>الألوان المتوفرة</h3>
                  <ul className="chips plain">
                    {p.colors.map((c) => <li key={c} className="chip">{c}</li>)}
                  </ul>
                </div>
              )}

              {p.styles.length > 0 && (
                <div className="spec">
                  <h3>الطراز</h3>
                  <ul className="chips plain">
                    {p.styles.map((s) => <li key={s} className="chip">{STYLE_LABELS[s as Style] ?? s}</li>)}
                  </ul>
                </div>
              )}

              <section className="assist-cta" aria-labelledby="assist-cta-title">
                <strong id="assist-cta-title">هل تناسب هذه القطعة غرفتك؟</strong>
                <p>صوّر غرفتك وأدخل قياساتها، ونقترح لك ترتيبًا ومنتجات تناسب المساحة قبل الشراء.</p>
                <button type="button" className="btn btn-yellow btn-sm" onClick={onStartAssistant}>
                  <IconSparkle size={18} /> جرّب مساعد ترتيب الغرفة
                </button>
              </section>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
