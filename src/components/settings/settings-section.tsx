import type { ReactNode } from "react";

import { t } from "@/lib/i18n";

/** Bloque con título para la página de ajustes. */
export function SettingsSection({
  title,
  description,
  children,
  tone = "default",
  icon,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  children: ReactNode;
  tone?: "default" | "danger";
}) {
  return (
    <section
      className={
        tone === "danger"
          ? "surface space-y-4 border-destructive/40 p-5 sm:p-6"
          : "surface space-y-4 p-5 sm:p-6"
      }
    >
      <div className="flex items-start gap-3">
        {icon && (
          <span
            className={
              tone === "danger"
                ? "grid size-10 shrink-0 place-items-center rounded-xl bg-destructive/15 text-destructive [&_svg]:size-5"
                : "grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary [&_svg]:size-5"
            }
          >
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <h2 className="font-display text-xl font-bold text-foreground">{t(title)}</h2>
          {description && <p className="mt-1 text-sm text-muted-foreground">{t(description)}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}
