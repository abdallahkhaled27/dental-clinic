import { getTranslations } from "next-intl/server";
import OpenChatButton from "./OpenChatButton";

export default async function AiReceptionist() {
  const t = await getTranslations("AiReceptionist");

  const points = [t("point1"), t("point2"), t("point3")];

  return (
    <section className="mx-auto max-w-5xl px-6 py-20">
      <div className="overflow-hidden rounded-2xl bg-primary px-8 py-12 text-primary-foreground sm:px-12">
        <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="text-sm font-medium tracking-wide uppercase opacity-80">{t("kicker")}</h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-balance">{t("title")}</p>
            <ul className="mt-6 space-y-2 text-sm opacity-90">
              {points.map((point) => (
                <li key={point} className="flex gap-2">
                  <span aria-hidden>✓</span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:text-end">
            <OpenChatButton
              label={t("cta")}
              className="rounded-full bg-primary-foreground px-7 py-3 text-sm font-semibold text-primary shadow-sm transition-opacity hover:opacity-90"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
