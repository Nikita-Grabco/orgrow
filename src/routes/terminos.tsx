import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/legal/legal-page";

export const Route = createFileRoute("/terminos")({
  head: () => ({
    meta: [
      { title: "Términos de uso — Orgrow" },
      { name: "description", content: "Las reglas sencillas para usar Orgrow." },
    ],
  }),
  component: () => <LegalPage kind="terms" />,
});
