import { getTranslations } from "next-intl/server";
import { getDentists } from "@/lib/dentists";

function initials(name: string): string {
  return name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

// Read from the same Dentist table staff manage in /admin, so the homepage
// always lists exactly who patients can book with.
export default async function Dentists() {
  const [t, dentists] = await Promise.all([getTranslations("Dentists"), getDentists()]);

  if (dentists.length === 0) return null;

  return (
    <section id="dentists" className="border-y border-border bg-foreground/[0.02]">
      <div className="mx-auto max-w-5xl px-6 py-20">
        <div className="max-w-xl">
          <h2 className="text-sm font-medium tracking-wide text-primary uppercase">{t("kicker")}</h2>
          <p className="mt-2 text-3xl font-bold tracking-tight text-balance">{t("title")}</p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {dentists.map((dentist) => (
            <div
              key={dentist.id}
              className="flex items-center gap-4 rounded-xl border border-border bg-surface p-6 shadow-sm"
            >
              <span
                aria-hidden
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
              >
                {initials(dentist.name)}
              </span>
              <div>
                <h3 className="font-semibold">{dentist.name}</h3>
                <p className="text-sm text-muted-foreground">{dentist.specialty}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
