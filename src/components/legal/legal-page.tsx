import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { Brand } from "@/components/layout/brand";
import { LEGAL_DOCUMENTS, LEGAL_UPDATED, type LegalKind } from "@/data/legal";
import { getLanguage, t } from "@/lib/i18n";
import { useAuth } from "@/store/auth-store";

/** Correo de contacto opcional: es público en el navegador, así que solo se muestra si se configura. */
function contactEmail(): string {
  return import.meta.env.VITE_CONTACT_EMAIL?.trim() ?? "";
}

/**
 * Página pública (se puede leer sin iniciar sesión) con el texto legal.
 * Los textos viven en `src/data/legal.ts`.
 */
export function LegalPage({ kind }: { kind: LegalKind }) {
  const { status } = useAuth();
  const doc = LEGAL_DOCUMENTS[kind][getLanguage()];
  const email = contactEmail();
  const backTo = status === "authenticated" ? "/ajustes" : "/acceso";

  return (
    <div className="min-h-screen bg-background px-5 py-8">
      <div className="mx-auto w-full max-w-2xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Brand link={false} />
          <Link
            to={backTo}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {t("Volver")}
          </Link>
        </div>

        <article className="surface space-y-6 p-6 sm:p-8">
          <header className="space-y-2">
            <h1 className="font-display text-2xl font-semibold text-foreground">{doc.title}</h1>
            <p className="text-sm text-muted-foreground">{doc.intro}</p>
            <p className="text-xs text-muted-foreground">
              {t("Última revisión")}: {LEGAL_UPDATED}
            </p>
          </header>

          {doc.sections.map((section) => (
            <section key={section.heading} className="space-y-2">
              <h2 className="font-display text-lg font-semibold text-foreground">
                {section.heading}
              </h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-sm leading-relaxed text-muted-foreground">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}

          {email && (
            <section className="space-y-2">
              <h2 className="font-display text-lg font-semibold text-foreground">
                {t("Contacto")}
              </h2>
              <p className="text-sm text-muted-foreground">
                <a href={`mailto:${email}`} className="font-medium text-primary hover:underline">
                  {email}
                </a>
              </p>
            </section>
          )}
        </article>

        <nav className="flex justify-center gap-4 text-xs text-muted-foreground">
          <Link to="/privacidad" className="hover:underline">
            {t("Privacidad")}
          </Link>
          <Link to="/terminos" className="hover:underline">
            {t("Términos")}
          </Link>
        </nav>
      </div>
    </div>
  );
}
