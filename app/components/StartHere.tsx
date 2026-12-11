import Link from "next/link";

const LINKS = [
  { href: "/start-here", label: "Start with the basics →" },
  { href: "/receipts", label: "Browse bills and lawmakers" },
];

export function StartHere() {
  return (
    <nav aria-labelledby="start-heading" className="rounded-2xl border border-gray-200 bg-surface p-5">
      <h2 id="start-heading" className="font-display text-xl font-semibold text-navy-ink">Want a hand making sense of it all?</h2>
      <p className="mt-2 text-[15px] leading-relaxed text-gray-700">
        We’ll walk through a political headline together, one step at a time,
        so you know what to look for when you start following an issue.
      </p>
      <ul className="mt-3 flex flex-wrap gap-x-5">
        {LINKS.map(({ href, label }) => (
          <li key={href}>
            <Link href={href} className="inline-block py-1.5 text-navy-ink underline underline-offset-4 hover:text-crimson-ink">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
