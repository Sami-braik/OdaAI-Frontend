import { useRef } from 'react';
import type { FurnitureType, Goal, Opening, Style, Wall } from '../api/types';
import { DEFAULT_SIZE } from '../api/mock';
import { FloorPlan } from '../components/FloorPlan';
import { HouseMark, IconCamera, IconClose, IconEdit, IconImage, IconPlus, IconTrash } from '../components/icons';
import { HelpBox, NumberField, Segmented, Switch } from '../components/ui';
import { DECISION_LABELS, FURNITURE_LABELS, GOAL_HINTS, GOAL_LABELS, STYLE_LABELS, WALL_LABELS } from '../labels';
import { type Draft, STEPS, uid } from '../state';

export interface StepProps {
  draft: Draft;
  update: (fn: (d: Draft) => Draft) => void;
  errors: Record<string, string>;
  goTo?: (step: number) => void;
}

const WALL_OPTIONS = (Object.keys(WALL_LABELS) as Wall[]).map((w) => ({ value: w, label: WALL_LABELS[w] }));

// ---------------- 1. Photos ----------------
export function PhotosStep({ draft, update, errors }: StepProps) {
  const galleryRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const added = Array.from(list)
      .filter((f) => f.type.startsWith('image/'))
      .map((file) => ({ id: uid(), file, url: URL.createObjectURL(file) }));
    update((d) => ({ ...d, photos: [...d.photos, ...added].slice(0, 8) }));
  };
  const remove = (id: string) =>
    update((d) => {
      const p = d.photos.find((x) => x.id === id);
      if (p) URL.revokeObjectURL(p.url);
      return { ...d, photos: d.photos.filter((x) => x.id !== id) };
    });

  return (
    <div className="pad">
      <h3>صوّر غرفة المعيشة</h3>
      <p className="lead muted">الصور تساعدنا نفهم شكل الغرفة وأين القطع الموجودة. كلما كانت أوضح، كان الاقتراح أدق.</p>

      <div className="photo-sources">
        <button type="button" className="btn btn-outline btn-sm" onClick={() => cameraRef.current?.click()}>
          <IconCamera size={20} /> التقط صورة
        </button>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => galleryRef.current?.click()}>
          <IconImage size={20} /> من المعرض
        </button>
      </div>
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
      <input ref={galleryRef} type="file" accept="image/*" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />

      <div className="photo-grid">
        {draft.photos.map((p, i) => (
          <div className="photo" key={p.id}>
            <img src={p.url} alt={`صورة الغرفة ${i + 1}`} />
            <button type="button" className="remove" onClick={() => remove(p.id)} aria-label="حذف الصورة">
              <IconClose size={14} />
            </button>
          </div>
        ))}
        {draft.photos.length < 8 && (
          <button type="button" className="photo-add" onClick={() => galleryRef.current?.click()}>
            <IconPlus size={26} />
            أضف صورة
          </button>
        )}
      </div>
      <div className="small muted" style={{ marginTop: 6 }}>{draft.photos.length} من 8 صور</div>
      {errors.photos && <div className="error-text">{errors.photos}</div>}
      {draft.photos.length === 1 && <div className="hint small" style={{ color: '#8a6100', marginTop: 6 }}>ننصح بصورتين على الأقل من زوايا مختلفة.</div>}

      <div className="divider" />
      <h3>نصائح للتصوير</h3>
      <ul className="tips">
        <li>صوّر من أكثر من زاوية، ومن زوايا الغرفة إن أمكن.</li>
        <li>أظهر الجدران والباب والنوافذ والأثاث كاملًا.</li>
        <li>استخدم إضاءة النهار وتجنب الصور المهزوزة.</li>
      </ul>
      <HelpBox warn>
        <strong>الصورة لا تغني عن الأبعاد.</strong> سنطلب منك القياسات في الخطوة التالية، لأننا لا نقدّر الأحجام من الصور.
      </HelpBox>
    </div>
  );
}

