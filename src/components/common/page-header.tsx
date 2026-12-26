import type { ReactNode } from "react";

import { t } from "@/lib/i18n";

const tr = (node: ReactNode): ReactNode => (typeof node === "string" ? t(node) : node);

interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="min-w-0">
        <h1 className="font-display text-5xl font-extrabold leading-[0.95] tracking-tight text-foreground sm:text-7xl">
          {tr(title)}
        </h1>
        {description && (
          <p className="mt-3 max-w-xl text-base text-muted-foreground">{tr(description)}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}
