/**
 * Mock backend. Lets the frontend run end-to-end before the real server is ready.
 * The layout logic here is deliberately simple: it only exists to produce believable demo data.
 * Catalog items below are DEMO data, not Oda's real products.
 */
import type {
  ConfirmRequest,
  ExistingFurniture,
  FurnitureType,
  Opening,
  Plan,
  PlanItem,
  Product,
  ProductSuggestion,
  RoomRequest,
  RoomResult,
  Understanding,
  Wall,
} from './types';
import { GOAL_LABELS, WALL_LABELS } from '../labels';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const store = new Map<string, RoomRequest>();
let counter = 0;

export const DEFAULT_SIZE: Record<FurnitureType, [number, number]> = {
  sofa: [220, 90],
  armchair: [80, 80],
  coffee_table: [110, 60],
  side_table: [50, 50],
  tv_unit: [180, 45],
  cabinet: [100, 45],
  bookshelf: [90, 35],
  dining_table: [160, 90],
  rug: [240, 170],
  other: [80, 60],
};

export const DEMO_CATALOG: Product[] = [
  { id: 'p-lina', name: 'كنبة لينا 3 مقاعد', category: 'كنب', imageUrl: null, widthCm: 210, depthCm: 88, heightCm: 85, priceIls: 3200, oldPriceIls: 3800, colors: ['بيج', 'رمادي'], availability: 'in_stock' },
  { id: 'p-nour', name: 'كرسي نور المنفرد', category: 'مقاعد', imageUrl: null, widthCm: 72, depthCm: 76, heightCm: 82, priceIls: 650, oldPriceIls: null, colors: ['أخضر زيتي', 'بيج'], availability: 'in_stock' },
  { id: 'p-duo', name: 'طاولتان متداخلتان دو', category: 'طاولات', imageUrl: null, widthCm: 80, depthCm: 50, heightCm: 45, priceIls: 420, oldPriceIls: 520, colors: ['خشبي', 'أبيض'], availability: 'in_stock' },
  { id: 'p-sama', name: 'وحدة تلفاز سما معلّقة', category: 'وحدات تلفاز', imageUrl: null, widthCm: 160, depthCm: 35, heightCm: 40, priceIls: 900, oldPriceIls: null, colors: ['خشبي'], availability: 'made_to_order' },
  { id: 'p-raf', name: 'مكتبة رفّ ضيقة', category: 'تخزين', imageUrl: null, widthCm: 70, depthCm: 30, heightCm: 180, priceIls: 550, oldPriceIls: null, colors: ['أبيض', 'خشبي'], availability: 'in_stock' },
  { id: 'p-puff', name: 'بف تخزين مربع', category: 'مقاعد', imageUrl: null, widthCm: 45, depthCm: 45, heightCm: 42, priceIls: 180, oldPriceIls: 220, colors: ['بيج'], availability: 'in_stock' },
  { id: 'p-carpet', name: 'سجادة هادئة 160×230', category: 'فرش منزلي', imageUrl: null, widthCm: 230, depthCm: 160, heightCm: 1, priceIls: 380, oldPriceIls: null, colors: ['رمادي فاتح'], availability: 'in_stock' },
  { id: 'p-corner', name: 'كنبة زاوية ريم', category: 'كنب', imageUrl: null, widthCm: 260, depthCm: 170, heightCm: 85, priceIls: 5200, oldPriceIls: 6000, colors: ['رمادي'], availability: 'out_of_stock' },
];

export async function uploadPhotos(files: File[]): Promise<string[]> {
  await wait(600);
  return files.map((_, i) => `photo-${Date.now()}-${i}`);
}