// ---------------- 2. Room ----------------
export function RoomStep({ draft, update, errors }: StepProps) {
  const r = draft.room;
  const setRoom = (patch: Partial<Draft['room']>) => update((d) => ({ ...d, room: { ...d.room, ...patch } }));
  const setOpening = (id: string, patch: Partial<Opening>) => setRoom({ openings: r.openings.map((o) => (o.id === id ? { ...o, ...patch } : o)) });
  const addOpening = (kind: Opening['kind']) =>
    setRoom({ openings: [...r.openings, { id: uid(), kind, wall: kind === 'door' ? 'bottom' : 'left', offsetCm: 30, widthCm: kind === 'door' ? 90 : 120 }] });

  const L = Number(r.lengthCm) || 0;
  const W = Number(r.widthCm) || 0;

  return (
    <div className="pad">
      <h3>شكل الغرفة</h3>
      <div className="choice-grid" style={{ marginBottom: 16 }}>
        <button type="button" className="choice on" aria-pressed="true">
          <strong>مستطيلة أو مربعة</strong>
          <small>مدعومة في هذه النسخة</small>
        </button>
        <button type="button" className="choice" disabled>
          <strong>شكل آخر</strong>
          <small>قريبًا</small>
        </button>
      </div>

      <h3>أبعاد الغرفة</h3>
      <div className="row">
        <NumberField id="room-l" label="الطول" value={r.lengthCm} onChange={(v) => setRoom({ lengthCm: v })} error={errors.lengthCm} hint="الجدار العلوي في المخطط" />
        <NumberField id="room-w" label="العرض" value={r.widthCm} onChange={(v) => setRoom({ widthCm: v })} error={errors.widthCm} hint="الجدار الأيمن في المخطط" />
      </div>
      <NumberField id="room-h" label="الارتفاع" optional value={r.heightCm} onChange={(v) => setRoom({ heightCm: v })} error={errors.heightCm} hint="مهم إذا كنت تفكر بخزائن أو رفوف عالية" />

      {L >= 150 && W >= 150 && (
        <div className="plan-wrap">
          <div className="small muted" style={{ marginBottom: 6 }}>معاينة الغرفة من الأعلى</div>
          <FloorPlan plan={{ lengthCm: L, widthCm: W, openings: r.openings, items: [] }} showItems={false} ariaLabel="معاينة مخطط الغرفة" />
        </div>
      )}

      <div className="divider" />
      <h3>الأبواب والنوافذ</h3>
      <p className="small muted" style={{ marginTop: 0 }}>المسافة تُقاس من الزاوية اليسرى للجدار العلوي والسفلي، ومن الزاوية العليا للجدارين الأيمن والأيسر.</p>
      {r.openings.length === 0 && <div className="empty-note">لم تُضف أي باب أو نافذة بعد</div>}
      {r.openings.map((o, idx) => (
        <div className="item-card" key={o.id}>
          <div className="item-head">
            <strong>{o.kind === 'door' ? 'باب' : 'نافذة'} {idx + 1}</strong>
            <button type="button" className="icon-btn" onClick={() => setRoom({ openings: r.openings.filter((x) => x.id !== o.id) })} aria-label="حذف">
              <IconTrash size={16} />
            </button>
          </div>
          <div className="field">
            <label htmlFor={`wall-${o.id}`}>على أي جدار؟</label>
            <select id={`wall-${o.id}`} className="select" value={o.wall} onChange={(e) => setOpening(o.id, { wall: e.target.value as Wall })}>
              {WALL_OPTIONS.map((w) => (<option key={w.value} value={w.value}>{w.label}</option>))}
            </select>
          </div>
          <div className="row">
            <NumberField id={`off-${o.id}`} label="المسافة من الزاوية" value={o.offsetCm} onChange={(v) => setOpening(o.id, { offsetCm: Number(v) || 0 })} />
            <NumberField id={`w-${o.id}`} label="العرض" value={o.widthCm} onChange={(v) => setOpening(o.id, { widthCm: Number(v) || 0 })} />
          </div>
          {errors[`op-${o.id}`] && <div className="error-text">{errors[`op-${o.id}`]}</div>}
        </div>
      ))}
      {errors.openings && <div className="error-text" style={{ marginBottom: 8 }}>{errors.openings}</div>}
      <div className="add-row">
        <button type="button" className="chip" onClick={() => addOpening('door')}><IconPlus size={16} /> باب</button>
        <button type="button" className="chip" onClick={() => addOpening('window')}><IconPlus size={16} /> نافذة</button>
      </div>

      <div className="divider" />
      <h3>عناصر ثابتة <span className="muted small">(اختياري)</span></h3>
      <p className="small muted" style={{ marginTop: 0 }}>مثل عمود، مدفأة، مكيف أرضي، أو تمديدات لا يمكن تحريكها.</p>
      {r.fixedElements.map((f) => (
        <div className="item-card" key={f.id}>
          <div className="row" style={{ alignItems: 'flex-end' }}>
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor={`fx-${f.id}`}>الوصف</label>
              <input id={`fx-${f.id}`} className="input" value={f.label} placeholder="مثلًا: عمود في الزاوية" onChange={(e) => setRoom({ fixedElements: r.fixedElements.map((x) => (x.id === f.id ? { ...x, label: e.target.value } : x)) })} />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor={`fxw-${f.id}`}>الجدار</label>
              <select id={`fxw-${f.id}`} className="select" value={f.wall ?? ''} onChange={(e) => setRoom({ fixedElements: r.fixedElements.map((x) => (x.id === f.id ? { ...x, wall: (e.target.value || null) as Wall | null } : x)) })}>
                <option value="">غير محدد</option>
                {WALL_OPTIONS.map((w) => (<option key={w.value} value={w.value}>{w.label}</option>))}
              </select>
            </div>
            <button type="button" className="icon-btn" style={{ flex: '0 0 38px', background: 'var(--red-soft)', color: '#d93636' }} onClick={() => setRoom({ fixedElements: r.fixedElements.filter((x) => x.id !== f.id) })} aria-label="حذف">
              <IconTrash size={16} />
            </button>
          </div>
        </div>
      ))}
      <button type="button" className="chip" onClick={() => setRoom({ fixedElements: [...r.fixedElements, { id: uid(), label: '', wall: null }] })}>
        <IconPlus size={16} /> عنصر ثابت
      </button>
    </div>
  );
}

