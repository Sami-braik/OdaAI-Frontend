import type { Availability, FurnitureDecision, FurnitureType, Goal, Style, Wall } from './api/types';

export const WALL_LABELS: Record<Wall, string> = {
  top: 'الجدار العلوي',
  bottom: 'الجدار السفلي',
  right: 'الجدار الأيمن',
  left: 'الجدار الأيسر',
};

export const FURNITURE_LABELS: Record<FurnitureType, string> = {
  sofa: 'كنبة',
  armchair: 'كرسي منفرد',
  coffee_table: 'طاولة وسط',
  side_table: 'طاولة جانبية',
  tv_unit: 'وحدة تلفاز',
  cabinet: 'خزانة',
  bookshelf: 'مكتبة',
  dining_table: 'طاولة سفرة',
  rug: 'سجادة',
  other: 'قطعة أخرى',
};

export const DECISION_LABELS: Record<FurnitureDecision, string> = {
  keep: 'أبقيها مكانها',
  move: 'ممكن نقلها',
  replace: 'مستعد لاستبدالها',
};

export const GOAL_LABELS: Record<Goal, string> = {
  more_space: 'مساحة أكبر للحركة',
  more_seating: 'أماكن جلوس أكثر',
  family_guests: 'غرفة للعائلة والضيوف',
  tv_focus: 'ترتيب الغرفة حول التلفاز',
  reading_storage: 'ركن للقراءة أو التخزين',
};

export const GOAL_HINTS: Record<Goal, string> = {
  more_space: 'ممرات أوسع وقطع أقل',
  more_seating: 'مقاعد إضافية بدون ازدحام',
  family_guests: 'جلسة متقابلة تتسع للجميع',
  tv_focus: 'الجلسة كلها مواجهة للشاشة',
  reading_storage: 'رفوف وزاوية هادئة',
};

export const STYLE_LABELS: Record<Style, string> = {
  modern: 'عصري',
  simple: 'بسيط',
  classic: 'كلاسيكي',
  warm: 'دافئ وخشبي',
};

export const AVAILABILITY_LABELS: Record<Availability, string> = {
  in_stock: 'متوفر في المخزون',
  made_to_order: 'يصنع على الطلب',
  out_of_stock: 'غير متوفر',
};

export const formatIls = (n: number) => `₪${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
