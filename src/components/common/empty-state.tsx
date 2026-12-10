import type { ReactNode } from "react";

import { t } from "@/lib/i18n";

export function EmptyState({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description?: string | undefined;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border px-6 py-10 text-center">
      <div className="relative mb-4 grid size-16 place-items-center" aria-hidden="true">
        <span className="absolute inset-0 rounded-full bg-primary/10" />
        <span className="absolute inset-2 rounded-full bg-primary/15" />
        <span className="absolute -right-1 top-1 size-2.5 rounded-full bg-primary/40" />
        <span className="absolute -left-1 bottom-2 size-1.5 rounded-full bg-primary/50" />
        <span className="relative grid size-10 place-items-center rounded-full bg-primary-soft text-primary [&_svg]:size-5">
          {icon}
        </span>
      </div>
      <p className="text-sm font-semibold text-foreground">{t(title)}</p>
      {description && (
        <p className="mt-1 max-w-xs text-xs text-muted-foreground">{t(description)}</p>
      )}
    </div>
  );
}
