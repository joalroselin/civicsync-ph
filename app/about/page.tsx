import type { Metadata } from "next";
import Link from "next/link";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { getAboutPage } from "@/lib/content";
import { getTrackerStats, sharedStatsDate } from "@/lib/trackerStats";
import { formatDate } from "@/lib/format";
import { PageHeader } from "../components/PageHeader";
import { Credit } from "../components/Credit";

export async function generateMetadata(): Promise<Metadata> {
  const about = await getAboutPage();
  return { title: "About", description: about.intro };
}

const components: PortableTextComponents = {
  block: {
    // Headings get ids (e.g. #your-privacy) so other pages can link to a section.
    h2: ({ children, value }) => (
      <h2 id={slugify(blockText(value))} className="mt-10 scroll-mt-20 font-display text-xl font-semibold text-gray-900 first:mt-0">
        {children}
      </h2>
    ),
    h3: ({ children }) => <h3 className="mt-6 font-display text-lg font-semibold text-gray-900">{children}</h3>,
    normal: ({ children }) => <p className="mt-3 text-[15px] leading-relaxed text-gray-700 md:text-base">{children}</p>,
  },
  list: {
    bullet: ({ children }) => <ul className="mt-3 space-y-2.5">{children}</ul>,
    number: ({ children }) => <ol className="mt-3 list-decimal space-y-2.5 pl-5">{children}</ol>,
  },
  listItem: {
    bullet: ({ children }) => (
      <li className="flex gap-3 text-[15px] leading-relaxed text-gray-700 md:text-base">
        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-crimson" aria-hidden />
        <span>{children}</span>
      </li>
    ),
    number: ({ children }) => <li className="text-[15px] leading-relaxed text-gray-700 md:text-base">{children}</li>,
  },
  marks: {
    strong: ({ children }) => <strong className="font-semibold text-gray-900">{children}</strong>,
    link: ({ value, children }) => {
      const href: string = value?.href ?? "#";
      const cls = "font-medium text-navy-ink underline decoration-navy-ink/30 underline-offset-2 hover:decoration-navy-ink";
      return href.startsWith("/") ? (
        <Link href={href} className={cls}>
          {children}
        </Link>
      ) : (
        <a href={href} target="_blank" rel="noreferrer" className={cls}>
          {children}
        </a>
      );
    },
  },
};

export default async function AboutPage() {
  const about = await getAboutPage();
  const stats = getTrackerStats();
  const asOf = sharedStatsDate(stats);

  return (
    <main className="px-5 pb-12 md:pt-4">
      <PageHeader title="About" />

      <div className="max-w-3xl">
        <section className="page-intro">
          <h2 className="font-display text-2xl font-semibold leading-tight text-navy-ink md:text-3xl">{about.title}</h2>
          <p className="mt-3 text-base leading-relaxed text-gray-700 md:text-lg">{about.intro}</p>
        </section>

        <section className="mt-6" aria-labelledby="tracker-figures-heading">
          <h2 id="tracker-figures-heading" className="text-sm font-semibold text-navy-ink">Our 20th Congress tracker</h2>
          <dl className="mt-3 grid grid-cols-3 gap-3">
            {stats.map(stat => <Stat key={stat.key} value={stat.value === null ? "Unavailable" : stat.value.toLocaleString("en-PH")} label={stat.label} asOf={asOf ? null : stat.asOf} />)}
          </dl>
          {asOf && <p className="mt-2 text-right text-xs text-gray-500">Figures as of <time dateTime={asOf}>{formatDate(asOf)}</time></p>}
          <p className="mt-3 text-xs leading-relaxed text-gray-500">These figures and their dates come from the saved data refreshed by our nightly run. <Link href="/data" className="text-navy-ink underline underline-offset-4">View data and coverage</Link>.</p>
        </section>

        <article className="mt-8">
          <PortableText value={about.body} components={components} />
        </article>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Link href="/receipts" className="rounded-lg bg-crimson px-4 py-3 text-sm font-semibold text-white hover:bg-red-900">
            Start searching
          </Link>
          <Link href="/get-involved" className="rounded-xl bg-surface px-4 py-3 text-sm font-semibold text-crimson-ink ring-1 ring-gray-200 hover:ring-crimson-ink/40">
            Get involved
          </Link>
          <Link href="/press" className="rounded-xl bg-surface px-4 py-3 text-sm font-semibold text-navy-ink ring-1 ring-gray-200 hover:ring-navy-ink/40">
            Press kit
          </Link>
        </div>
        <Credit className="mt-8" />
      </div>
    </main>
  );
}

function Stat({ value, label, asOf }: { value: string; label: string; asOf: string | null }) {
  return (
    <div className="rounded-2xl bg-surface p-3 text-center ring-1 ring-gray-200/70 md:p-4">
      <dt className="sr-only">{label}</dt>
      <dd>
        <span className="block font-display text-xl font-semibold text-navy-ink md:text-2xl">{value}</span>
        <span className="mt-0.5 block text-[11px] leading-tight text-gray-500 md:text-xs">{label}</span>
        {asOf && <span className="mt-2 block text-[10px] text-gray-500">As of <time dateTime={asOf}>{formatDate(asOf)}</time></span>}
      </dd>
    </div>
  );
}

function blockText(block: { children?: unknown[] }) {
  return (block.children ?? []).map((c) => (c as { text?: string }).text ?? "").join("");
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
