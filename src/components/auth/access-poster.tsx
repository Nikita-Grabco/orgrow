import { Brand } from "@/components/layout/brand";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Bloques de una semana de ejemplo: columna, fila de inicio, filas que ocupa y color. */
const BLOCKS = [
  { col: 1, row: 2, span: 2, color: "bg-on-block" },
  { col: 1, row: 6, span: 3, color: "bg-sun" },
  { col: 2, row: 1, span: 3, color: "bg-personal" },
  { col: 2, row: 5, span: 2, color: "bg-on-block" },
  { col: 3, row: 3, span: 4, color: "bg-sun" },
  { col: 3, row: 8, span: 1, color: "bg-health" },
  { col: 4, row: 1, span: 1, color: "bg-health" },
  { col: 4, row: 4, span: 3, color: "bg-on-block" },
  { col: 5, row: 2, span: 3, color: "bg-home" },
  { col: 5, row: 6, span: 2, color: "bg-personal" },
];

/** Mitad de color de la pantalla de acceso, con una semana dibujada en bloques. */
export function AccessPoster() {
  return (
    <div className="flex flex-col gap-8 rounded-4xl bg-block p-6 text-on-block sm:p-10 lg:min-h-full lg:justify-between">
      <Brand link={false} className="[&_span]:text-on-block" />
      <div
        aria-hidden="true"
        className="hidden min-h-0 flex-1 grid-cols-5 grid-rows-8 gap-2.5 lg:grid"
      >
        {BLOCKS.map((block) => (
          <span
            key={`${block.col}-${block.row}`}
            className={cn("rounded-2xl", block.color)}
            style={{ gridColumn: block.col, gridRow: `${block.row} / span ${block.span}` }}
          />
        ))}
      </div>
      <p className="max-w-xl font-display text-4xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl xl:text-7xl">
        {t("Tu día, organizado")}
      </p>
    </div>
  );
}