export async function createAnalysis(body: RoomRequest): Promise<Understanding> {
  await wait(1800);
  const analysisId = `an-${++counter}`;
  store.set(analysisId, structuredClone(body));

  const detected = [
    ...body.room.openings.map((o) => ({
      id: `det-${o.id}`,
      label: `${o.kind === 'door' ? 'باب' : 'نافذة'} على ${WALL_LABELS[o.wall]}`,
      note: 'ظاهرة في الصور وتطابق ما أدخلته',
      confidence: 'high' as const,
    })),
    {
      id: 'det-socket',
      label: 'مقبس كهرباء خلف مكان التلفاز',
      note: 'يبدو ظاهرًا في إحدى الصور، تأكد منه قبل نقل وحدة التلفاز',
      confidence: 'low' as const,
    },
    {
      id: 'det-crowd',
      label: 'ازدحام قرب المدخل',
      note: 'قطع قريبة من الباب تضيّق الممر',
      confidence: 'low' as const,
    },
  ];

  const questions: Understanding['questions'] = [];
  body.furniture
    .filter((f) => f.dimsUnknown)
    .forEach((f) =>
      questions.push({ id: `q-width-${f.id}`, text: `كم عرض «${f.label}» تقريبًا؟`, kind: 'number', unit: 'سم' }),
    );
  if (!body.room.openings.some((o) => o.kind === 'window')) {
    questions.push({ id: 'q-window', text: 'لم تُدخل نوافذ. هل في الغرفة نافذة؟', kind: 'choice', options: ['لا توجد نافذة', 'نعم، سأضيفها لاحقًا'] });
  }

  const sofa = body.furniture.find((f) => f.type === 'sofa');
  const summary =
    `غرفة مستطيلة ${body.room.lengthCm}×${body.room.widthCm} سم، فيها ${body.furniture.length} قطع حالية` +
    `${sofa ? ' أهمها الكنبة' : ''}. هدفك: ${GOAL_LABELS[body.goal]}.`;

  return { analysisId, summary, detectedItems: detected, questions };
}

// ---------- layout helpers ----------

