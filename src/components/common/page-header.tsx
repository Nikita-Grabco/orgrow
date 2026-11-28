import type { ReactNode } from "react";

import { t } from "@/lib/i18n";

const tr = (node: ReactNode): ReactNode => (typeof node === "string" ? t(node) : node);

interface PageHeaderProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-2">{tr(eyebrow)}</p>}
        <h1 className="font-display font-semibold text-4xl leading-[1.05] tracking-tight text-foreground sm:text-5xl">
          {tr(title)}
        </h1>
        {description && (
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">{tr(description)}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}
