import { CATEGORIES } from "@/config/categories";
import { cn } from "@/lib/utils";
import type { CategoryId } from "@/types/planner";

/** Icono de una categoría, con su color. */
export function CategoryIcon({ id, className }: { id: CategoryId; className?: string }) {
  const { icon: Icon, ink } = CATEGORIES[id];
  return <Icon className={cn("size-3.5 shrink-0", ink, className)} aria-hidden="true" />;
}
