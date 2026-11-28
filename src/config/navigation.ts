import {
  CalendarDays,
  Home,
  ListChecks,
  NotebookPen,
  Target,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  to: "/" | "/tareas" | "/agenda" | "/productividad" | "/dinero" | "/notas";
  label: string;
  /** Etiqueta más corta para la barra inferior del móvil, si la normal no cabe. */
  mobileLabel?: string;
  icon: LucideIcon;
  exact?: boolean;
}

/** Single source for the sidebar (desktop/tablet) and the bottom bar (mobile). */
export const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Inicio", icon: Home, exact: true },
  { to: "/tareas", label: "Tareas", icon: ListChecks },
  { to: "/agenda", label: "Agenda", icon: CalendarDays },
  { to: "/productividad", label: "Productividad", mobileLabel: "Objetivos", icon: Target },
  { to: "/dinero", label: "Dinero", icon: Wallet },
  { to: "/notas", label: "Notas", icon: NotebookPen },
];
