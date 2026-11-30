import { describe, expect, it } from "vitest";

import { LEGAL_DOCUMENTS, LEGAL_UPDATED } from "@/data/legal";
import { PUBLIC_PATHS } from "@/components/auth/auth-gate";

describe("textos legales", () => {
  const entries = Object.entries(LEGAL_DOCUMENTS).flatMap(([kind, byLanguage]) =>
    Object.entries(byLanguage).map(([language, doc]) => ({ kind, language, doc })),
  );

  it("hay privacidad y términos en español e inglés", () => {
    expect(entries.map((e) => `${e.kind}:${e.language}`).sort()).toEqual([
      "privacy:en",
      "privacy:es",
      "terms:en",
      "terms:es",
    ]);
  });

  it("cada documento tiene título, introducción y secciones con texto", () => {
    for (const { doc } of entries) {
      expect(doc.title.length).toBeGreaterThan(0);
      expect(doc.intro.length).toBeGreaterThan(0);
      expect(doc.sections.length).toBeGreaterThan(3);
      for (const section of doc.sections) {
        expect(section.heading.length).toBeGreaterThan(0);
        expect(section.paragraphs.length).toBeGreaterThan(0);
      }
    }
  });

  it("la privacidad avisa de que el administrador puede acceder a los datos", () => {
    const es = JSON.stringify(LEGAL_DOCUMENTS.privacy.es);
    const en = JSON.stringify(LEGAL_DOCUMENTS.privacy.en);
    expect(es).toMatch(/administrador.*puede acceder técnicamente/);
    expect(en).toMatch(/administrator.*can technically access/);
  });

  it("no hay correos ni datos personales escritos en el repo público", () => {
    for (const { doc } of entries) {
      expect(JSON.stringify(doc)).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
    }
  });

  it("la fecha de revisión tiene formato YYYY-MM-DD", () => {
    expect(LEGAL_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("las páginas legales son públicas", () => {
    expect(PUBLIC_PATHS).toEqual(expect.arrayContaining(["/privacidad", "/terminos"]));
  });
});
