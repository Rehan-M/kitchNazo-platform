import Link from 'next/link';

export const ONTARIO_FOOD_HANDLER_URL =
  'https://www.ontario.ca/page/food-handler-training-and-certification';

/**
 * Highly visible prerequisite callout for merchant / kitchen-owner surfaces.
 */
export function HygieneSafetyPrerequisite() {
  return (
    <aside
      className="rounded-2xl border-2 border-[#E85D04]/40 bg-[#FFF1E8] p-5 sm:p-6"
      role="note"
      aria-label="Hygiene and safety prerequisite"
    >
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E85D04]">
        Hygiene &amp; Safety Prerequisite
      </p>
      <h2 className="mt-2 text-lg font-extrabold text-slate-900 sm:text-xl">
        Food handling certification is mandatory
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
        Home-based food preparation on KitchNazo requires a mandatory,
        government-approved food handling certificate{' '}
        <span className="font-semibold text-slate-900">
          prior to account approval
        </span>
        . Applications without proof of certification cannot be approved.
      </p>
      <p className="mt-4 text-sm leading-relaxed text-slate-700">
        Ontario Food Handler Training and Certification:{' '}
        <Link
          href={ONTARIO_FOOD_HANDLER_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#E85D04] underline decoration-[#E85D04]/40 underline-offset-2 transition-colors hover:text-[#c44e03]"
        >
          https://www.ontario.ca/page/food-handler-training-and-certification
        </Link>
      </p>
    </aside>
  );
}
