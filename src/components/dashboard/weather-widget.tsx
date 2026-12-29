import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  LocateFixed,
  MapPin,
  Moon,
  Snowflake,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useWeather } from "@/hooks/use-weather";
import {
  describeWeather,
  locateDevice,
  searchCities,
  type WeatherCity,
  type WeatherIcon,
} from "@/lib/weather";
import { t } from "@/lib/i18n";

const ICONS: Record<WeatherIcon, LucideIcon> = {
  sun: Sun,
  moon: Moon,
  "cloud-sun": CloudSun,
  cloud: Cloud,
  fog: CloudFog,
  rain: CloudRain,
  snow: Snowflake,
  storm: CloudLightning,
};

const BLOCK_BUTTON = "bg-on-block/12 text-on-block hover:bg-on-block/20";

/** Pide permiso al navegador (la primera vez) y pone el tiempo de donde está el dispositivo. */
function LocationButton({ onLocate }: { onLocate: (place: WeatherCity) => void }) {
  const [locating, setLocating] = useState(false);

  function locate() {
    setLocating(true);
    locateDevice()
      .then(onLocate)
      .catch((error: unknown) => {
        const denied = (error as { code?: unknown } | null)?.code === 1;
        toast.error(
          denied
            ? t(
                "La ubicación está bloqueada. Permítela en los ajustes del sitio o busca tu ciudad.",
              )
            : t("No se pudo saber dónde estás. Prueba de nuevo o busca tu ciudad."),
        );
      })
      .finally(() => setLocating(false));
  }

  return (
    <Button className={BLOCK_BUTTON} disabled={locating} onClick={locate}>
      <LocateFixed />
      {locating ? t("Buscando dónde estás…") : t("Usar mi ubicación")}
    </Button>
  );
}

function CityPicker({
  onPick,
  onCancel,
}: {
  onPick: (city: WeatherCity) => void;
  onCancel: () => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<WeatherCity[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      searchCities(query, controller.signal)
        .then(setResults)
        .catch(() => {
          if (!controller.signal.aborted) setFailed(true);
        });
    }, 300);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return (
    <div className="w-full min-w-0 space-y-2 sm:w-64">
      <div className="flex gap-2">
        <Input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("Busca tu ciudad")}
          aria-label={t("Ciudad para el tiempo")}
          className="rounded-full border-transparent bg-card text-foreground"
        />
        <Button
          variant="ghost"
          className="text-on-block hover:bg-on-block/12 hover:text-on-block"
          onClick={onCancel}
        >
          {t("Cancelar")}
        </Button>
      </div>
      <LocationButton onLocate={onPick} />
      {failed && (
        <p className="text-xs text-on-block">{t("No se pudo buscar. Prueba de nuevo.")}</p>
      )}
      {results.length > 0 && (
        <ul className="overflow-hidden rounded-2xl bg-card">
          {results.map((city) => (
            <li key={`${city.latitude},${city.longitude}`}>
              <button
                type="button"
                onClick={() => onPick(city)}
                className="w-full cursor-pointer px-3 py-2 text-left text-sm text-foreground hover:bg-secondary"
              >
                {city.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Tiempo y temperatura de donde estás o de la ciudad elegida (por dispositivo). */
export function WeatherWidget() {
  const { city, weather, status, hydrated, setCity } = useWeather();
  const [picking, setPicking] = useState(false);

  if (!hydrated) return <div className="h-14" aria-hidden="true" />;

  if (picking || !city) {
    if (!picking) {
      return (
        <div className="flex flex-wrap items-center gap-2">
          <LocationButton onLocate={setCity} />
          <Button className={BLOCK_BUTTON} onClick={() => setPicking(true)}>
            <MapPin />
            {t("Elegir ciudad")}
          </Button>
        </div>
      );
    }
    return (
      <CityPicker
        onPick={(next) => {
          setCity(next);
          setPicking(false);
        }}
        onCancel={() => setPicking(false)}
      />
    );
  }

  const info = weather ? describeWeather(weather.code, weather.isDay) : null;
  const Icon = info ? ICONS[info.icon] : Cloud;

  return (
    <div className="flex items-center gap-3">
      <Icon className="size-10 shrink-0 text-on-block" aria-hidden="true" />
      <div className="min-w-0">
        {weather && info ? (
          <>
            <p className="font-display text-3xl font-bold leading-none tabular-nums text-on-block">
              {weather.temperature}°C
            </p>
            <p className="mt-1 text-xs text-on-block">
              {info.label} · {t("máx")} {weather.max}° {t("mín")} {weather.min}°
            </p>
          </>
        ) : (
          <p className="text-sm text-on-block">
            {status === "error" ? t("Tiempo no disponible") : t("Cargando el tiempo…")}
          </p>
        )}
        <button
          type="button"
          onClick={() => setPicking(true)}
          className="mt-0.5 flex cursor-pointer items-center gap-1 text-xs font-medium text-on-block hover:underline"
        >
          {city.auto ? <LocateFixed className="size-3" /> : <MapPin className="size-3" />}
          <span className="truncate">{city.auto ? t("Mi ubicación") : city.name}</span>
        </button>
      </div>
    </div>
  );
}