// ---------------- 3. Furniture ----------------
const FURNITURE_TYPES = Object.keys(FURNITURE_LABELS) as FurnitureType[];

export function FurnitureStep({ draft, update, errors }: StepProps) {
  const add = (type: FurnitureType) =>
    update((d) => {
      const count = d.furniture.filter((f) => f.type === type).length;
      return {
        ...d,
        furniture: [...d.furniture, { id: uid(), type, label: count ? `${FURNITURE_LABELS[type]} ${count + 1}` : FURNITURE_LABELS[type], widthCm: null, depthCm: null, dimsUnknown: false, decision: 'keep' }],
      };
    });
  const set = (id: string, patch: Partial<Draft['furniture'][number]>) => update((d) => ({ ...d, furniture: d.furniture.map((f) => (f.id === id ? { ...f, ...patch } : f)) }));

  return (
    <div className="pad">
      <h3>ما الموجود في الغرفة حاليًا؟</h3>
      <p className="lead muted">أضف القطع الرئيسية. أبعاد الكنب والطاولات أهم شيء. إذا ما بتعرف قياس قطعة، اختر «لا أعرف الأبعاد» وسنعاملها كتقريبية.</p>

      <div className="add-row" style={{ marginBottom: 14 }}>
        {FURNITURE_TYPES.map((t) => (
          <button key={t} type="button" className="chip" onClick={() => add(t)}>
            <IconPlus size={14} /> {FURNITURE_LABELS[t]}
          </button>
        ))}
      </div>

      {draft.furniture.length === 0 && <div className="empty-note">الغرفة فارغة؟ يمكنك المتابعة وسنقترح قطعًا من البداية.</div>}

      {draft.furniture.map((f) => {
        const [dw, dd] = DEFAULT_SIZE[f.type];
        return (
          <div className="item-card" key={f.id}>
            <div className="item-head">
              <span className="tag tag-blue">{FURNITURE_LABELS[f.type]}</span>
              <strong />
              <button type="button" className="icon-btn" onClick={() => update((d) => ({ ...d, furniture: d.furniture.filter((x) => x.id !== f.id) }))} aria-label="حذف القطعة">
                <IconTrash size={16} />
              </button>
            </div>
            <div className="field">
              <label htmlFor={`fl-${f.id}`}>الاسم</label>
              <input id={`fl-${f.id}`} className="input" value={f.label} onChange={(e) => set(f.id, { label: e.target.value })} />
            </div>
            {!f.dimsUnknown && (
              <div className="row">
                <NumberField id={`fw-${f.id}`} label="العرض" value={f.widthCm} onChange={(v) => set(f.id, { widthCm: v === '' ? null : Number(v) })} hint={`عادةً ${dw} سم`} />
                <NumberField id={`fd-${f.id}`} label="العمق" value={f.depthCm} onChange={(v) => set(f.id, { depthCm: v === '' ? null : Number(v) })} hint={`عادةً ${dd} سم`} />
              </div>
            )}
            <label className="check" style={{ marginBottom: 12 }}>
              <input type="checkbox" checked={f.dimsUnknown} onChange={(e) => set(f.id, { dimsUnknown: e.target.checked })} />
              لا أعرف الأبعاد
            </label>
            <div className="label small" style={{ fontWeight: 600, marginBottom: 6 }}>ماذا تريد أن تفعل بها؟</div>
            <Segmented
              ariaLabel="قرار القطعة"
              value={f.decision}
              onChange={(v) => set(f.id, { decision: v })}
              options={(['keep', 'move', 'replace'] as const).map((v) => ({ value: v, label: DECISION_LABELS[v] }))}
            />
            {errors[`f-${f.id}`] && <div className="error-text">{errors[`f-${f.id}`]}</div>}
          </div>
        );
      })}
    </div>
  );
}

