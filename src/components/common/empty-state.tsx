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
      <div className="mb-3 grid size-11 place-items-center rounded-full bg-primary-soft text-primary [&_svg]:size-5">
        {icon}
      </div>
      <p className="text-sm font-semibold text-foreground">{t(title)}</p>
      {description && (
        <p className="mt-1 max-w-xs text-xs text-muted-foreground">{t(description)}</p>
      )}
    </div>
  );
}
