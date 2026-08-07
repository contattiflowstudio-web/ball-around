import { MapPin, Navigation } from "lucide-react";

import { Button } from "@/components/ui/button";

type Punto = { id: string; nome: string; lat: number; lng: number; prezzo?: number };

/**
 * Mappa stilizzata (placeholder). L'integrazione con una mappa reale
 * (Mapbox / Leaflet) potrà sostituire questo componente senza toccare le pagine.
 */
export function MappaCampi({
  punti,
  height = "h-full",
  indicazioni,
}: {
  punti: Punto[];
  height?: string;
  indicazioni?: string;
}) {
  const lats = punti.map((p) => p.lat);
  const lngs = punti.map((p) => p.lng);
  const minLat = Math.min(...lats) - 0.01;
  const maxLat = Math.max(...lats) + 0.01;
  const minLng = Math.min(...lngs) - 0.01;
  const maxLng = Math.max(...lngs) + 0.01;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-border bg-muted bg-pitch-lines ${height}`}
    >
      <div className="absolute inset-0 bg-turf-stripes opacity-60" />
      {punti.map((p) => {
        const left = ((p.lng - minLng) / (maxLng - minLng || 1)) * 100;
        const top = (1 - (p.lat - minLat) / (maxLat - minLat || 1)) * 100;
        return (
          <div
            key={p.id}
            className="absolute -translate-x-1/2 -translate-y-full"
            style={{ left: `${left}%`, top: `${top}%` }}
          >
            <span className="flex items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-xs font-bold text-ink-foreground shadow-lift">
              <MapPin className="size-3" />
              {p.prezzo ? `${p.prezzo}€` : p.nome}
            </span>
          </div>
        );
      })}
      {indicazioni && (
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3 rounded-xl bg-card/95 p-3 shadow-card backdrop-blur">
          <p className="truncate text-sm font-medium">{indicazioni}</p>
          <Button asChild size="sm" variant="soft">
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(indicazioni)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Navigation /> Indicazioni
            </a>
          </Button>
        </div>
      )}
    </div>
  );
}
