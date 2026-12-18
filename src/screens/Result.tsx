import { useState } from 'react';
import type { PlanItemKind, ProductSuggestion, RoomResult } from '../api/types';
import { FloorPlan, KIND_LABELS, PlanLegend } from '../components/FloorPlan';
import { FurnitureGlyph, IconCart, IconCheck, IconRuler } from '../components/icons';
import { HelpBox, Segmented, SectionTitle } from '../components/ui';
import { AVAILABILITY_LABELS, formatIls } from '../labels';
import { FlowTopBar } from './Wizard';

function ProductCard({ s, inCart, onAdd }: { s: ProductSuggestion; inCart: boolean; onAdd: () => void }) {
  const p = s.product;
  const saving = p.oldPriceIls ? p.oldPriceIls - p.priceIls : 0;
  const disabled = p.availability === 'out_of_stock';
  return (
    <article className="product">
      <div className="img">
        {p.imageUrl ? <img src={p.imageUrl} alt={p.name} /> : <FurnitureGlyph type={p.category} />}
        <span className={`tag fit ${s.fits ? 'tag-green' : 'tag-soft-yellow'}`}>{s.fits ? 'يناسب المساحة' : 'تحقق من المقاس'}</span>
      </div>
      <div className="body">
        <div className="name">{p.name}</div>
        <div className="price-row">
          <div>
            <div className="price">{formatIls(p.priceIls)}</div>
            {p.oldPriceIls && <div className="old-price">{formatIls(p.oldPriceIls)}</div>}
          </div>
          {saving > 0 && <span className="tag tag-green" style={{ whiteSpace: 'nowrap' }}>وفر <bdi dir="ltr">{formatIls(saving)}</bdi></span>}
        </div>
        <div className="dims"><IconRuler size={14} style={{ verticalAlign: -2 }} /> {p.widthCm}×{p.depthCm}×{p.heightCm} سم</div>
        <span className={`tag ${p.availability === 'out_of_stock' ? 'tag-red' : 'tag-green'}`} style={{ alignSelf: 'flex-start' }}>
          {AVAILABILITY_LABELS[p.availability]}
        </span>
        <div className="reason"><strong>لماذا؟ </strong>{s.reason}</div>
        <div className="small muted">{s.fitNote}</div>
        <button type="button" className={`btn btn-sm ${inCart ? 'added' : 'btn-primary'}`} disabled={disabled} onClick={onAdd}>
          {inCart ? (<><IconCheck size={16} /> في السلة</>) : (<><IconCart size={16} /> أضف للسلة</>)}
        </button>
      </div>
    </article>
  );
}

export function ResultScreen({
  result,
  cart,
  addToCart,
  onEdit,
  onRestart,
}: {
  result: RoomResult;
  cart: string[];
  addToCart: (ids: string[]) => void;
  onEdit: () => void;
  onRestart: () => void;
}) {
  const [view, setView] = useState<'proposed' | 'current'>('proposed');
  const [selected, setSelected] = useState<string | null>(null);
  const plan = view === 'proposed' ? result.proposedPlan : result.currentPlan;
  const sel = plan.items.find((i) => i.id === selected);
  const kinds = Array.from(new Set(plan.items.map((i) => i.kind))) as PlanItemKind[];
  const product = sel?.productId ? result.suggestions.find((s) => s.product.id === sel.productId) : undefined;
  const addable = result.suggestions.filter((s) => s.product.availability !== 'out_of_stock' && !cart.includes(s.product.id));

  return (
    <>
      <FlowTopBar title="اقتراحنا لغرفتك" onBack={onEdit} />
      <div className="screen alt">
        <div className="pad" style={{ paddingBottom: 0 }}>
          {result.warnings.map((w) => (
            <HelpBox key={w.id} warn={w.level === 'warn'}>{w.text}</HelpBox>
          ))}

          <div className="card">
            <h3>المشكلة والهدف</h3>
            <p className="lead" style={{ margin: 0 }}>{result.problemSummary}</p>
          </div>

          <div className="plan-wrap">
            <Segmented
              ariaLabel="عرض المخطط"
              value={view}
              onChange={(v) => {
                setView(v);
                setSelected(null);
              }}
              options={[
                { value: 'proposed', label: 'الترتيب المقترح' },
                { value: 'current', label: 'الوضع الحالي' },
              ]}
            />
            <div style={{ marginTop: 10 }}>
              <FloorPlan plan={plan} selectedId={selected} onSelect={setSelected} ariaLabel={view === 'proposed' ? 'مخطط الترتيب المقترح' : 'مخطط الوضع الحالي'} />
            </div>
            <PlanLegend kinds={kinds} />
            <div className="plan-info">
              {sel ? (
                <>
                  <strong>{sel.label}</strong> · {KIND_LABELS[sel.kind]} · {sel.widthCm}×{sel.depthCm} سم
                  {sel.approximate && <span className="tag tag-soft-yellow" style={{ marginInlineStart: 6, fontSize: 11, padding: '2px 6px' }}>تقريبي</span>}
                  {product && <div className="small muted" style={{ marginTop: 4 }}>{product.reason}</div>}
                </>
              ) : (
                <span className="muted">اضغط على أي قطعة في المخطط لرؤية تفاصيلها</span>
              )}
            </div>
          </div>

          <div className="card">
            <h3>قبل وبعد</h3>
            <table className="compare">
              <thead>
                <tr><th scope="col"> </th><th scope="col">الحالي</th><th scope="col">المقترح</th></tr>
              </thead>
              <tbody>
                {result.comparison.map((c) => (
                  <tr key={c.label}>
                    <th scope="row" style={{ color: '#111', fontWeight: 600 }}>{c.label}</th>
                    <td>{c.current}</td>
                    <td className="better">{c.proposed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card">
            <h3>توصيات الترتيب</h3>
            {result.recommendations.map((r, i) => (
              <div className="rec" key={r.id}>
                <span className="how-num">{i + 1}</span>
                <div>
                  <strong>{r.title}</strong>
                  <p>{r.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <SectionTitle
          title="منتجات تناسب غرفتك"
          action={
            addable.length > 1 ? (
              <button type="button" className="link" onClick={() => addToCart(addable.map((s) => s.product.id))}>أضف الكل للسلة</button>
            ) : undefined
          }
        />
        {result.suggestions.length === 0 ? (
          <div className="pad"><div className="empty-note">لم نجد منتجات ضمن ميزانيتك تناسب المساحة. جرّب رفع الميزانية أو تغيير الهدف.</div></div>
        ) : (
          <div className="product-grid">
            {result.suggestions.map((s) => (
              <ProductCard key={s.product.id} s={s} inCart={cart.includes(s.product.id)} onAdd={() => addToCart([s.product.id])} />
            ))}
          </div>
        )}

        <div className="pad" style={{ marginTop: 8 }}>
          <div className="row">
            <button type="button" className="btn btn-outline" onClick={onEdit}>عدّل المعلومات</button>
            <button type="button" className="btn btn-ghost" onClick={onRestart}>ابدأ من جديد</button>
          </div>
        </div>
      </div>
    </>
  );
}
