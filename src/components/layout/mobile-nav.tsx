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
      activeOptions={{ exact: item.exact ?? false }}
      className="group flex flex-col min-w-0 items-center gap-1 py-2 text-[10px] font-semibold sm:text-[11px] text-muted-foreground transition-colors data-[status=active]:text-primary"
    >
      <span className="grid h-7 w-12 place-items-center rounded-full transition-colors group-data-[status=active]:bg-primary-soft">
        <item.icon className="size-[22px]" strokeWidth={1.9} />
      </span>
      <span className="max-w-full truncate px-0.5">{t(item.mobileLabel ?? item.label)}</span>
    </Link>
  );
}

/** Barra inferior del móvil: las seis secciones a partes iguales y el botón + flotando encima. */
export function MobileNav() {
  return (
    <>
      <nav
        className="fixed inset-x-3 bottom-[calc(12px+env(safe-area-inset-bottom))] z-40 rounded-3xl border border-border bg-card/85 shadow-lift backdrop-blur-xl md:hidden"
        aria-label={t("Principal")}
      >
        <div className="mx-auto grid h-[64px] max-w-md grid-cols-6 items-center px-2">
          {NAV_ITEMS.map((item) => (
            <MobileNavLink key={item.to} item={item} />
          ))}
        </div>
      </nav>
      <div className="fixed bottom-[calc(64px+env(safe-area-inset-bottom)+28px)] right-5 z-40 md:hidden">
        <AddMenu>
          <Button variant="fab" className="size-14 [&_svg]:size-6" aria-label={t("Añadir")}>
            <Plus />
          </Button>
        </AddMenu>
      </div>
    </>
  );
}
