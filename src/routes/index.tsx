import { createFileRoute } from "@tanstack/react-router";

import { DashboardView } from "@/components/dashboard/dashboard-view";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: t("Orgrow — Tu día, organizado") },
      {
        name: "description",
        content:
          "Organiza tu día: tareas, progreso diario, próximas actividades y notas en un solo lugar.",
      },
      { property: "og:title", content: t("Orgrow — Tu día, organizado") },
      {
        property: "og:description",
        content: "Tareas, progreso diario, próximas actividades y notas en un solo lugar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  return <DashboardView />;
}
