import { resolveKitchenImageUrl } from '@/lib/public-kitchen-api';
import type { MenuItem } from '@/types/menu';
import Image from 'next/image';
import { Plus } from 'lucide-react';

const PLACEHOLDER_IMAGE =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80';

type DealCardProps = {
  item: MenuItem;
  badgeLabel?: string;
  onAdd?: (item: MenuItem) => void;
};

export function DealCard({ item, badgeLabel = 'Deal', onAdd }: DealCardProps) {
  const imageUrl = resolveKitchenImageUrl(item.imageUrl) ?? PLACEHOLDER_IMAGE;

  return (
    <article className="relative flex h-full w-56 shrink-0 flex-col overflow-hidden rounded-xl border-2 border-[#E85D04]/30 bg-white shadow-sm sm:w-60">
      <div className="relative h-[60%] min-h-[140px] bg-neutral-100">
        <Image
          src={imageUrl}
          alt={item.name}
          fill
          className="object-cover"
          sizes="240px"
          unoptimized={imageUrl.includes('localhost') || imageUrl.includes('127.0.0.1')}
        />
        <span className="absolute left-3 top-3 rounded-full bg-[#E85D04] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
          {badgeLabel}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex-1">
          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-[#1A1A1A]">
            {item.name}
          </h3>
          {item.description ? (
            <p className="mt-1 line-clamp-2 text-xs text-neutral-500">{item.description}</p>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-2">
          <p className="text-base font-extrabold text-[#E85D04]">${item.price.toFixed(2)}</p>
          <button
            type="button"
            onClick={() => onAdd?.(item)}
            className="inline-flex items-center gap-1 rounded-lg bg-[#1A1A1A] px-2.5 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
            aria-label={`Add ${item.name}`}
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
