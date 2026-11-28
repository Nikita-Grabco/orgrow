import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";

import { PageHeader } from "@/components/common/page-header";
import { MoneyDialog } from "@/components/money/money-dialog";
import { MoneyView } from "@/components/money/money-view";
import { createSupabaseMoneyRepository } from "@/services/money-repository";
import { getSupabaseClient } from "@/services/supabase-client";
import { MoneyProvider } from "@/store/money-store";

export const Route = createFileRoute("/dinero")({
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
  // Solo se llega aquí con sesión (AuthGate), así que el cliente de Supabase existe.
  const repository = useMemo(() => createSupabaseMoneyRepository(getSupabaseClient()), []);

  return (
    <MoneyProvider repository={repository}>
      <div className="space-y-6 sm:space-y-8">
        <PageHeader
          eyebrow="Finanzas"
          title="Dinero"
          description="Tus ingresos y gastos, y cómo llegas a fin de mes."
        />
        <MoneyView />
      </div>
      <MoneyDialog />
    </MoneyProvider>
  );
}
