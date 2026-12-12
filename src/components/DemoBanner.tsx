import { getTranslations } from "next-intl/server";

// This deployment is a showcase build for a sample clinic, not a real
// practice. Saying so up front stops a visitor who lands here from search
// from trying to book a real appointment or call the listed number.
export default async function DemoBanner() {
  const t = await getTranslations("Demo");

  return (
    <div className="bg-foreground px-6 py-2 text-center text-xs text-background">
      <span className="me-2 rounded-full bg-primary px-2 py-0.5 font-semibold text-primary-foreground">
        {t("badge")}
      </span>
      {t("banner")}
    </div>
  );
}
