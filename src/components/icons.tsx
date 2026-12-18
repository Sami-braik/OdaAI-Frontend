import type { SVGProps } from 'react';
import type { FurnitureType } from '../api/types';

type P = SVGProps<SVGSVGElement> & { size?: number };
const base = (size = 24): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
});

export const IconSearch = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>);
export const IconCamera = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" /><circle cx="12" cy="13.5" r="3.5" /></svg>);
export const IconImage = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-5-5L5 21" /></svg>);
export const IconHome = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M3 11 12 3l9 8" /><path d="M5 10v10h14V10" /><path d="M9.5 20v-5h5v5" /></svg>);
export const IconGrid = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></svg>);
export const IconPercent = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M19 5 5 19" /><circle cx="6.5" cy="6.5" r="2.5" /><circle cx="17.5" cy="17.5" r="2.5" /></svg>);
export const IconCart = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M2 3h3l2.5 12h11L21 7H6" /><circle cx="9" cy="19.5" r="1.5" /><circle cx="17" cy="19.5" r="1.5" /></svg>);
export const IconUser = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><circle cx="12" cy="8" r="4.5" /><path d="M3.5 21c1.5-4 4.7-6 8.5-6s7 2 8.5 6" /></svg>);
export const IconBack = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="m9 6 6 6-6 6" /></svg>);
export const IconChevron = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="m15 6-6 6 6 6" /></svg>);
export const IconClose = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>);
export const IconCheck = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="m5 12.5 4.5 4.5L19 7" /></svg>);
export const IconPlus = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M12 5v14M5 12h14" /></svg>);
export const IconTrash = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>);
export const IconInfo = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" /></svg>);
export const IconAlert = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M12 3 2 20h20L12 3Z" /><path d="M12 10v4M12 17v.5" /></svg>);
export const IconSparkle = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" /></svg>);
export const IconRuler = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><rect x="2" y="8" width="20" height="8" rx="1" /><path d="M6 8v3M10 8v4M14 8v3M18 8v4" /></svg>);
export const IconFilter = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></svg>);
export const IconEdit = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M4 20h4L19 9l-4-4L4 16v4Z" /><path d="m13.5 6.5 4 4" /></svg>);

/** Oda-style house mark with a sofa inside (used as the in-app logo spot). */
export function HouseMark({ color = 'var(--oda-blue)', accent = 'var(--oda-yellow)', size = 44 }: { color?: string; accent?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <path d="M6 30 32 6l26 24" fill="none" stroke={color} strokeWidth="6" strokeLinecap="square" />
      <path d="M14 27v20a10 10 0 0 0 10 10h16a10 10 0 0 0 10-10V27" fill="none" stroke={color} strokeWidth="6" />
      <rect x="23" y="29" width="18" height="10" rx="3" fill={accent} />
      <rect x="20" y="36" width="5" height="12" rx="2" fill={accent} />
      <rect x="39" y="36" width="5" height="12" rx="2" fill={accent} />
      <rect x="24" y="40" width="16" height="6" fill={accent} />
    </svg>
  );
}

/** Simple illustrations used when a product has no photo. */
export function FurnitureGlyph({ type, size = 96 }: { type: FurnitureType | string; size?: number }) {
  const c = '#8a7560';
  const fill = '#d8c8b4';
  const common = { width: size, height: size, viewBox: '0 0 100 100', 'aria-hidden': true } as const;
  switch (type) {
    case 'كنب':
    case 'sofa':
      return (<svg {...common}><rect x="14" y="34" width="72" height="26" rx="8" fill={fill} stroke={c} strokeWidth="2" /><rect x="8" y="46" width="14" height="24" rx="5" fill={fill} stroke={c} strokeWidth="2" /><rect x="78" y="46" width="14" height="24" rx="5" fill={fill} stroke={c} strokeWidth="2" /><rect x="20" y="54" width="60" height="16" rx="4" fill="#e7dccd" stroke={c} strokeWidth="2" /><path d="M16 70v8M84 70v8" stroke={c} strokeWidth="3" /></svg>);
    case 'مقاعد':
    case 'armchair':
      return (<svg {...common}><rect x="28" y="26" width="44" height="34" rx="10" fill="#8ea37a" stroke="#5c6e4c" strokeWidth="2" /><rect x="22" y="50" width="56" height="18" rx="6" fill="#a5b892" stroke="#5c6e4c" strokeWidth="2" /><path d="M30 68l-3 12M70 68l3 12" stroke="#5c6e4c" strokeWidth="3" /></svg>);
    case 'طاولات':
    case 'coffee_table':
      return (<svg {...common}><ellipse cx="44" cy="46" rx="30" ry="9" fill={fill} stroke={c} strokeWidth="2" /><path d="M24 50l-4 26M64 50l4 26" stroke={c} strokeWidth="3" /><ellipse cx="66" cy="60" rx="20" ry="6" fill="#efe6da" stroke={c} strokeWidth="2" /><path d="M52 63l-2 15M80 63l2 15" stroke={c} strokeWidth="3" /></svg>);
    case 'وحدات تلفاز':
    case 'tv_unit':
      return (<svg {...common}><rect x="22" y="18" width="56" height="34" rx="3" fill="#333" /><rect x="10" y="58" width="80" height="18" rx="3" fill={fill} stroke={c} strokeWidth="2" /><path d="M50 58v18M30 67h4M66 67h4" stroke={c} strokeWidth="2" /></svg>);
    case 'تخزين':
    case 'bookshelf':
    case 'cabinet':
      return (<svg {...common}><rect x="30" y="10" width="40" height="80" rx="2" fill={fill} stroke={c} strokeWidth="2" /><path d="M30 30h40M30 50h40M30 70h40" stroke={c} strokeWidth="2" /><rect x="36" y="20" width="5" height="10" fill="#0560af" /><rect x="43" y="22" width="5" height="8" fill="#ffb400" /><rect x="52" y="42" width="10" height="8" fill="#8ea37a" /></svg>);
    case 'فرش منزلي':
    case 'rug':
      return (<svg {...common}><rect x="14" y="26" width="72" height="48" rx="4" fill="#cfd6dc" stroke="#7d8a96" strokeWidth="2" /><rect x="22" y="34" width="56" height="32" rx="2" fill="none" stroke="#9aa6b1" strokeWidth="2" strokeDasharray="4 3" /></svg>);
    default:
      return (<svg {...common}><rect x="25" y="30" width="50" height="40" rx="6" fill={fill} stroke={c} strokeWidth="2" /></svg>);
  }
}
