import Link from "next/link";
import type { ReactNode } from "react";

export const SUPPORT_EMAIL = "support@vatcheck.eu";

export function LegalShell({
  title,
  lastUpdated,
  children,
}: {
  title: string;
  lastUpdated: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-10 px-6 py-12 text-zinc-950 dark:text-zinc-50 sm:px-10">
      <header className="grid gap-4 border-b border-black/10 pb-8 dark:border-white/10">
        <Link
          href="/"
          className="w-fit text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-300"
        >
          ← VAT Check EU
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Last updated: {lastUpdated}
        </p>
      </header>

      <article className="legal-prose grid gap-6 text-base leading-7 text-zinc-700 dark:text-zinc-300">
        {children}
      </article>

      <footer className="border-t border-black/10 pt-8 text-sm text-zinc-500 dark:border-white/10 dark:text-zinc-400">
        <p>
          Questions? Email us at{" "}
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="font-medium text-emerald-700 hover:underline dark:text-emerald-300"
          >
            {SUPPORT_EMAIL}
          </a>
          .
        </p>
      </footer>
    </main>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3">
      <h2 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
        {title}
      </h2>
      {children}
    </section>
  );
}
