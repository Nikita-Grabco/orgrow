import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { AddMenu } from "@/components/layout/add-menu";
import { Button } from "@/components/ui/button";
import { NAV_ITEMS } from "@/config/navigation";
import { t } from "@/lib/i18n";
import { Brand } from "./brand";
import { UserAvatar } from "./user-avatar";

/** Barra superior de tablet y escritorio. En móvil la sustituye `MobileNav`. */
export function TopNav() {
  return (
    <header className="sticky top-0 z-30 hidden bg-background md:block">
      <div className="mx-auto flex h-20 w-full max-w-[84rem] items-center justify-between gap-4 px-8">
        <Brand compact className="lg:hidden" />
        <Brand className="hidden lg:flex lg:w-44" />

        <nav
          className="flex items-center gap-1 rounded-full bg-card p-1"
          aria-label={t("Principal")}
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.exact ?? false, includeSearch: false }}
              className="flex h-10 items-center gap-2 rounded-full px-3.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[status=active]:bg-foreground data-[status=active]:text-background lg:px-4"
            >
              <item.icon className="hidden size-[18px] shrink-0 lg:block" strokeWidth={2.2} />
              {t(item.label)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-end gap-1.5 lg:w-44">
          <AddMenu>
            <Button size="icon" className="size-10 [&_svg]:size-5" aria-label={t("Añadir")}>
              <Plus strokeWidth={2.5} />
            </Button>
          </AddMenu>
          <Link
            to="/ajustes"
            aria-label={t("Ajustes")}
            title={t("Ajustes")}
            className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <UserAvatar className="size-10" />
          </Link>
          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
