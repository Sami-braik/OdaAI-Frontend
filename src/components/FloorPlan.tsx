import type { Opening, Plan, PlanItem, PlanItemKind } from '../api/types';

const KIND_STYLE: Record<PlanItemKind, { fill: string; stroke: string }> = {
  kept: { fill: '#e4e7eb', stroke: '#7a838d' },
  moved: { fill: '#dbe9f7', stroke: '#0560af' },
  new: { fill: '#fff1cc', stroke: '#ffb400' },
  removed: { fill: '#ffeaea', stroke: '#ff6b6b' },
};

export const KIND_LABELS: Record<PlanItemKind, string> = {
  kept: 'قطعة حالية',
  moved: 'قطعة حالية بمكان جديد',
  new: 'منتج مقترح من أوضة',
  removed: 'قطعة للاستبدال',
};

function openingSegment(o: Opening, L: number, W: number) {
  switch (o.wall) {
    case 'top':
      return { x1: o.offsetCm, y1: 0, x2: o.offsetCm + o.widthCm, y2: 0, nx: 0, ny: 1 };
    case 'bottom':
      return { x1: o.offsetCm, y1: W, x2: o.offsetCm + o.widthCm, y2: W, nx: 0, ny: -1 };
    case 'left':
      return { x1: 0, y1: o.offsetCm, x2: 0, y2: o.offsetCm + o.widthCm, nx: 1, ny: 0 };
    case 'right':
      return { x1: L, y1: o.offsetCm, x2: L, y2: o.offsetCm + o.widthCm, nx: -1, ny: 0 };
  }
}

function isRug(i: PlanItem) {
  return /سجاد/.test(i.label);
}

