import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/legal/legal-page";

export const Route = createFileRoute("/privacidad")({
  head: () => ({
    meta: [
      { title: "Privacidad — Orgrow" },
      { name: "description", content: "Qué datos guarda Orgrow y quién puede verlos." },
    ],
  }),
  component: () => <LegalPage kind="privacy" />,
});
