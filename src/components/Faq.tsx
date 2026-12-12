import { getTranslations } from "next-intl/server";
import { cancellationNoticeHours, depositAmountEgp } from "@/lib/clinic-data";

// Every answer here restates a rule the app actually enforces (deposit
// amount and refund window from clinic-data.ts, sign-in before booking),
// so the FAQ can't drift into promising something the code doesn't do.
export default async function Faq() {
  const t = await getTranslations("Faq");

  const items = [
    { q: t("q1"), a: t("a1", { deposit: depositAmountEgp }) },
    { q: t("q2"), a: t("a2", { hours: cancellationNoticeHours }) },
    { q: t("q3"), a: t("a3") },
    { q: t("q4"), a: t("a4") },
  ];

  return (
    <section id="faq" className="mx-auto max-w-3xl px-6 py-20">
      <h2 className="text-sm font-medium tracking-wide text-primary uppercase">{t("kicker")}</h2>
      <p className="mt-2 text-3xl font-bold tracking-tight text-balance">{t("title")}</p>
      <div className="mt-8 divide-y divide-border rounded-xl border border-border bg-surface">
        {items.map((item) => (
          <details key={item.q} className="group px-6 py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
              {item.q}
              <span aria-hidden className="text-primary transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 text-sm text-muted-foreground">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
