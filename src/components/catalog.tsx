import { useEffect, useState } from 'react';
import type { Availability, CatalogProduct } from '../api/types';
import { discountPercent } from '../catalog/utils';
import { AVAILABILITY_LABELS, formatIls } from '../labels';
import { FurnitureGlyph, IconAlert } from './icons';

const AVAILABILITY_TAG: Record<Availability, string> = {
  in_stock: 'tag-green',
  made_to_order: 'tag-soft-yellow',
  out_of_stock: 'tag-red',
};

export function AvailabilityTag({ value }: { value: Availability }) {
  return <span className={`tag ${AVAILABILITY_TAG[value] ?? 'tag-grey'}`}>{AVAILABILITY_LABELS[value] ?? value}</span>;
}

/** Product photo, or a furniture illustration when there is no photo or it fails to load. */
export function ProductImage({ src, alt, glyph, size = 96 }: { src: string | null; alt: string; glyph: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (!src || failed) {
    return (
      <span className="glyph" {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}>
        <FurnitureGlyph type={glyph} size={size} />
      </span>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />;
}

export function DiscountBadge({ price, oldPrice }: { price: number; oldPrice: number | null }) {
  const pct = discountPercent(price, oldPrice);
  if (!pct) return null;
  return <span className="tag discount-badge">خصم <bdi dir="ltr">{pct}%</bdi></span>;
}

export function PriceBlock({ price, oldPrice, large }: { price: number; oldPrice: number | null; large?: boolean }) {
  return (
    <div className={large ? 'price-block large' : 'price-block'}>
      <span className="price">{formatIls(price)}</span>
      {oldPrice != null && oldPrice > price && (
        <span className="old-price">
          <span className="sr-only">السعر السابق </span>
          {formatIls(oldPrice)}
        </span>
      )}
    </div>
  );
}

export function CatalogProductCard({ product: p, glyph, onOpen }: { product: CatalogProduct; glyph: string; onOpen: () => void }) {
  return (
    <article className="product catalog">
      <div className="img">
        <ProductImage src={p.imageUrl} alt="" glyph={glyph} />
        <span className="fit"><DiscountBadge price={p.priceIls} oldPrice={p.oldPriceIls} /></span>
      </div>
      <div className="body">
        {/* the button's ::after covers the whole card, so the entire card opens the details */}
        <h3 className="name">
          <button type="button" className="product-link" onClick={onOpen}>{p.name}</button>
        </h3>
        <PriceBlock price={p.priceIls} oldPrice={p.oldPriceIls} />
        <AvailabilityTag value={p.availability} />
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="product" aria-hidden>
      <div className="img skeleton" style={{ borderRadius: 0 }} />
      <div className="body">
        <span className="skeleton line" style={{ width: '85%', height: 14 }} />
        <span className="skeleton line" style={{ width: '60%', height: 14 }} />
        <span className="skeleton line" style={{ width: '55%', height: 18 }} />
        <span className="skeleton line" style={{ width: '45%' }} />
      </div>
    </div>
  );
}

export function LoadError({ message, onRetry, compact }: { message: string; onRetry: () => void; compact?: boolean }) {
  return (
    <div className={compact ? 'load-error compact' : 'load-error'} role="alert">
      <IconAlert size={compact ? 20 : 36} color="#d93636" />
      <p>{message}</p>
      <button type="button" className="btn btn-sm btn-primary" style={{ flex: 'none' }} onClick={onRetry}>
        إعادة المحاولة
      </button>
    </div>
  );
}
