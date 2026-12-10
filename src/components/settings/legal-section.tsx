import { Link } from "@tanstack/react-router";

import { SettingsSection } from "@/components/settings/settings-section";
import { Scale } from "lucide-react";
import { t } from "@/lib/i18n";

export function LegalSection() {
  return (
    <SettingsSection
      icon={<Scale />}
      title="Legal"
      description="Qué datos guarda Orgrow y las reglas de uso."
    >
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
        <Link to="/privacidad" className="text-primary hover:underline">
          {t("Política de privacidad")}
        </Link>
        <Link to="/terminos" className="text-primary hover:underline">
          {t("Términos de uso")}
        </Link>
      </div>
    </SettingsSection>
  );
}