// ---------------- 4. Goal ----------------
const GOAL_COLORS: Record<Goal, string> = {
  more_space: 'var(--cat-sky)',
  more_seating: 'var(--oda-yellow)',
  family_guests: 'var(--cat-mint)',
  tv_focus: 'var(--cat-purple)',
  reading_storage: 'var(--oda-blue)',
};

export function GoalStep({ draft, update, errors }: StepProps) {
  const setUsage = (patch: Partial<Draft['usage']>) => update((d) => ({ ...d, usage: { ...d.usage, ...patch } }));
  return (
    <div className="pad">
      <h3>ما أهم شيء تريده من الترتيب الجديد؟</h3>
      <p className="lead muted">اختر هدفًا رئيسيًا واحدًا، وسنبني الاقتراح حوله.</p>
      <div className="choice-grid" role="radiogroup" aria-label="الهدف الرئيسي">
        {(Object.keys(GOAL_LABELS) as Goal[]).map((g) => (
          <button key={g} type="button" role="radio" aria-checked={draft.goal === g} className={`choice${draft.goal === g ? ' on' : ''}`} onClick={() => update((d) => ({ ...d, goal: g }))}>
            <HouseMark size={36} color={GOAL_COLORS[g]} accent={GOAL_COLORS[g]} />
            <strong>{GOAL_LABELS[g]}</strong>
            <small>{GOAL_HINTS[g]}</small>
          </button>
        ))}
      </div>
      {errors.goal && <div className="error-text">{errors.goal}</div>}

      <div className="divider" />
      <h3>كيف تُستخدم الغرفة عادةً؟</h3>
      <Switch label="يوجد أطفال في البيت" sub="نتجنب الزوايا الحادة والقطع غير الثابتة" checked={draft.usage.hasKids} onChange={(v) => setUsage({ hasKids: v })} />
      <Switch label="نستقبل ضيوفًا كثيرًا" sub="نحتاج مقاعد إضافية وقت الحاجة" checked={draft.usage.receivesGuests} onChange={(v) => setUsage({ receivesGuests: v })} />
      <Switch label="أريد ممرًا واضحًا من الباب" checked={draft.usage.keepWalkway} onChange={(v) => setUsage({ keepWalkway: v })} />
      <div className="field" style={{ marginTop: 10 }}>
        <label htmlFor="notes">ملاحظات أخرى <span className="muted small">(اختياري)</span></label>
        <textarea id="notes" className="textarea" placeholder="مثلًا: غرفتي ضيقة وأريد مساحة أكبر للحركة" value={draft.usage.notes} onChange={(e) => setUsage({ notes: e.target.value })} />
      </div>
    </div>
  );
}

// ---------------- 5. Preferences ----------------
const COLORS = ['بيج', 'رمادي', 'أبيض', 'خشبي', 'أخضر زيتي', 'أزرق'];

