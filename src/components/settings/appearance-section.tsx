import { Check, Palette } from "lucide-react";
import { useEffect, useState } from "react";

import { SettingsSection } from "@/components/settings/settings-section";
import { useTheme } from "@/hooks/use-theme";
import { t } from "@/lib/i18n";
import { AVATAR_EMOJIS, setAvatar, useAvatar } from "@/lib/avatar";
import { UserAvatar } from "@/components/layout/user-avatar";
import { ACCENTS, ACCENT_STORAGE_KEY, applyAccent, parseAccent, type AccentId } from "@/lib/accent";
import { THEME_OPTIONS } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** Miniatura de un tema: colores fijos, porque tiene que verse igual con cualquier tema activo. */
function ThemePreview({ mode }: { mode: "light" | "dark" | "system" }) {
  const dark = { bg: "#0d0d0d", card: "#1a1a1a", line: "#2f2f2f" };
  const light = { bg: "#ededed", card: "#ffffff", line: "#dcdcdc" };
  const pane = (c: typeof dark) => (
    <div className="flex h-full flex-1 flex-col gap-1 p-1.5" style={{ background: c.bg }}>
      <span className="h-2 w-8 rounded-full" style={{ background: "var(--color-block)" }} />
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

function AvatarPicker() {
  const current = useAvatar();
  return (
    <div className="space-y-2">
      <p className="eyebrow">{t("Avatar")}</p>
      <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label={t("Avatar")}>
        <button
          type="button"
          role="radio"
          aria-checked={current === ""}
          aria-label={t("Iniciales")}
          title={t("Iniciales")}
          onClick={() => setAvatar("")}
          className={cn(
            "cursor-pointer rounded-full border-2 p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            current === "" ? "border-foreground" : "border-transparent",
          )}
        >
          <UserAvatar className="pointer-events-none" initialsOnly />
        </button>
        {AVATAR_EMOJIS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            role="radio"
            aria-checked={current === emoji}
            aria-label={emoji}
            onClick={() => setAvatar(emoji)}
            className={cn(
              "grid size-10 cursor-pointer place-items-center rounded-full border-2 bg-secondary text-lg transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              current === emoji ? "border-foreground" : "border-transparent",
            )}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}

function AccentPicker() {
  const [accent, setAccent] = useState<AccentId>("violeta");

  useEffect(() => {
    try {
      setAccent(parseAccent(window.localStorage.getItem(ACCENT_STORAGE_KEY)));
    } catch {
      /* sin almacenamiento: se queda el violeta */
    }
  }, []);

  function choose(next: AccentId) {
    setAccent(next);
    applyAccent(next, document);
    try {
      window.localStorage.setItem(ACCENT_STORAGE_KEY, next);
    } catch {
      /* el cambio vale solo hasta recargar */
    }
  }

  return (
    <div className="space-y-2">
      <p className="eyebrow">{t("Color de acento")}</p>
      <div className="flex flex-wrap gap-3" role="radiogroup" aria-label={t("Color de acento")}>
        {ACCENTS.map((option) => (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={accent === option.id}
            aria-label={t(option.label)}
            title={t(option.label)}
            onClick={() => choose(option.id)}
            className={cn(
              "grid size-10 cursor-pointer place-items-center rounded-full border-2 text-on-block transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              accent === option.id ? "border-foreground" : "border-transparent",
            )}
            style={{ backgroundColor: option.swatch }}
          >
            {accent === option.id && <Check className="size-4" strokeWidth={3} />}
          </button>
        ))}
      </div>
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
      <AccentPicker />
      <AvatarPicker />
    </SettingsSection>
  );
}
