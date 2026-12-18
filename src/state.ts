import type { ExistingFurniture, FixedElement, Goal, Opening, Preferences, RoomRequest } from './api/types';

export interface LocalPhoto {
  id: string;
  file: File;
  url: string;
}

/** Everything the user fills in before sending. Numbers are kept as strings while typing. */
export interface Draft {
  photos: LocalPhoto[];
  room: {
    lengthCm: string;
    widthCm: string;
    heightCm: string;
    openings: Opening[];
    fixedElements: FixedElement[];
  };
  furniture: ExistingFurniture[];
  goal: Goal | null;
  usage: { hasKids: boolean; receivesGuests: boolean; keepWalkway: boolean; notes: string };
  preferences: Omit<Preferences, 'budgetMaxIls'> & { budgetMaxIls: string };
}

export const uid = () => Math.random().toString(36).slice(2, 9);

export const emptyDraft = (): Draft => ({
  photos: [],
  room: { lengthCm: '', widthCm: '', heightCm: '', openings: [], fixedElements: [] },
  furniture: [],
  goal: null,
  usage: { hasKids: false, receivesGuests: false, keepWalkway: true, notes: '' },
  preferences: { budgetMaxIls: '', noBudget: false, odaOnly: true, styles: [], colors: [], avoid: '' },
});

export const STEPS = ['الصور', 'الغرفة', 'الأثاث', 'الهدف', 'التفضيلات', 'المراجعة'] as const;

const num = (s: string) => (s.trim() === '' ? NaN : Number(s));

/** Returns a map of field -> error message for the given step (empty when valid). */
export function validateStep(step: number, d: Draft): Record<string, string> {
  const e: Record<string, string> = {};
  if (step === 0 && d.photos.length < 1) e.photos = 'أضف صورة واحدة على الأقل للغرفة';
  if (step === 1) {
    const L = num(d.room.lengthCm);
    const W = num(d.room.widthCm);
    if (!(L >= 150 && L <= 2000)) e.lengthCm = 'أدخل طولًا بين 150 و2000 سم';
    if (!(W >= 150 && W <= 2000)) e.widthCm = 'أدخل عرضًا بين 150 و2000 سم';
    if (d.room.heightCm && !(num(d.room.heightCm) >= 200 && num(d.room.heightCm) <= 600)) e.heightCm = 'الارتفاع بين 200 و600 سم';
    if (!d.room.openings.some((o) => o.kind === 'door')) e.openings = 'أضف باب الغرفة على الأقل';
    d.room.openings.forEach((o) => {
      const wallLen = o.wall === 'top' || o.wall === 'bottom' ? L : W;
      if (!(o.widthCm > 0)) e[`op-${o.id}`] = 'أدخل عرض الفتحة';
      else if (wallLen && o.offsetCm + o.widthCm > wallLen) e[`op-${o.id}`] = 'الفتحة تتجاوز طول الجدار';
    });
  }
  if (step === 2) {
    d.furniture.forEach((f) => {
      if (!f.label.trim()) e[`f-${f.id}`] = 'اكتب اسمًا للقطعة';
      else if (!f.dimsUnknown && !(Number(f.widthCm) > 0 && Number(f.depthCm) > 0)) e[`f-${f.id}`] = 'أدخل العرض والعمق أو اختر «لا أعرف الأبعاد»';
    });
  }
  if (step === 3 && !d.goal) e.goal = 'اختر هدفًا رئيسيًا';
  if (step === 4 && !d.preferences.noBudget && !(num(d.preferences.budgetMaxIls) > 0)) e.budget = 'أدخل ميزانية تقريبية أو اختر «لا أريد تحديد ميزانية»';
  return e;
}

export function toRequest(d: Draft, photoIds: string[]): RoomRequest {
  return {
    photoIds,
    room: {
      shape: 'rectangle',
      lengthCm: Number(d.room.lengthCm),
      widthCm: Number(d.room.widthCm),
      heightCm: d.room.heightCm ? Number(d.room.heightCm) : null,
      openings: d.room.openings,
      fixedElements: d.room.fixedElements.filter((f) => f.label.trim()),
    },
    furniture: d.furniture.map((f) => ({
      ...f,
      widthCm: f.dimsUnknown ? null : f.widthCm,
      depthCm: f.dimsUnknown ? null : f.depthCm,
    })),
    goal: d.goal!,
    usage: d.usage,
    preferences: {
      ...d.preferences,
      budgetMaxIls: d.preferences.noBudget ? null : Number(d.preferences.budgetMaxIls),
    },
  };
}