function size(f: ExistingFurniture): { w: number; d: number; approx: boolean } {
  const [dw, dd] = DEFAULT_SIZE[f.type];
  return {
    w: f.widthCm ?? dw,
    d: f.depthCm ?? dd,
    approx: f.dimsUnknown || f.widthCm == null || f.depthCm == null,
  };
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

function fit(item: PlanItem, L: number, W: number): PlanItem {
  return { ...item, xCm: clamp(item.xCm, 0, Math.max(0, L - item.widthCm)), yCm: clamp(item.yCm, 0, Math.max(0, W - item.depthCm)) };
}

function doorsOn(openings: Opening[], wall: Wall) {
  return openings.filter((o) => o.kind === 'door' && o.wall === wall).length;
}

function currentLayout(req: RoomRequest): PlanItem[] {
  const { lengthCm: L, widthCm: W } = req.room;
  let topX = 20;
  return req.furniture.map((f) => {
    const s = size(f);
    let item: PlanItem;
    switch (f.type) {
      case 'sofa': // against the left wall, rotated
        item = { id: f.id, label: f.label, kind: 'kept', xCm: 5, yCm: (W - s.w) / 2, widthCm: s.d, depthCm: s.w, approximate: s.approx };
        break;
      case 'tv_unit':
        item = { id: f.id, label: f.label, kind: 'kept', xCm: L - s.d - 5, yCm: (W - s.w) / 2, widthCm: s.d, depthCm: s.w, approximate: s.approx };
        break;
      case 'coffee_table':
        item = { id: f.id, label: f.label, kind: 'kept', xCm: L * 0.3, yCm: W * 0.55, widthCm: s.w, depthCm: s.d, approximate: s.approx };
        break;
      case 'rug':
        item = { id: f.id, label: f.label, kind: 'kept', xCm: (L - s.w) / 2, yCm: (W - s.d) / 2, widthCm: s.w, depthCm: s.d, approximate: s.approx };
        break;
      default:
        item = { id: f.id, label: f.label, kind: 'kept', xCm: topX, yCm: W - s.d - 15, widthCm: s.w, depthCm: s.d, approximate: s.approx };
        topX += s.w + 15;
    }
    return fit(item, L, W);
  });
}

function proposedLayout(req: RoomRequest, newProducts: Product[]): PlanItem[] {
  const { lengthCm: L, widthCm: W } = req.room;
  const sofaOnTop = doorsOn(req.room.openings, 'bottom') > doorsOn(req.room.openings, 'top');
  const items: PlanItem[] = [];
  const keep = req.furniture.filter((f) => f.decision !== 'replace');

  // seating wall and TV wall face each other
  const sofa = keep.find((f) => f.type === 'sofa');
  const sofaProduct = newProducts.find((p) => p.category === 'كنب');
  const sofaW = sofa ? size(sofa).w : sofaProduct?.widthCm ?? 0;
  const sofaD = sofa ? size(sofa).d : sofaProduct?.depthCm ?? 0;
  const sofaY = sofaOnTop ? 10 : W - sofaD - 10;
  const tvY = (d: number) => (sofaOnTop ? W - d - 5 : 5);

  if (sofa) {
    const s = size(sofa);
    items.push({ id: sofa.id, label: sofa.label, kind: 'moved', xCm: (L - s.w) / 2, yCm: sofaY, widthCm: s.w, depthCm: s.d, approximate: s.approx });
  } else if (sofaProduct) {
    items.push({ id: `new-${sofaProduct.id}`, label: sofaProduct.name, kind: 'new', xCm: (L - sofaW) / 2, yCm: sofaY, widthCm: sofaW, depthCm: sofaD, approximate: false, productId: sofaProduct.id });
  }

  // coffee table 45 cm in front of the sofa
  const table = keep.find((f) => f.type === 'coffee_table');
  const tableProduct = newProducts.find((p) => p.category === 'طاولات');
  const t = table ? size(table) : tableProduct ? { w: tableProduct.widthCm, d: tableProduct.depthCm, approx: false } : null;
  let tableBox = { x: L / 2, y: W / 2, w: 0, d: 0 };
  if (t) {
    const y = sofaOnTop ? sofaY + sofaD + 45 : sofaY - 45 - t.d;
    tableBox = { x: (L - t.w) / 2, y, w: t.w, d: t.d };
    items.push(
      table
        ? { id: table.id, label: table.label, kind: 'moved', xCm: tableBox.x, yCm: y, widthCm: t.w, depthCm: t.d, approximate: t.approx }
        : { id: `new-${tableProduct!.id}`, label: tableProduct!.name, kind: 'new', xCm: tableBox.x, yCm: y, widthCm: t.w, depthCm: t.d, approximate: false, productId: tableProduct!.id },
    );
  }

  // TV unit on the opposite wall
  const tv = keep.find((f) => f.type === 'tv_unit');
  const tvProduct = newProducts.find((p) => p.category === 'وحدات تلفاز');
  if (tv) {
    const s = size(tv);
    items.push({ id: tv.id, label: tv.label, kind: 'moved', xCm: (L - s.w) / 2, yCm: tvY(s.d), widthCm: s.w, depthCm: s.d, approximate: s.approx });
  } else if (tvProduct) {
    items.push({ id: `new-${tvProduct.id}`, label: tvProduct.name, kind: 'new', xCm: (L - tvProduct.widthCm) / 2, yCm: tvY(tvProduct.depthCm), widthCm: tvProduct.widthCm, depthCm: tvProduct.depthCm, approximate: false, productId: tvProduct.id });
  }

  // armchairs and seats on both sides of the table
  const seats = [
    ...keep.filter((f) => f.type === 'armchair').map((f) => ({ id: f.id, label: f.label, ...size(f), kind: 'moved' as const, productId: undefined as string | undefined })),
    ...newProducts.filter((p) => p.category === 'مقاعد').map((p) => ({ id: `new-${p.id}`, label: p.name, w: p.widthCm, d: p.depthCm, approx: false, kind: 'new' as const, productId: p.id as string | undefined })),
  ];
  seats.forEach((s, i) => {
    const leftSide = i % 2 === 0;
    const row = Math.floor(i / 2);
    const x = leftSide ? tableBox.x - 40 - s.w : tableBox.x + tableBox.w + 40;
    const y = tableBox.y + tableBox.d / 2 - s.d / 2 + (row ? (sofaOnTop ? 1 : -1) * (s.d + 20) : 0);
    items.push({ id: s.id, label: s.label, kind: s.kind, xCm: x, yCm: y, widthCm: s.w, depthCm: s.d, approximate: s.approx, productId: s.productId });
  });

  // storage pieces along the left wall, rotated
  let leftY = 30;
  const storage = [
    ...keep.filter((f) => ['cabinet', 'bookshelf', 'side_table', 'dining_table', 'other'].includes(f.type)).map((f) => ({ id: f.id, label: f.label, ...size(f), kind: 'moved' as const, productId: undefined as string | undefined })),
    ...newProducts.filter((p) => p.category === 'تخزين').map((p) => ({ id: `new-${p.id}`, label: p.name, w: p.widthCm, d: p.depthCm, approx: false, kind: 'new' as const, productId: p.id as string | undefined })),
  ];
  storage.forEach((s) => {
    items.push({ id: s.id, label: s.label, kind: s.kind, xCm: 5, yCm: leftY, widthCm: s.d, depthCm: s.w, approximate: s.approx, productId: s.productId });
    leftY += s.w + 20;
  });

  // rug under the seating area
  const rug = keep.find((f) => f.type === 'rug');
  const rugProduct = newProducts.find((p) => p.category === 'فرش منزلي');
  const r = rug ? size(rug) : rugProduct ? { w: rugProduct.widthCm, d: rugProduct.depthCm, approx: false } : null;
  if (r) {
    const y = tableBox.y + tableBox.d / 2 - r.d / 2;
    items.unshift(
      rug
        ? { id: rug.id, label: rug.label, kind: 'moved', xCm: (L - r.w) / 2, yCm: y, widthCm: r.w, depthCm: r.d, approximate: r.approx }
        : { id: `new-${rugProduct!.id}`, label: rugProduct!.name, kind: 'new', xCm: (L - r.w) / 2, yCm: y, widthCm: r.w, depthCm: r.d, approximate: false, productId: rugProduct!.id },
    );
  }

  return items.map((i) => fit(i, L, W));
}

function pickProducts(req: RoomRequest): ProductSuggestion[] {
  const L = req.room.lengthCm;
  const budget = req.preferences.noBudget ? Infinity : req.preferences.budgetMaxIls ?? Infinity;
  const replacing = new Set(req.furniture.filter((f) => f.decision === 'replace').map((f) => f.type));
  const has = (t: FurnitureType) => req.furniture.some((f) => f.type === t && f.decision !== 'replace');
  const avoid = req.preferences.avoid.trim();

  const wanted: { id: string; reason: string }[] = [];
  if (replacing.has('sofa') || !has('sofa')) wanted.push({ id: 'p-lina', reason: 'بديل للكنبة بعمق أقل يترك ممرًا أوسع أمامها' });
  if (req.goal === 'more_space' || replacing.has('coffee_table')) wanted.push({ id: 'p-duo', reason: 'طاولتان تتداخلان وقت عدم الاستخدام فتوفّران مساحة الحركة' });
  if (req.goal === 'more_seating' || req.goal === 'family_guests') {
    wanted.push({ id: 'p-nour', reason: 'مقعد إضافي صغير الحجم بجانب الطاولة دون أن يسد الممر' });
    wanted.push({ id: 'p-puff', reason: 'مقعد للضيوف يُستخدم أيضًا كمكان تخزين' });
  }
  if (req.goal === 'tv_focus' || replacing.has('tv_unit')) wanted.push({ id: 'p-sama', reason: 'وحدة معلّقة بعمق 35 سم تجعل التلفاز محور الجلسة وتحرر الأرض' });
  if (req.goal === 'reading_storage') wanted.push({ id: 'p-raf', reason: 'رف ضيق بعمق 30 سم يضيف تخزينًا دون أن يأخذ من الممر' });
  if (!has('rug')) wanted.push({ id: 'p-carpet', reason: 'سجادة تحدد منطقة الجلسة وتربط القطع ببعضها' });
  if (req.usage.hasKids) wanted.push({ id: 'p-puff', reason: 'قطعة ناعمة بلا زوايا حادة مناسبة لوجود أطفال' });

  const seen = new Set<string>();
  return wanted
    .filter((w) => (seen.has(w.id) ? false : (seen.add(w.id), true)))
    .map((w) => ({ w, product: DEMO_CATALOG.find((p) => p.id === w.id)! }))
    .filter(({ product }) => product.availability !== 'out_of_stock' && product.priceIls <= budget && !(avoid && product.name.includes(avoid)))
    .map(({ w, product }) => {
      const free = L - product.widthCm;
      const fits = free >= 60;
      return {
        product,
        reason: w.reason,
        fits,
        fitNote: fits
          ? `عرضها ${product.widthCm} سم، ويبقى ${Math.round(free)} سم من طول الجدار`
          : `عرضها ${product.widthCm} سم وقد تكون كبيرة على جدار طوله ${L} سم`,
      };
    });
}

/** Counts pieces that sit inside a door's swing area. */
function blockedDoors(plan: Plan) {
  const L = plan.lengthCm;
  const W = plan.widthCm;
  const zones = plan.openings
    .filter((o) => o.kind === 'door')
    .map((o) => {
      const r = o.widthCm;
      switch (o.wall) {
        case 'top': return { x: o.offsetCm, y: 0, w: r, d: r };
        case 'bottom': return { x: o.offsetCm, y: W - r, w: r, d: r };
        case 'left': return { x: 0, y: o.offsetCm, w: r, d: r };
        case 'right': return { x: L - r, y: o.offsetCm, w: r, d: r };
      }
    });
  return plan.items.filter(
    (i) => !/سجاد/.test(i.label) && zones.some((z) => i.xCm < z.x + z.w && i.xCm + i.widthCm > z.x && i.yCm < z.y + z.d && i.yCm + i.depthCm > z.y),
  ).length;
}

function seatsCount(items: PlanItem[]) {
  return items.reduce((n, i) => n + (/كنب/.test(i.label) ? 3 : /كرسي|مقعد|بف/.test(i.label) ? 1 : 0), 0);
}

const doorText = (n: number) => (n === 0 ? 'حر' : n === 1 ? 'قطعة تعيق الباب' : `${n} قطع تعيق الباب`);

export async function confirmAnalysis(analysisId: string, body: ConfirmRequest): Promise<RoomResult> {
  await wait(2200);
  const req = store.get(analysisId);
  if (!req) throw new Error('لم يتم العثور على التحليل، أعد المحاولة');

  // apply answered widths
  body.answers.forEach((a) => {
    const m = a.questionId.match(/^q-width-(.+)$/);
    const n = Number(a.value);
    if (m && n > 0) {
      const f = req.furniture.find((x) => x.id === m[1]);
      if (f) {
        f.widthCm = n;
        f.dimsUnknown = false;
      }
    }
  });

  const { lengthCm: L, widthCm: W, openings } = req.room;
  const suggestions = pickProducts(req);
  const current: Plan = { lengthCm: L, widthCm: W, openings, items: currentLayout(req) };
  const proposed: Plan = { lengthCm: L, widthCm: W, openings, items: proposedLayout(req, suggestions.filter((s) => s.fits).map((s) => s.product)) };

  const removed = req.furniture.filter((f) => f.decision === 'replace');
  const unknown = req.furniture.filter((f) => f.dimsUnknown);
  const rejected = body.confirmations.filter((c) => c.status === 'rejected').length;

  const warnings: RoomResult['warnings'] = [
    { id: 'w-illustrative', level: 'info', text: 'المخطط توضيحي وليس تصميمًا هندسيًا معتمدًا. راجع القياسات قبل الشراء.' },
  ];
  if (unknown.length) warnings.push({ id: 'w-dims', level: 'warn', text: `أبعاد ${unknown.map((u) => `«${u.label}»`).join('، ')} تقريبية، فمكانها في المخطط تقريبي أيضًا.` });
  if (rejected) warnings.push({ id: 'w-rejected', level: 'info', text: 'تم تجاهل العناصر التي رفضتها من الصور.' });
  if (req.room.heightCm == null) warnings.push({ id: 'w-height', level: 'info', text: 'لم تُدخل ارتفاع الغرفة، فلم نقترح قطعًا عالية مثل خزائن الحائط.' });

  return {
    analysisId,
    problemSummary: `الكنبة والقطع الكبيرة موزعة على أكثر من جدار، فالممر من الباب ضيق ومنطقة الجلوس غير واضحة. هدفك «${GOAL_LABELS[req.goal]}» يحتاج جلسة متقابلة وممرًا حرًا.`,
    recommendations: [
      { id: 'r1', title: 'اجعل الكنبة مقابل التلفاز', detail: 'ضعها على الجدار البعيد عن الباب، فتصبح الجلسة متقابلة ويبقى المدخل حرًا.' },
      { id: 'r2', title: 'اترك 45 سم أمام الكنبة', detail: 'هذه المسافة بين الكنبة والطاولة تكفي للمرور والجلوس براحة.' },
      { id: 'r3', title: 'انقل التخزين إلى جدار واحد', detail: 'جمع الخزائن والرفوف على الجدار الجانبي يحرر الوسط للحركة.' },
      ...(removed.length
        ? [{ id: 'r4', title: 'استبدل القطع التي اخترتها', detail: `اقترحنا بدائل لـ ${removed.map((r) => `«${r.label}»`).join('، ')} بأبعاد تناسب المساحة.` }]
        : []),
    ],
    currentPlan: current,
    proposedPlan: proposed,
    comparison: [
      { label: 'مساحة فتح الباب', current: doorText(blockedDoors(current)), proposed: doorText(blockedDoors(proposed)) },
      { label: 'عدد المقاعد', current: `${seatsCount(current.items)}`, proposed: `${seatsCount(proposed.items)}` },
      { label: 'المسافة بين الكنبة والطاولة', current: 'غير منتظمة', proposed: '45 سم' },
    ],
    suggestions,
    warnings,
  };
}
