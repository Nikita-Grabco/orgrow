import { Check } from "lucide-react";
import type { ReactNode } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LIST_KIND_IDS, LIST_KINDS } from "@/config/list-kinds";
import { cn } from "@/lib/utils";
import type { ListKind } from "@/types/planner";

/** Menú para elegir de qué es una lista. Sirve para crearla y para cambiarle el tipo. */
export function ListKindMenu({
  children,
  current,
  align = "start",
  onSelect,
  onCloseAutoFocus,
}: {
  /** Botón que abre el menú. */
  children: ReactNode;
  current?: ListKind;
  align?: "start" | "end";
  onSelect: (kind: ListKind) => void;
  onCloseAutoFocus?: (event: Event) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent
        align={align}
        sideOffset={8}
        // Se cierra sin animación: el foco pasa a la lista nueva al cerrarse, y así es inmediato.
        className="data-[state=closed]:animate-none! min-w-60 rounded-3xl border-transparent p-2 shadow-none ring-1 ring-foreground/10"
        {...(onCloseAutoFocus ? { onCloseAutoFocus } : {})}
      >
        {LIST_KIND_IDS.map((id) => {
          const kind = LIST_KINDS[id];
          const Icon = kind.icon;
          return (
            <DropdownMenuItem
              key={id}
              onSelect={() => onSelect(id)}
              className="min-h-12 cursor-pointer gap-3 rounded-2xl px-2 text-[15px] font-semibold"
            >
              <span
                className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-xl text-on-block",
                  kind.block,
                )}
              >
                <Icon className="size-4.5" />
              </span>
              {kind.label}
              {current === id && <Check className="ml-auto" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
