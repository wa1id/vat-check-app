import type { Metadata } from "next";

import { LegalShell, Section, SUPPORT_EMAIL } from "../_components/legal-shell";

const LAST_UPDATED = "18 June 2026";

export const metadata: Metadata = {
  title: "Terms of Use · VAT Check EU",
  description: "The terms that govern your use of the VAT Check EU app.",
};

export default function TermsOfUsePage() {
  return (
    <LegalShell title="Terms of Use" lastUpdated={LAST_UPDATED}>
      <p>
        These Terms of Use (the &ldquo;Terms&rdquo;) govern your use of the VAT Check EU mobile
        application (the &ldquo;App&rdquo;). By downloading or using the App, you agree to these
        Terms. If you do not agree, please do not use the App.
      </p>

      <Section title="The service">
        <p>
          VAT Check EU lets you validate European Union VAT numbers against the European
          Commission&rsquo;s VIES service and view the results. The App is a tool for looking up
          publicly available VAT registration data; it is not legal, tax, or accounting advice.
        </p>
      </Section>

      <Section title="Accuracy of results">
        <p>
          Validation results, including company names and addresses, are supplied by EU member
          states through the VIES service. We do not generate, control, or guarantee this data and
          are not responsible for its accuracy, completeness, or availability. VIES may be
          temporarily unavailable or return incomplete results for reasons outside our control. You
          are responsible for how you use the results.
        </p>
      </Section>

      <Section title="Acceptable use">
        <p>You agree not to:</p>
        <ul>
          <li>Use the App or our API for any unlawful purpose.</li>
          <li>
            Attempt to disrupt, overload, or reverse engineer the App, our API, or the underlying
            VIES service.
          </li>
          <li>
            Use automated means to submit excessive or abusive volumes of requests, or resell the
            service without our written permission.
          </li>
        </ul>
      </Section>

      <Section title="Subscriptions and payments">
        <ul>
          <li>
            The App offers a limited number of free lookups and a paid subscription that unlocks
            unlimited lookups. The applicable price and free allowance are shown in the App.
          </li>
          <li>
            Subscriptions are sold and billed through your Apple App Store account. Payment is
            charged at confirmation of purchase.
          </li>
          <li>
            Subscriptions renew automatically unless cancelled at least 24 hours before the end of
            the current period. You can manage or cancel your subscription in your App Store account
            settings.
          </li>
          <li>
            Except where required by law, payments are non-refundable. Refund requests are handled
            by Apple under its standard policies.
          </li>
        </ul>
      </Section>

      <Section title="Intellectual property">
        <p>
          The App, including its design, code, and branding, is owned by us and protected by
          applicable laws. These Terms do not grant you any rights to our trademarks or other
          intellectual property except the limited right to use the App as intended.
        </p>
      </Section>

      <Section title="Disclaimer of warranties">
        <p>
          The App is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without warranties
          of any kind, whether express or implied, including fitness for a particular purpose and
          non-infringement. We do not warrant that the App will be uninterrupted, error-free, or
          that results will meet your requirements.
        </p>
      </Section>

      <Section title="Limitation of liability">
        <p>
          To the maximum extent permitted by law, we will not be liable for any indirect,
          incidental, or consequential damages, or for any loss arising from your reliance on
          validation results or your inability to use the App.
        </p>
      </Section>

      <Section title="Changes to these Terms">
        <p>
          We may update these Terms from time to time. When we do, we will revise the &ldquo;Last
          updated&rdquo; date above. Continued use of the App after changes take effect constitutes
          acceptance of the updated Terms.
        </p>
      </Section>

      <Section title="Contact us">
        <p>
          If you have any questions about these Terms, email us at{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
      </Section>
    </LegalShell>
  );
}
