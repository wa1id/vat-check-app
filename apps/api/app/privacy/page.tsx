import type { Metadata } from "next";

import { LegalShell, Section, SUPPORT_EMAIL } from "../_components/legal-shell";

const LAST_UPDATED = "22 December 2026";

export const metadata: Metadata = {
  title: "Privacy Policy · VAT Check EU",
  description: "How the VAT Check EU app collects, uses, and protects your data.",
};

export default function PrivacyPolicyPage() {
  return (
    <LegalShell title="Privacy Policy" lastUpdated={LAST_UPDATED}>
      <p>
        This Privacy Policy explains how VAT Check EU (the &ldquo;App&rdquo;, &ldquo;we&rdquo;,
        &ldquo;us&rdquo;) handles information when you use our mobile application to validate
        European Union VAT numbers. We have built the App to collect as little personal data as
        possible.
      </p>

      <Section title="Information we process">
        <ul>
          <li>
            <strong>VAT numbers you look up.</strong> The VAT numbers you enter are sent to the
            European Commission&rsquo;s VIES service to be validated. We do not require these to be
            tied to your identity.
          </li>
          <li>
            <strong>Your own VAT number, if you add it.</strong> You can save your own VAT number in
            Settings to receive an official consultation number as proof of a check. It is stored on
            your device and sent to VIES together with each number you look up. We do not keep a copy,
            and you can remove it at any time.
          </li>
          <li>
            <strong>Lookup history.</strong> Your history of validated VAT numbers is stored locally
            on your device. It is not uploaded to our servers and is removed when you clear your
            history or uninstall the App.
          </li>
          <li>
            <strong>Subscription and purchase data.</strong> Paid subscriptions are processed by
            Apple and managed through RevenueCat. We receive your subscription status (active or
            inactive) but never your full payment details.
          </li>
          <li>
            <strong>Technical and diagnostic data.</strong> We may process limited technical
            information (such as an anonymous device or installation identifier and error logs) to
            keep the service reliable.
          </li>
        </ul>
      </Section>

      <Section title="How VAT validation works">
        <p>
          When you validate a VAT number, the request is forwarded to the official EU{" "}
          <a
            href="https://ec.europa.eu/taxation_customs/vies/"
            target="_blank"
            rel="noopener noreferrer"
          >
            VIES (VAT Information Exchange System)
          </a>{" "}
          service through our API. The result returned by VIES (validity, and where available the
          registered company name and address) is provided by the relevant EU member state, not by
          us. We do not control or guarantee the accuracy of that data.
        </p>
      </Section>

      <Section title="How we use information">
        <ul>
          <li>To provide VAT validation and return results to your device.</li>
          <li>To operate, maintain, and improve the App and our API.</li>
          <li>To manage subscriptions and verify entitlements.</li>
          <li>To diagnose problems and prevent abuse of the service.</li>
        </ul>
        <p>
          We do not sell your personal data, and we do not use it for advertising or profiling.
        </p>
      </Section>

      <Section title="Sharing with third parties">
        <p>We share data only with providers needed to run the service:</p>
        <ul>
          <li>
            <strong>European Commission (VIES)</strong> — to validate the VAT numbers you submit.
          </li>
          <li>
            <strong>Apple</strong> — to process payments and manage subscriptions.
          </li>
          <li>
            <strong>RevenueCat</strong> — to manage and verify your subscription entitlements.
          </li>
        </ul>
      </Section>

      <Section title="Data retention">
        <p>
          Lookup history remains on your device until you delete it. We retain server-side technical
          logs only for as long as needed to operate and secure the service, after which they are
          deleted or anonymized.
        </p>
      </Section>

      <Section title="Your rights">
        <p>
          Depending on where you live, you may have the right to access, correct, or delete your
          personal data, or to object to certain processing. You can clear locally stored history at
          any time from within the App. For any other request, contact us at{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
      </Section>

      <Section title="Children">
        <p>
          The App is intended for business use and is not directed at children under 16. We do not
          knowingly collect personal data from children.
        </p>
      </Section>

      <Section title="Changes to this policy">
        <p>
          We may update this Privacy Policy from time to time. When we do, we will revise the
          &ldquo;Last updated&rdquo; date above. Continued use of the App after changes take effect
          constitutes acceptance of the updated policy.
        </p>
      </Section>

      <Section title="Contact us">
        <p>
          If you have any questions about this Privacy Policy, email us at{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
      </Section>
    </LegalShell>
  );
}
