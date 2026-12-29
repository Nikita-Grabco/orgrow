import { useCallback, useEffect, useState } from "react";

import {
  fetchWeather,
  isFresh,
  loadCachedWeather,
  loadCity,
  locateDevice,
  saveCachedWeather,
  saveCity,
  type WeatherCity,
  type WeatherNow,
} from "@/lib/weather";

export type WeatherStatus = "idle" | "loading" | "ready" | "error";

/**
 * Tiempo de la ciudad elegida o de donde esté el dispositivo. Lee el storage tras hidratar (no en el render
 * del servidor) y, si no hay red, enseña el último dato guardado.
 */
export function useWeather() {
  const [city, setCityState] = useState<WeatherCity | null>(null);
  const [weather, setWeather] = useState<WeatherNow | null>(null);
  const [status, setStatus] = useState<WeatherStatus>("idle");
  const [hydrated, setHydrated] = useState(false);
  const [resumed, setResumed] = useState(0);

  useEffect(() => {
    setCityState(loadCity());
    setWeather(loadCachedWeather());
    setHydrated(true);
  }, []);

  // La app instalada puede pasar días abierta: al volver a ella se mira si el dato ha caducado.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") setResumed((count) => count + 1);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  useEffect(() => {
    if (!city) return;
    const cached = loadCachedWeather();
    if (cached && isFresh(cached, Date.now())) {
      setWeather(cached);
      setStatus("ready");
      return;
    }
    const controller = new AbortController();
    setStatus("loading");
    // Si ahora no se puede saber dónde está, vale la última ubicación conocida.
    const place = city.auto
      ? locateDevice().catch(() => loadCity() ?? city)
      : Promise.resolve(city);
    place
      .then((current) => {
        controller.signal.throwIfAborted();
        return fetchWeather(current, controller.signal).then((next) => ({ current, next }));
      })
      .then(({ current, next }) => {
        controller.signal.throwIfAborted();
        // Se guarda ahora y no antes: cambiar de sitio borra el último dato, que hace falta sin red.
        if (current.auto) saveCity(current);
        saveCachedWeather(next);
        setWeather(next);
        setStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("error");
      });
    return () => controller.abort();
  }, [city, resumed]);

  const setCity = useCallback((next: WeatherCity | null) => {
    saveCity(next);
    setWeather(null);
    setStatus("idle");
    setCityState(next);
  }, []);

  return { city, weather, status, hydrated, setCity };
}
