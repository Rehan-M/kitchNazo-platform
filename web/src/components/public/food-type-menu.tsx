'use client';

import { FOOD_TYPES } from '@/constants/kitchen-catalog';

type FoodTypeMenuProps = {
  selected: string;
  onSelect: (foodType: string) => void;
};

export function FoodTypeMenu({ selected, onSelect }: FoodTypeMenuProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">
            Cravings
          </p>
          <h2 className="text-xl font-extrabold text-[#1A1A1A] sm:text-2xl">
            Browse by food type
          </h2>
        </div>
      </div>

      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="flex min-w-max gap-3 pb-1 sm:flex-wrap sm:min-w-0">
          {FOOD_TYPES.map(({ name, icon }) => {
            const isActive = selected === name;

            return (
              <button
                key={name}
                type="button"
                onClick={() => onSelect(name)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-bold transition-all ${
                  isActive
                    ? 'border-[#E85D04] bg-[#E85D04] text-white shadow-md shadow-[#E85D04]/25'
                    : 'border-[#F0E6DE] bg-white text-neutral-700 hover:border-[#E85D04]/40 hover:bg-[#FFF0E6]'
                }`}
              >
                <span className="text-base" aria-hidden>
                  {icon}
                </span>
                {name}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
