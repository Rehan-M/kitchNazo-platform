/**
 * Kitchen Vendor Agreement — formal terms kitchen owners must accept
 * during the initial kitchen application (before admin approval).
 */
export function KitchenVendorAgreementText() {
  return (
    <div className="space-y-6 text-sm leading-relaxed text-neutral-800">
      <header className="border-b border-neutral-200 pb-4">
        <h2 className="text-lg font-extrabold tracking-tight text-neutral-900">
          Kitchen Vendor Agreement
        </h2>
        <p className="mt-1 text-xs font-medium uppercase tracking-wide text-neutral-500">
          KitchNazo Platform · Binding Legal Terms
        </p>
      </header>

      <section>
        <p>
          This Kitchen Vendor Agreement (&quot;Agreement&quot;) is entered into between
          KitchNazo (&quot;Platform&quot;, &quot;we&quot;, &quot;us&quot;) and the kitchen owner or operator
          (&quot;Kitchen Owner&quot;, &quot;you&quot;) who lists food for sale through the Platform.
          By signing this Agreement, you acknowledge that you have read, understood,
          and agree to be bound by the following terms.
        </p>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-neutral-900">
          1. Insurance
        </h3>
        <p>
          The Kitchen Owner is solely responsible for obtaining and maintaining
          commercial liability insurance (and any other insurance) if required by
          local regulations, municipal by-laws, or applicable law in the jurisdiction
          where food is prepared or sold. KitchNazo does not provide insurance
          coverage for the Kitchen Owner&apos;s premises, employees, products, or
          operations, and does not verify or guarantee that any such insurance is
          in place.
        </p>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-neutral-900">
          2. Premises Liability
        </h3>
        <p>
          KitchNazo (the company and its management, officers, employees, agents,
          and affiliates) is strictly not liable for any incidents, accidents,
          slip-and-falls, fires, property damage, personal injury, or other damages
          occurring at the kitchen premises where food is prepared, stored, packaged,
          or handed off for pickup or delivery. The Kitchen Owner assumes full
          responsibility for the safety and condition of their premises and for
          compliance with all health, fire, building, and occupancy requirements.
        </p>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-neutral-900">
          3. Food Safety &amp; Lawsuits
        </h3>
        <p>
          KitchNazo will not be held responsible or liable for any lawsuits, claims,
          demands, or proceedings filed by consumers, customers, or delivery drivers
          regarding food-borne illnesses, allergic reactions, contamination, improper
          labeling, or any other food safety issues. The Kitchen Owner assumes full
          liability for the food they produce, including its ingredients, preparation,
          storage, packaging, and disclosures. The Kitchen Owner agrees to indemnify
          and hold harmless KitchNazo from any related claims, damages, costs, and
          legal fees.
        </p>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-neutral-900">
          4. Acknowledgement
        </h3>
        <p>
          By checking the acceptance box and selecting &quot;Sign &amp; Complete
          Onboarding,&quot; you confirm that you are authorized to bind the kitchen
          business to this Agreement and that you accept these terms as a condition
          of operating on the KitchNazo platform.
        </p>
      </section>
    </div>
  );
}
