import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";

import { AddMenu } from "@/components/layout/add-menu";
import { Button } from "@/components/ui/button";
import { NAV_ITEMS, type NavItem } from "@/config/navigation";
import { t } from "@/lib/i18n";

function MobileNavLink({ item }: { item: NavItem }) {
  return (
    <Link
      to={item.to}
      activeOptions={{ exact: item.exact ?? false, includeSearch: false }}
      className="flex h-[52px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-full text-[10.5px] font-semibold text-background/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[status=active]:bg-block data-[status=active]:text-on-block"
    >
      <item.icon className="size-5" strokeWidth={2.1} />
      {t(item.shortLabel ?? item.label)}
    </Link>
  );
}

/** Dock del móvil: las cinco secciones en una píldora de contraste y el botón + al lado. */
export function MobileNav() {
  return (
    <div className="fixed inset-x-3 bottom-[calc(12px+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-md items-center gap-2 md:hidden">
      <nav
        className="grid min-w-0 flex-1 grid-cols-5 rounded-full bg-foreground p-1 shadow-lift"
        aria-label={t("Principal")}
      >
        {NAV_ITEMS.map((item) => (
          <MobileNavLink key={item.to} item={item} />
        ))}
      </nav>
      <AddMenu>
        <Button
          variant="fab"
          className="size-[60px] shrink-0 bg-foreground text-background shadow-lift hover:bg-foreground/90 [&_svg]:size-7"
          aria-label={t("Añadir")}
        >
          <Plus strokeWidth={2.5} />
        </Button>
      </AddMenu>
    </div>
  );
}
