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
    <div className="flex flex-col items-center justify-center rounded-3xl bg-secondary px-6 py-10 text-center">
      <span
        className="mb-4 grid size-14 place-items-center rounded-2xl bg-sun text-on-block [&_svg]:size-6"
        aria-hidden="true"
      >
        {icon}
      </span>
      <p className="font-display text-lg font-bold text-foreground">{t(title)}</p>
      {description && (
        <p className="mt-1 max-w-xs text-sm text-muted-foreground">{t(description)}</p>
      )}
    </div>
  );
}
