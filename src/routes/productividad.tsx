import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";

import { Chip } from "@/components/common/chip";
import { PageHeader } from "@/components/common/page-header";
import { GoalsView } from "@/components/goals/goals-view";
import { HabitsView } from "@/components/habits/habits-view";
import { StatsView } from "@/components/stats/stats-view";
import { Button } from "@/components/ui/button";
import { usePlanner } from "@/store/planner-store";
import { t } from "@/lib/i18n";

type Vista = "objetivos" | "habitos" | "estadisticas";

export const Route = createFileRoute("/productividad")({
  validateSearch: (search: Record<string, unknown>): { vista: Vista } => ({
    vista:
      search["vista"] === "habitos"
        ? "habitos"
        : search["vista"] === "estadisticas"
          ? "estadisticas"
          : "objetivos",
  }),
  head: () => ({
    meta: [
      { title: t("Productividad — Orgrow") },
      {
        name: "description",
        content: "Tus objetivos a largo plazo y los hábitos que te acercan a ellos.",
      },
      { property: "og:title", content: t("Productividad — Orgrow") },
      { property: "og:description", content: t("Objetivos a largo plazo y hábitos diarios.") },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProductivityPage,
});

function ProductivityPage() {
  const { vista } = Route.useSearch();
  const navigate = useNavigate({ from: "/productividad" });
  const { openAddGoal, openAddHabit } = usePlanner();

  const select = (next: Vista) => void navigate({ search: { vista: next }, replace: true });

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        eyebrow={t("Productividad")}
        title={
          vista === "objetivos"
            ? t("Objetivos")
            : vista === "habitos"
              ? t("Hábitos")
              : t("Estadísticas")
        }
        description={
          vista === "objetivos"
            ? t(
                "Metas a largo plazo, divididas en hitos que se completan con tus tareas y hábitos.",
              )
            : vista === "habitos"
              ? t("Marca lo que has hecho hoy y mira cómo se va llenando tu calendario.")
              : t("Tu constancia con los hábitos, este mes y a lo largo del tiempo.")
        }
        actions={
          vista === "estadisticas" ? undefined : vista === "objetivos" ? (
            <Button onClick={openAddGoal}>
              <Plus /> Nuevo objetivo
            </Button>
          ) : (
            <Button onClick={openAddHabit}>
              <Plus /> {t("Nuevo hábito")}
            </Button>
          )
        }
      />

      <div className="flex gap-2">
        <Chip selected={vista === "objetivos"} onClick={() => select("objetivos")}>
          {t("Objetivos")}
        </Chip>
        <Chip selected={vista === "habitos"} onClick={() => select("habitos")}>
          {t("Hábitos")}
        </Chip>
        <Chip selected={vista === "estadisticas"} onClick={() => select("estadisticas")}>
          {t("Estadísticas")}
        </Chip>
      </div>

      {vista === "objetivos" ? <GoalsView /> : vista === "habitos" ? <HabitsView /> : <StatsView />}
    </div>
  );
}
