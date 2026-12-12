import { getTranslations } from "next-intl/server";
import { depositAmountEgp } from "@/lib/clinic-data";

// Mirrors the real booking flow: pick a slot, pay the deposit through
// Stripe, get a reminder email the day before (see the reminders cron).
export default async function HowItWorks() {
  const t = await getTranslations("HowItWorks");

  const steps = [
    { title: t("step1Title"), body: t("step1Body") },
    { title: t("step2Title"), body: t("step2Body", { deposit: depositAmountEgp }) },
    { title: t("step3Title"), body: t("step3Body") },
  ];

  return (
    <section className="mx-auto max-w-5xl px-6 py-20">
      <div className="max-w-xl">
        <h2 className="text-sm font-medium tracking-wide text-primary uppercase">{t("kicker")}</h2>
        <p className="mt-2 text-3xl font-bold tracking-tight text-balance">{t("title")}</p>
      </div>
      <ol className="mt-10 grid gap-5 sm:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.title} className="rounded-xl border border-border bg-surface p-6 shadow-sm">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
              {index + 1}
            </span>
            <h3 className="mt-4 font-semibold">{step.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
