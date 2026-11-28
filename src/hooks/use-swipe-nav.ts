import {
  useCallback,
  useEffect,
  useRef,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type WheelEvent,
} from "react";

import { swipeDirection, wheelDirection } from "@/lib/swipe";

const WHEEL_COOLDOWN_MS = 500;
/** Movimiento horizontal (px) a partir del cual se considera que se está arrastrando. */
const DRAG_START_PX = 8;
/** Desde dónde entra el contenido nuevo (px) y cuánto se atenúa mientras se arrastra. */
const ENTER_OFFSET_PX = 56;
const FADE_DISTANCE_PX = 320;
const SETTLE = "transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease-out";

function reducedMotion(): boolean {
  return (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Cambiar de mes o semana deslizando con el dedo, arrastrando con el ratón o
 * con la rueda/trackpad en horizontal. El contenido sigue al dedo mientras se
 * arrastra; al soltar, o vuelve a su sitio o se cambia de página y el nuevo
 * contenido entra deslizándose. Devuelve las propiedades para el contenedor;
 * el desplazamiento vertical sigue funcionando.
 */
export function useSwipeNav(onStep: (direction: 1 | -1) => void) {
  const element = useRef<HTMLElement | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const dragging = useRef(false);
  const swiped = useRef(false);
  const lastWheel = useRef(0);
  const frame = useRef(0);

  // El movimiento se aplica directo al elemento: nada se vuelve a renderizar mientras se arrastra.
  const paint = useCallback((dx: number, animate: boolean) => {
    const node = element.current;
    if (!node) return;
    node.style.transition = animate ? SETTLE : "none";
    node.style.transform = dx === 0 ? "" : `translate3d(${dx}px, 0, 0)`;
    node.style.opacity =
      dx === 0 ? "" : String(1 - 0.5 * Math.min(1, Math.abs(dx) / FADE_DISTANCE_PX));
  }, []);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  /** Cambia de página y hace entrar el contenido nuevo desde el lado hacia el que se deslizó. */
  const commit = useCallback(
    (direction: 1 | -1) => {
      onStep(direction);
      if (reducedMotion()) {
        paint(0, false);
        return;
      }
      paint(direction * ENTER_OFFSET_PX, false);
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        frame.current = requestAnimationFrame(() => paint(0, true));
      });
    },
    [onStep, paint],
  );

  return {
    ref: element as React.RefObject<never>,
    style: { touchAction: "pan-y" } satisfies CSSProperties,
    onPointerDown(event: PointerEvent) {
      swiped.current = false;
      dragging.current = false;
      start.current = { x: event.clientX, y: event.clientY };
    },
    onPointerMove(event: PointerEvent) {
      const origin = start.current;
      if (!origin) return;
      const dx = event.clientX - origin.x;
      const dy = event.clientY - origin.y;

      if (!dragging.current) {
        if (Math.abs(dx) < DRAG_START_PX || Math.abs(dx) < Math.abs(dy) * 1.2) return;
        dragging.current = true;
        // Para seguir recibiendo el movimiento aunque el puntero salga del contenedor.
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      if (!reducedMotion()) paint(dx * 0.9, false);
    },
    onPointerUp(event: PointerEvent) {
      const origin = start.current;
      start.current = null;
      const wasDragging = dragging.current;
      dragging.current = false;
      if (!origin) return;

      const dx = event.clientX - origin.x;
      const direction = swipeDirection(dx, event.clientY - origin.y);
      if (direction !== 0) {
        swiped.current = true;
        commit(direction);
      } else if (wasDragging) {
        // No llegó al umbral: vuelve a su sitio.
        swiped.current = true;
        paint(0, true);
      }
    },
    onPointerCancel() {
      start.current = null;
      if (dragging.current) paint(0, true);
      dragging.current = false;
    },
    // Tras un arrastre no debe contar como pulsar el día sobre el que se soltó.
    onClickCapture(event: MouseEvent) {
      if (swiped.current) {
        swiped.current = false;
        event.preventDefault();
        event.stopPropagation();
      }
    },
    onWheel(event: WheelEvent) {
      const direction = wheelDirection(event.deltaX, event.deltaY);
      const now = Date.now();
      if (direction === 0 || now - lastWheel.current < WHEEL_COOLDOWN_MS) return;
      lastWheel.current = now;
      commit(direction);
    },
  };
}
