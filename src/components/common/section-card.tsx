import type { ReactNode } from "react";

import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface SectionCardProps {
  title: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function SectionCard({ title, icon, action, children, className }: SectionCardProps) {
  return (
    <section className={cn("surface min-w-0 p-5 sm:p-6", className)}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-foreground">
          {icon && <span className="hidden">{icon}</span>}
          {typeof title === "string" ? t(title) : title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}
