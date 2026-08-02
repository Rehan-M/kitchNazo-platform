import Link from 'next/link';

const LAST_UPDATED = 'August 1, 2026';

export default function PrivacyPolicyPage() {
  return (
    <main className="bg-[#FFF9F5]">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <header className="border-b border-[#F0E6DE] pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E85D04]">
            Legal
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1A1A1A] sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-neutral-500">
            Last updated: {LAST_UPDATED}
          </p>
          <p className="mt-5 text-base leading-relaxed text-neutral-700">
            This Privacy Policy explains how KitchNazo (&quot;KitchNazo&quot;,
            &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) collects, uses,
            shares, and protects personal information when you use our website,
            mobile applications, and related services (collectively, the
            &quot;Platform&quot;).
          </p>
        </header>

        <article className="mt-10 space-y-10 text-sm leading-relaxed text-neutral-700 sm:text-base">
          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-[#1A1A1A]">
              1. Introduction
            </h2>
            <p>
              KitchNazo operates a three-sided local food marketplace that
              connects:
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <span className="font-semibold text-neutral-900">
                  Customers
                </span>{' '}
                who browse menus and place orders for home-cooked meals;
              </li>
              <li>
                <span className="font-semibold text-neutral-900">
                  Kitchen Owners
                </span>{' '}
                who prepare and fulfill those orders from independent kitchens;
                and
              </li>
              <li>
                <span className="font-semibold text-neutral-900">
                  Delivery Drivers
                </span>{' '}
                who pick up orders from kitchens and deliver them to customers.
              </li>
            </ul>
            <p>
              Because fulfilling an order requires coordination among these
              parties, certain personal information must be shared between them
              as described in this Policy. By creating an account or using the
              Platform, you acknowledge that you have read and understood this
              Privacy Policy.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-[#1A1A1A]">
              2. Data We Collect
            </h2>
            <p>
              We collect information you provide directly, information generated
              through your use of the Platform, and information from service
              providers that help us operate (for example, authentication and
              payment processors).
            </p>

            <h3 className="pt-2 text-base font-bold text-[#1A1A1A]">
              2.1 Account and profile information
            </h3>
            <p>
              Depending on your role, this may include your name, email address,
              phone number, account credentials, profile photo, kitchen or
              business details, vehicle information (for drivers), and
              communications you send to us or through the Platform.
            </p>

            <h3 className="pt-2 text-base font-bold text-[#1A1A1A]">
              2.2 Physical addresses
            </h3>
            <p>
              We collect delivery and pickup addresses, kitchen operating
              addresses, and related location details needed to place, prepare,
              and fulfill orders.
            </p>

            <h3 className="pt-2 text-base font-bold text-[#1A1A1A]">
              2.3 GPS and location data
            </h3>
            <p>
              With your permission where required, we may collect precise or
              approximate location data from customers (for example, to show
              nearby kitchens and complete delivery) and from drivers (for
              example, to assign deliveries, estimate arrival times, and confirm
              pickup and drop-off). Location data may be collected while you are
              actively using relevant features of the Platform.
            </p>

            <h3 className="pt-2 text-base font-bold text-[#1A1A1A]">
              2.4 Order and transaction information
            </h3>
            <p>
              We collect order contents, special instructions, order status
              history, timestamps, and related fulfillment records.
            </p>

            <h3 className="pt-2 text-base font-bold text-[#1A1A1A]">
              2.5 Payment information
            </h3>
            <p>
              Payment card details and related billing information are typically
              processed by our third-party payment providers. We receive limited
              payment metadata (such as payment status, last four digits where
              applicable, and transaction identifiers) needed to confirm
              payments, issue refunds, and prevent fraud. We do not store full
              payment card numbers on KitchNazo servers when payments are
              handled by our payment partners.
            </p>

            <h3 className="pt-2 text-base font-bold text-[#1A1A1A]">
              2.6 Device and usage data
            </h3>
            <p>
              We may collect device type, browser information, IP address, app
              version, crash logs, and how you interact with the Platform in
              order to maintain security, improve performance, and diagnose
              issues.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-[#1A1A1A]">
              3. How We Use Your Data
            </h2>
            <p>We use personal information to:</p>
            <ul className="list-disc space-y-2 pl-5">
              <li>Create and manage accounts across customer, kitchen, and driver roles;</li>
              <li>Process, fulfill, and support orders and deliveries;</li>
              <li>Verify kitchen applications, certificates, and compliance materials;</li>
              <li>Communicate about orders, account updates, and support requests;</li>
              <li>Prevent fraud, abuse, and unauthorized access;</li>
              <li>Improve Platform reliability, safety, and user experience; and</li>
              <li>Comply with legal obligations and enforce our terms.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-[#1A1A1A]">
              4. Data Sharing Among Marketplace Participants
            </h2>
            <p>
              To complete an order, KitchNazo shares limited personal information
              between Customers, Kitchen Owners, and Delivery Drivers on a
              need-to-know basis. This sharing is essential to the operation of
              the marketplace.
            </p>

            <h3 className="pt-2 text-base font-bold text-[#1A1A1A]">
              4.1 What Kitchen Owners may receive
            </h3>
            <p>
              When you place an order, the fulfilling kitchen may see information
              reasonably necessary to prepare and hand off the order, including
              your name, order contents, special instructions, order timing, and
              whether the order is for pickup or delivery. Kitchens may also see
              limited contact details needed to resolve fulfillment issues.
            </p>

            <h3 className="pt-2 text-base font-bold text-[#1A1A1A]">
              4.2 What Delivery Drivers may receive
            </h3>
            <p>
              Assigned drivers may receive pickup details (kitchen name and
              pickup address), drop-off address, customer name, and customer
              phone number so they can complete delivery and contact the
              customer if needed (for example, for access instructions or
              delivery coordination). Drivers may also share or generate
              location updates related to active deliveries.
            </p>

            <h3 className="pt-2 text-base font-bold text-[#1A1A1A]">
              4.3 What Customers may receive
            </h3>
            <p>
              Customers may see kitchen names, menu and storefront information,
              approximate or relevant delivery timing, and limited driver or
              delivery status information needed to track an order.
            </p>

            <h3 className="pt-2 text-base font-bold text-[#1A1A1A]">
              4.4 Service providers and other disclosures
            </h3>
            <p>
              We may share information with trusted service providers who process
              data on our behalf (such as hosting, authentication, analytics,
              customer support, mapping/geocoding, and payment processing),
              subject to contractual and technical safeguards. We may also
              disclose information if required by law, to protect the rights,
              safety, or property of KitchNazo, our users, or the public, or in
              connection with a business transfer such as a merger or
              acquisition.
            </p>
            <p>
              We do not sell personal information as that term is commonly
              understood. We do not share customer, kitchen, or driver personal
              information with other marketplace participants beyond what is
              reasonably necessary to operate the Platform and fulfill orders,
              except as described in this Policy or with your direction.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-[#1A1A1A]">
              5. Data Retention &amp; Security
            </h2>
            <p>
              We retain personal information for as long as needed to provide the
              Platform, fulfill orders, resolve disputes, enforce our agreements,
              meet legal and accounting requirements, and maintain legitimate
              business records. Retention periods may vary by data type and role
              (for example, order history, compliance certificates, and account
              records).
            </p>
            <p>
              We implement administrative, technical, and organizational measures
              designed to protect personal information against unauthorized
              access, loss, misuse, or alteration. These may include access
              controls, encrypted connections, secure cloud storage, and staff
              access limited to what is needed for their role. No method of
              transmission or storage is completely secure, and we cannot
              guarantee absolute security.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-[#1A1A1A]">
              6. Your Rights
            </h2>
            <p>
              Subject to applicable law, you may have the right to:
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>Access the personal information we hold about you;</li>
              <li>Request correction of inaccurate or incomplete information;</li>
              <li>Request deletion of your personal information;</li>
              <li>Withdraw consent where processing is based on consent (such as certain location permissions); and</li>
              <li>Object to or request restriction of certain processing activities.</li>
            </ul>
            <p>
              To exercise these rights, contact us using the details below. We
              may need to verify your identity before fulfilling a request. Some
              information may be retained where we have a legal obligation or
              legitimate need to do so (for example, completed order records,
              fraud prevention, or dispute resolution).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-[#1A1A1A]">
              7. Children&apos;s Privacy
            </h2>
            <p>
              The Platform is not directed to children under the age of 13 (or
              the equivalent minimum age in your jurisdiction), and we do not
              knowingly collect personal information from children. If you
              believe a child has provided us with personal information, please
              contact us so we can take appropriate action.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-[#1A1A1A]">
              8. Changes to This Policy
            </h2>
            <p>
              We may update this Privacy Policy from time to time. When we do,
              we will revise the &quot;Last updated&quot; date above and, where
              appropriate, provide additional notice. Continued use of the
              Platform after an update becomes effective constitutes acceptance
              of the revised Policy.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-[#1A1A1A]">
              9. Contact Us
            </h2>
            <p>
              If you have questions about this Privacy Policy or wish to submit a
              privacy request, please contact us through our{' '}
              <Link
                href="/contact"
                className="font-semibold text-[#E85D04] underline decoration-[#E85D04]/40 underline-offset-2 hover:text-[#c44e03]"
              >
                Contact
              </Link>{' '}
              page or by emailing the KitchNazo support team associated with your
              account type (customer, kitchen owner, or driver).
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