export function FloorPlan({
  plan,
  selectedId,
  onSelect,
  showItems = true,
  ariaLabel,
}: {
  plan: Plan;
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  showItems?: boolean;
  ariaLabel: string;
}) {
  const L = Math.max(plan.lengthCm, 50);
  const W = Math.max(plan.widthCm, 50);
  const big = Math.max(L, W);
  const pad = big * 0.09;
  const wallT = big / 70;
  const fs = big / 26;

  const items = [...plan.items].sort((a, b) => Number(isRug(b)) - Number(isRug(a)));

  return (
    <svg
      className="plan-svg"
      viewBox={`${-pad} ${-pad} ${L + pad * 2} ${W + pad * 2}`}
      role="img"
      aria-label={ariaLabel}
      direction="rtl"
      onClick={() => onSelect?.(null)}
    >
      <defs>
        <pattern id="floor" width={big / 14} height={big / 14} patternUnits="userSpaceOnUse">
          <rect width={big / 14} height={big / 14} fill="#fbfaf7" />
          <path d={`M0 ${big / 14}H${big / 14}`} stroke="#efeae1" strokeWidth={big / 500} />
        </pattern>
      </defs>

      {/* floor + walls */}
      <rect x={0} y={0} width={L} height={W} fill="url(#floor)" />
      <rect x={0} y={0} width={L} height={W} fill="none" stroke="#2b2b2b" strokeWidth={wallT} />

      {/* room dimensions */}
      <text x={L / 2} y={-pad * 0.35} fontSize={fs * 0.9} textAnchor="middle" fill="#6b6b6b">{`${plan.lengthCm} سم`}</text>
      <text x={-pad * 0.4} y={W / 2} fontSize={fs * 0.9} textAnchor="middle" fill="#6b6b6b" transform={`rotate(-90 ${-pad * 0.4} ${W / 2})`}>{`${plan.widthCm} سم`}</text>

      {/* items */}
      {showItems &&
        items.map((i) => {
          const s = KIND_STYLE[i.kind];
          const selected = i.id === selectedId;
          const rug = isRug(i);
          const label = i.label.length > 16 ? `${i.label.slice(0, 15)}…` : i.label;
          const labelFs = Math.min(fs * 0.85, (i.widthCm / Math.max(label.length, 4)) * 1.7, i.depthCm * 0.45);
          return (
            <g
              key={i.id}
              onClick={(e) => {
                e.stopPropagation();
                onSelect?.(i.id);
              }}
              style={{ cursor: onSelect ? 'pointer' : 'default' }}
              role={onSelect ? 'button' : undefined}
              aria-label={`${i.label}، ${i.widthCm}×${i.depthCm} سم`}
            >
              <rect
                x={i.xCm}
                y={i.yCm}
                width={i.widthCm}
                height={i.depthCm}
                rx={big / 160}
                fill={s.fill}
                fillOpacity={rug ? 0.55 : 1}
                stroke={selected ? '#111' : s.stroke}
                strokeWidth={selected ? big / 140 : big / 260}
                strokeDasharray={i.approximate ? `${big / 90} ${big / 140}` : undefined}
              />
              {!rug && labelFs > big / 70 && (
                <text x={i.xCm + i.widthCm / 2} y={i.yCm + i.depthCm / 2} fontSize={labelFs} textAnchor="middle" dominantBaseline="central" fill="#1d1d1d" fontWeight={600} pointerEvents="none">
                  {label}
                </text>
              )}
            </g>
          );
        })}

      {/* doors and windows on top of walls */}
      {plan.openings.map((o) => {
        const seg = openingSegment(o, L, W);
        const gap = <line key="gap" x1={seg.x1} y1={seg.y1} x2={seg.x2} y2={seg.y2} stroke="#fff" strokeWidth={wallT * 1.15} />;
        if (o.kind === 'window') {
          const off = wallT * 0.35;
          return (
            <g key={o.id}>
              {gap}
              <line x1={seg.x1 + seg.ny * off} y1={seg.y1 + seg.nx * off} x2={seg.x2 + seg.ny * off} y2={seg.y2 + seg.nx * off} stroke="#1aa3e0" strokeWidth={big / 300} />
              <line x1={seg.x1 - seg.ny * off} y1={seg.y1 - seg.nx * off} x2={seg.x2 - seg.ny * off} y2={seg.y2 - seg.nx * off} stroke="#1aa3e0" strokeWidth={big / 300} />
            </g>
          );
        }
        // door: hinge at the first point, leaf swings into the room
        const r = o.widthCm;
        const hx = seg.x1;
        const hy = seg.y1;
        const leafX = hx + seg.nx * r;
        const leafY = hy + seg.ny * r;
        // short arc from the open leaf to the far jamb; positive cross product = clockwise in SVG
        const cross = (leafX - hx) * (seg.y2 - hy) - (leafY - hy) * (seg.x2 - hx);
        const sweep = cross > 0 ? 1 : 0;
        return (
          <g key={o.id}>
            {gap}
            <line x1={hx} y1={hy} x2={leafX} y2={leafY} stroke="#b0773a" strokeWidth={big / 220} />
            <path d={`M ${leafX} ${leafY} A ${r} ${r} 0 0 ${sweep} ${seg.x2} ${seg.y2}`} fill="none" stroke="#b0773a" strokeWidth={big / 400} strokeDasharray={`${big / 120} ${big / 160}`} />
          </g>
        );
      })}
    </svg>
  );
}

export function PlanLegend({ kinds }: { kinds: PlanItemKind[] }) {
  return (
    <div className="legend">
      {kinds.map((k) => (
        <span key={k}>
          <i style={{ background: KIND_STYLE[k].fill, borderColor: KIND_STYLE[k].stroke }} />
          {KIND_LABELS[k]}
        </span>
      ))}
      <span>
        <i style={{ background: '#fff', borderColor: '#7a838d', borderStyle: 'dashed' }} />
        أبعاد تقريبية
      </span>
      <span>
        <i style={{ background: '#fff', borderColor: '#1aa3e0' }} />
        نافذة
      </span>
      <span>
        <i style={{ background: '#fff', borderColor: '#b0773a' }} />
        باب
      </span>
    </div>
  );
}
