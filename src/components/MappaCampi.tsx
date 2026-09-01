import type * as LeafletNS from "leaflet";
import { Apple, LocateFixed, Navigation } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { appleMapsUrl, googleMapsUrl } from "@/lib/mappe";

import "leaflet/dist/leaflet.css";

export type PuntoMappa = {
  id: string;
  nome: string;
  lat: number;
  lng: number;
  prezzo?: number;
  slug?: string;
  indirizzo?: string;
};

type Props = {
  punti: PuntoMappa[];
  height?: string;
  /** Etichetta/indirizzo per i pulsanti di navigazione (pagina campo). */
  indicazioni?: string;
  /** Mostra il pulsante "Vicino a me" e notifica la posizione al parent. */
  posizione?: { lat: number; lng: number } | null;
  onPosizione?: (p: { lat: number; lng: number }) => void;
};

export function MappaCampi({ punti, height = "h-full", indicazioni, posizione, onPosizione }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletNS.Map | null>(null);
  const layerRef = useRef<LeafletNS.LayerGroup | null>(null);
  const meRef = useRef<LeafletNS.Marker | null>(null);
  const [L, setL] = useState<typeof LeafletNS | null>(null);

  // Leaflet richiede window: caricamento solo lato client.
  useEffect(() => {
    let vivo = true;
    void import("leaflet").then((mod) => {
      if (vivo) setL((mod.default ?? mod) as typeof LeafletNS);
    });
    return () => {
      vivo = false;
    };
  }, []);

  useEffect(() => {
    if (!L || !containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, { scrollWheelZoom: false, attributionControl: true }).setView(
      [45.4642, 9.19],
      12,
    );
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      meRef.current = null;
    };
  }, [L]);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!L || !map || !layer) return;
    layer.clearLayers();
    if (punti.length === 0) return;

    punti.forEach((p) => {
      const etichetta = p.prezzo ? `${p.prezzo}€` : p.nome;
      const icon = L.divIcon({
        className: "",
        html: `<span style="display:inline-block;white-space:nowrap;transform:translate(-50%,-140%);background:var(--ink);color:var(--ink-foreground);padding:4px 10px;border-radius:9999px;font-size:12px;font-weight:700;box-shadow:0 4px 12px rgba(0,0,0,.25);border:2px solid rgba(255,255,255,.85)">${etichetta}</span>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });
      const popup = `
        <div style="min-width:180px">
          <strong>${p.nome}</strong>
          ${p.indirizzo ? `<div style="color:#666;font-size:12px">${p.indirizzo}</div>` : ""}
          ${p.slug ? `<div style="margin-top:6px"><a href="/campo/${p.slug}" style="font-weight:600">Vedi campo e prenota →</a></div>` : ""}
          <div style="margin-top:6px;display:flex;gap:10px;font-size:12px">
            <a href="${googleMapsUrl(p.lat, p.lng, p.nome)}" target="_blank" rel="noopener noreferrer">Google Maps</a>
            <a href="${appleMapsUrl(p.lat, p.lng, p.nome)}" target="_blank" rel="noopener noreferrer">Apple Maps</a>
          </div>
        </div>`;
      L.marker([p.lat, p.lng], { icon, title: p.nome }).addTo(layer).bindPopup(popup);
    });

    const bounds = L.latLngBounds(punti.map((p) => [p.lat, p.lng] as [number, number]));
    if (posizione) bounds.extend([posizione.lat, posizione.lng]);
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: punti.length === 1 ? 15 : 14 });
  }, [L, punti, posizione]);

  useEffect(() => {
    const map = mapRef.current;
    if (!L || !map) return;
    if (meRef.current) {
      meRef.current.remove();
      meRef.current = null;
    }
    if (!posizione) return;
    meRef.current = L.marker([posizione.lat, posizione.lng], {
      icon: L.divIcon({
        className: "",
        html: '<span style="display:block;width:16px;height:16px;border-radius:9999px;background:#2563eb;border:3px solid white;box-shadow:0 0 0 3px rgba(37,99,235,.3)"></span>',
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      }),
      title: "La tua posizione",
    }).addTo(map);
  }, [L, posizione]);

  const localizza = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocalizzazione non disponibile su questo dispositivo");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onPosizione?.({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        toast.success("Posizione rilevata");
      },
      () => toast.error("Non riusciamo a rilevare la tua posizione"),
    );
  };

  const primo = punti[0];

  return (
    <div className={`relative w-full overflow-hidden rounded-2xl border border-border bg-muted ${height}`}>
      <div ref={containerRef} className="absolute inset-0 z-0" />

      {onPosizione && (
        <div className="absolute right-3 top-3 z-[500]">
          <Button size="sm" variant="secondary" className="shadow-lift" onClick={localizza}>
            <LocateFixed /> Vicino a me
          </Button>
        </div>
      )}

      {indicazioni && primo && (
        <div className="absolute bottom-3 left-3 right-3 z-[500] flex flex-wrap items-center justify-between gap-2 rounded-xl bg-card/95 p-3 shadow-card backdrop-blur">
          <p className="truncate text-sm font-medium">{indicazioni}</p>
          <div className="flex gap-2">
            <Button asChild size="sm" variant="soft">
              <a href={googleMapsUrl(primo.lat, primo.lng, primo.nome)} target="_blank" rel="noopener noreferrer">
                <Navigation /> Google Maps
              </a>
            </Button>
            <Button asChild size="sm" variant="outline">
              <a href={appleMapsUrl(primo.lat, primo.lng, primo.nome)} target="_blank" rel="noopener noreferrer">
                <Apple /> Apple Maps
              </a>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
