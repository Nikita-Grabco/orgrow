import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";

import { Chip } from "@/components/common/chip";
import { PageHeader } from "@/components/common/page-header";
import { InvestView } from "@/components/invest/invest-view";
import { MoneyDialog } from "@/components/money/money-dialog";
import { MoneyView } from "@/components/money/money-view";
import { resolveMoneyTab, type MoneyTab } from "@/lib/money-view";
import { useInvestmentsAccess } from "@/services/investments-access";
import { createSupabaseInvestmentsRepository } from "@/services/investments-repository";
import { createSupabaseMoneyRepository } from "@/services/money-repository";
import { getSupabaseClient } from "@/services/supabase-client";
import { InvestmentsProvider } from "@/store/investments-store";
import { MoneyProvider } from "@/store/money-store";

export const Route = createFileRoute("/dinero")({
  validateSearch: (search: Record<string, unknown>): { vista: MoneyTab } => ({
    vista: search["vista"] === "inversiones" ? "inversiones" : "gestion",
  }),
  head: () => ({
    meta: [
      { title: "Dinero — Orgrow" },
      {
        name: "description",
        content: "Tus ingresos y gastos, con la previsión de cómo llegas a fin de mes.",
      },
      { property: "og:title", content: "Dinero — Orgrow" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MoneyPage,
});

function MoneyPage() {
  const { vista } = Route.useSearch();
  const navigate = useNavigate({ from: "/dinero" });
  const access = useInvestmentsAccess();
  // Mientras se comprueba el permiso se trata como "no": nunca se enseña Inversiones por error.
  const tab = resolveMoneyTab(vista, access === true);

  const select = (next: MoneyTab) => void navigate({ search: { vista: next }, replace: true });

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        eyebrow="Finanzas"
        title={tab === "inversiones" ? "Inversiones" : "Dinero"}
        description={
          tab === "inversiones"
            ? "Tu cartera, su evolución y el precio de cada activo."
            : "Tus ingresos y gastos, y cómo llegas a fin de mes."
        }
      />

      {access === true && (
        <div className="flex gap-2">
          <Chip selected={tab === "gestion"} onClick={() => select("gestion")}>
            Gestión
          </Chip>
          <Chip selected={tab === "inversiones"} onClick={() => select("inversiones")}>
            Inversiones
          </Chip>
        </div>
      )}

      {tab === "inversiones" ? <InvestSection /> : <MoneySection />}
    </div>
  );
}

/** Gestión de ingresos y gastos. Su estado solo se carga cuando esta pestaña está abierta. */
function MoneySection() {
  // Solo se llega aquí con sesión (AuthGate), así que el cliente de Supabase existe.
  const repository = useMemo(() => createSupabaseMoneyRepository(getSupabaseClient()), []);
  return (
    <MoneyProvider repository={repository}>
      <MoneyView />
      <MoneyDialog />
    </MoneyProvider>
  );
}

/** Inversiones: sus posiciones solo se cargan con esta pestaña abierta (y con permiso). */
function InvestSection() {
  const repository = useMemo(() => createSupabaseInvestmentsRepository(getSupabaseClient()), []);
  return (
    <InvestmentsProvider repository={repository}>
      <InvestView />
    </InvestmentsProvider>
  );
}
