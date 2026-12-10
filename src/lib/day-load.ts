import type { CSSProperties } from "react";

/** Intensidad 0-4 según la carga del día (actividades + tareas pendientes). */
export function loadLevel(count: number): number {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 5) return 3;
  return 4;
}

const ALPHA = [0, 10, 20, 32, 46];

/** Fondo tipo mapa de calor con el color de acento; sin estilo si el día está libre. */
export function loadStyle(count: number): CSSProperties | undefined {
  const level = loadLevel(count);
  if (level === 0) return undefined;
  return {
    backgroundColor: `color-mix(in oklab, var(--color-primary) ${ALPHA[level]}%, transparent)`,
  };
}
