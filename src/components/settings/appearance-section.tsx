import { Palette } from "lucide-react";

import { SettingsSection } from "@/components/settings/settings-section";
import { useTheme } from "@/hooks/use-theme";
import { t } from "@/lib/i18n";
import { THEME_OPTIONS } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** Miniatura de un tema: colores fijos, porque tiene que verse igual con cualquier tema activo. */
function ThemePreview({ mode }: { mode: "light" | "dark" | "system" }) {
  const dark = { bg: "#0f0e1a", card: "#1c1b2e", line: "#34325a" };
  const light = { bg: "#f3f1fa", card: "#ffffff", line: "#d9d5ee" };
  const pane = (c: typeof dark) => (
    <div className="flex h-full flex-1 flex-col gap-1 p-1.5" style={{ background: c.bg }}>
      <span className="h-2 w-8 rounded-full" style={{ background: "#8b6cff" }} />
      <span
        className="h-3 rounded-md"
        style={{ background: c.card, border: `1px solid ${c.line}` }}
      />
      <span
        className="h-3 rounded-md"
        style={{ background: c.card, border: `1px solid ${c.line}` }}
      />
    </div>
  );
  return (
    <div
      className="flex h-16 w-full overflow-hidden rounded-lg border border-border"
      aria-hidden="true"
    >
      {mode === "system" ? (
        <>
          {pane(light)}
          {pane(dark)}
        </>
      ) : (
        pane(mode === "dark" ? dark : light)
      )}
    </div>
  );
}

export function AppearanceSection() {
  const { preference, setPreference } = useTheme();

  return (
    <SettingsSection
      icon={<Palette />}
      title={t("Apariencia")}
      description={t("Claro, oscuro o el que use tu dispositivo. Se guarda en este dispositivo.")}
    >
      <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label={t("Tema")}>
        {THEME_OPTIONS.map((option) => {
          const selected = preference === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setPreference(option.value)}
              className={cn(
                "flex cursor-pointer flex-col gap-2 rounded-2xl border p-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected
                  ? "border-primary bg-primary-soft/40"
                  : "border-border hover:border-primary/40",
              )}
            >
              <ThemePreview mode={option.value} />
              <span
                className={cn(
                  "px-1 text-sm font-semibold",
                  selected ? "text-primary" : "text-foreground",
                )}
              >
                {t(option.label)}
              </span>
            </button>
          );
        })}
      </div>
    </SettingsSection>
  );
}
