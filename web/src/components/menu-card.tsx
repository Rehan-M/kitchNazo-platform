import { resolveKitchenImageUrl } from '@/lib/public-kitchen-api';
import type { MenuItem } from '@/types/menu';
import Image from 'next/image';
import { Plus } from 'lucide-react';

const PLACEHOLDER_IMAGE =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80';

type MenuCardProps = {
  item: MenuItem;
  onAdd?: (item: MenuItem) => void;
};

export function MenuCard({ item, onAdd }: MenuCardProps) {
  const imageUrl = resolveKitchenImageUrl(item.imageUrl) ?? PLACEHOLDER_IMAGE;

  return (
    <article className="flex h-full w-56 shrink-0 flex-col overflow-hidden rounded-xl border border-[#F0E6DE] bg-white shadow-sm sm:w-60">
      <div className="relative h-[60%] min-h-[140px] bg-neutral-100">
        <Image
          src={imageUrl}
          alt={item.name}
          fill
          className="object-cover"
          sizes="240px"
          unoptimized={imageUrl.includes('localhost') || imageUrl.includes('127.0.0.1')}
        />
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
          <p className="text-base font-extrabold text-emerald-700">
            ${item.price.toFixed(2)}
          </p>
          <button
            type="button"
            onClick={() => onAdd?.(item)}
            className="inline-flex items-center gap-1 rounded-lg bg-[#E85D04] px-2.5 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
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
