import { Languages } from "lucide-react";
import { Chip } from "@/components/common/chip";
import { SettingsSection } from "@/components/settings/settings-section";
import { useLanguage } from "@/hooks/use-language";
import { LANGUAGE_OPTIONS, setLanguage, t } from "@/lib/i18n";

/** Idioma de la interfaz. Por ahora español e inglés; se guarda en este dispositivo. */
export function LanguageSection() {
  const language = useLanguage();

  return (
    <SettingsSection
      title={t("Idioma")}
      icon={<Languages />}
      description={t("Cambia el idioma de la aplicación. Se guarda en este dispositivo.")}
    >
      <div className="flex flex-wrap gap-2" role="group" aria-label={t("Idioma")}>
        {LANGUAGE_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            selected={language === option.value}
            onClick={() => setLanguage(option.value)}
            lang={option.value}
          >
            {option.label}
          </Chip>
        ))}
      </div>
    </SettingsSection>
  );
}