export function PreferencesStep({ draft, update, errors }: StepProps) {
  const p = draft.preferences;
  const setP = (patch: Partial<Draft['preferences']>) => update((d) => ({ ...d, preferences: { ...d.preferences, ...patch } }));
  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  return (
    <div className="pad">
      <h3>الميزانية</h3>
      {!p.noBudget && (
        <NumberField id="budget" label="الحد الأعلى للمشتريات" unit="₪" value={p.budgetMaxIls} onChange={(v) => setP({ budgetMaxIls: v })} error={errors.budget} hint="سنقترح منتجات ضمن هذا المبلغ" />
      )}
      <label className="check" style={{ marginBottom: 6 }}>
        <input type="checkbox" checked={p.noBudget} onChange={(e) => setP({ noBudget: e.target.checked })} />
        لا أريد تحديد ميزانية
      </label>
      {p.noBudget && errors.budget && <div className="error-text">{errors.budget}</div>}

      <div className="divider" />
      <Switch label="اقترح من منتجات أوضة فقط" sub="أطفئه إذا كنت تريد نصائح ترتيب عامة أيضًا" checked={p.odaOnly} onChange={(v) => setP({ odaOnly: v })} />

      <div className="divider" />
      <h3>النمط المفضل</h3>
      <div className="chips">
        {(Object.keys(STYLE_LABELS) as Style[]).map((s) => (
          <button key={s} type="button" aria-pressed={p.styles.includes(s)} className={`chip${p.styles.includes(s) ? ' on' : ''}`} onClick={() => setP({ styles: toggle(p.styles, s) })}>
            {STYLE_LABELS[s]}
          </button>
        ))}
      </div>

      <h3 style={{ marginTop: 18 }}>الألوان المفضلة</h3>
      <div className="chips">
        {COLORS.map((c) => (
          <button key={c} type="button" aria-pressed={p.colors.includes(c)} className={`chip${p.colors.includes(c) ? ' on' : ''}`} onClick={() => setP({ colors: toggle(p.colors, c) })}>
            {c}
          </button>
        ))}
      </div>

      <div className="field" style={{ marginTop: 18 }}>
        <label htmlFor="avoid">قطع لا تريد شراءها <span className="muted small">(اختياري)</span></label>
        <input id="avoid" className="input" placeholder="مثلًا: سجادة" value={p.avoid} onChange={(e) => setP({ avoid: e.target.value })} />
      </div>
    </div>
  );
}

// ---------------- 6. Review ----------------
export function ReviewStep({ draft, goTo }: StepProps) {
  const r = draft.room;
  const p = draft.preferences;
  const Block = ({ step, children }: { step: number; children: React.ReactNode }) => (
    <div className="review-block">
      <div className="review-head">
        <strong>{STEPS[step]}</strong>
        <button type="button" className="link blue" onClick={() => goTo?.(step)}>
          <IconEdit size={16} /> تعديل
        </button>
      </div>
      {children}
    </div>
  );
  const doors = r.openings.filter((o) => o.kind === 'door').length;
  const windows = r.openings.filter((o) => o.kind === 'window').length;

  return (
    <div className="pad">
      <h3>راجع معلوماتك قبل الإرسال</h3>
      <div className="card">
        <Block step={0}>
          <div className="thumbs">{draft.photos.slice(0, 6).map((ph) => <img key={ph.id} src={ph.url} alt="" />)}</div>
        </Block>
        <Block step={1}>
          <p>
            مستطيلة {r.lengthCm}×{r.widthCm} سم{r.heightCm ? `، ارتفاع ${r.heightCm} سم` : ''}. {doors} باب و{windows} نافذة
            {r.fixedElements.filter((f) => f.label.trim()).length ? `، وعناصر ثابتة: ${r.fixedElements.filter((f) => f.label.trim()).map((f) => f.label).join('، ')}` : ''}.
          </p>
        </Block>
        <Block step={2}>
          <p>
            {draft.furniture.length
              ? draft.furniture.map((f) => `${f.label} (${f.dimsUnknown ? 'أبعاد غير معروفة' : `${f.widthCm}×${f.depthCm}`}، ${DECISION_LABELS[f.decision]})`).join('، ')
              : 'لا توجد قطع حالية'}
          </p>
        </Block>
        <Block step={3}>
          <p>
            {draft.goal && GOAL_LABELS[draft.goal]}
            {draft.usage.hasKids && '، يوجد أطفال'}
            {draft.usage.receivesGuests && '، ضيوف كثيرًا'}
            {draft.usage.keepWalkway && '، ممر واضح'}
            {draft.usage.notes && `. «${draft.usage.notes}»`}
          </p>
        </Block>
        <Block step={4}>
          <p>
            {p.noBudget ? 'بدون ميزانية محددة' : `حتى ₪${p.budgetMaxIls}`}، {p.odaOnly ? 'منتجات أوضة فقط' : 'مع نصائح عامة'}
            {p.styles.length ? `، نمط ${p.styles.map((s) => STYLE_LABELS[s]).join(' و')}` : ''}
            {p.colors.length ? `، ألوان: ${p.colors.join('، ')}` : ''}
            {p.avoid ? `، بدون: ${p.avoid}` : ''}
          </p>
        </Block>
      </div>
      <HelpBox>بعد الإرسال سنعرض لك ما فهمناه من الصور لتؤكده قبل أن نقترح أي ترتيب.</HelpBox>
    </div>
  );
}
