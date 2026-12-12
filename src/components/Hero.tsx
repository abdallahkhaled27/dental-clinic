import { getTranslations } from "next-intl/server";
import { clinicInfo } from "@/lib/clinic-data";
import { Link } from "@/i18n/navigation";

export default async function Hero() {
  const t = await getTranslations("Hero");

  // Each chip names something the site actually does (see the README's
  // feature list) — no ratings, patient counts or other claims a demo
  // clinic can't back up.
  const chips = [t("chipBooking"), t("chipAi"), t("chipLanguages")];

  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[40rem] bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,var(--primary),transparent)] opacity-[0.10]"
      />
      <div className="mx-auto grid max-w-5xl items-center gap-12 px-6 py-20 sm:py-28 lg:grid-cols-2">
        <div className="text-center lg:text-start">
          <p className="text-sm font-medium tracking-wide text-primary uppercase">
            {clinicInfo.name}
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-balance sm:text-5xl">
            {t("tagline")}
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base text-muted-foreground sm:text-lg lg:mx-0">
            {t("intro", { clinicName: clinicInfo.name })}
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
            <Link
              href="/book"
              className="rounded-full bg-primary px-7 py-3 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover"
            >
              {t("bookAppointment")}
            </Link>
            <Link
              href="/#services"
              className="rounded-full border border-border px-7 py-3 text-sm font-medium text-foreground transition-colors hover:bg-foreground/5"
            >
              {t("viewServices")}
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap justify-center gap-2 lg:justify-start">
            {chips.map((chip) => (
              <li
                key={chip}
                className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted-foreground"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden className="h-3.5 w-3.5 text-primary">
                  <path
                    fillRule="evenodd"
                    d="M16.704 5.29a1 1 0 010 1.42l-7.5 7.5a1 1 0 01-1.415 0l-3.5-3.5a1 1 0 111.415-1.42l2.792 2.793 6.793-6.793a1 1 0 011.415 0z"
                    clipRule="evenodd"
                  />
                </svg>
                {chip}
              </li>
            ))}
          </ul>
        </div>

        {/* An illustration of the AI receptionist, not a live transcript —
            marked aria-hidden so screen readers skip the fake dialogue. */}
        <div aria-hidden className="relative mx-auto w-full max-w-sm">
          <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-primary/10 blur-2xl" />
          <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xl">
            <div className="flex items-center gap-3 bg-primary px-4 py-3 text-primary-foreground">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-foreground/20 text-sm font-semibold">
                AI
              </span>
              <div>
                <p className="text-sm font-semibold">{t("previewTitle")}</p>
                <p className="text-xs opacity-80">{t("previewStatus")}</p>
              </div>
            </div>
            <div className="space-y-3 p-4 text-sm">
              <p className="ms-auto max-w-[85%] rounded-2xl rounded-ee-sm bg-primary px-3 py-2 text-primary-foreground">
                {t("previewQuestion")}
              </p>
              <p className="max-w-[85%] rounded-2xl rounded-es-sm bg-foreground/5 px-3 py-2">
                {t("previewAnswer")}
              </p>
              <p className="ms-auto max-w-[85%] rounded-2xl rounded-ee-sm bg-primary px-3 py-2 text-primary-foreground">
                {t("previewFollowUp")}
              </p>
              <p className="max-w-[85%] rounded-2xl rounded-es-sm bg-foreground/5 px-3 py-2">
                {t("previewBooked")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
