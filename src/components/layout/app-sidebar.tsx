import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { AddMenu } from "@/components/layout/add-menu";
import { Button } from "@/components/ui/button";
import { NAV_ITEMS } from "@/config/navigation";
import { t } from "@/lib/i18n";
import { useAuth } from "@/store/auth-store";
import { Brand } from "./brand";
import { UserAvatar } from "./user-avatar";

/** Icon rail on tablet (md), full sidebar on desktop (lg+). Hidden on mobile. */
export function AppSidebar() {
  const { displayName } = useAuth();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-20 flex-col border-r border-sidebar-border bg-sidebar px-3 py-6 md:flex lg:w-64 lg:px-5">
      <div className="flex justify-center lg:justify-start lg:px-2">
        <Brand className="lg:hidden" compact />
        <Brand className="hidden lg:flex" />
      </div>

      <nav className="mt-10 flex flex-col gap-1" aria-label={t("Principal")}>
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.exact ?? false }}
            title={t(item.label)}
            className="group flex items-center justify-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-sidebar-foreground/65 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground data-[status=active]:bg-primary/15 data-[status=active]:text-primary data-[status=active]:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--color-primary)_30%,transparent)] lg:justify-start"
          >
            <item.icon className="size-[22px] shrink-0" strokeWidth={1.9} />
            <span className="hidden lg:inline">{t(item.label)}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-6">
        <AddMenu>
          <Button className="w-full px-0 lg:px-4" aria-label={t("Añadir")}>
            <Plus />
            <span className="hidden lg:inline">{t("Añadir")}</span>
          </Button>
        </AddMenu>
      </div>

      <div className="mt-auto flex items-center justify-center gap-3 rounded-2xl lg:justify-start lg:border lg:border-sidebar-border lg:bg-card lg:p-3">
        <Link
          to="/ajustes"
          title={t("Ajustes")}
          aria-label={t("Ajustes")}
          className="flex min-w-0 flex-1 items-center justify-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:justify-start"
        >
          <UserAvatar />
          <div className="hidden min-w-0 flex-1 lg:block">
            <p className="truncate text-sm font-bold text-foreground">{displayName}</p>
            <p className="truncate text-xs text-muted-foreground">{t("Ajustes")}</p>
          </div>
        </Link>
        <SignOutButton />
      </div>
    </aside>
  );
}
