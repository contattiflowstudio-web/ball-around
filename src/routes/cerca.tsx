import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Map as MapIcon, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { CampoCard } from "@/components/CampoCard";
import { MappaCampi } from "@/components/MappaCampi";
import { SearchBar } from "@/components/SearchBar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { SITE } from "@/config/site";
import { SERVIZI, TIPI_CAMPO } from "@/data/campi";
import { listCampi } from "@/lib/campi.functions";
import { distanzaKm } from "@/lib/mappe";

type Search = { q?: string | undefined; vicino?: boolean | undefined };

const campiQuery = queryOptions({ queryKey: ["campi-pubblici"], queryFn: () => listCampi() });

export const Route = createFileRoute("/cerca")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    q: typeof search["q"] === "string" ? search["q"] : undefined,
    vicino: search["vicino"] === true || search["vicino"] === "true" ? true : undefined,
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(campiQuery),
  head: () => ({
    meta: [
      { title: `Cerca campi da calcetto | ${SITE.name}` },
      {
        name: "description",
        content:
          "Filtra i campi da calcio per città, tipologia, superficie, prezzo e servizi. Mappa interattiva e disponibilità aggiornata.",
      },
      { property: "og:title", content: `Cerca campi da calcetto | ${SITE.name}` },
      {
        property: "og:description",
        content: "Filtri avanzati, mappa e disponibilità per trovare il campo giusto.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-display text-2xl font-bold">Ricerca non disponibile</h1>
      <p className="mt-2 text-sm text-muted-foreground">Ricarica la pagina per riprovare.</p>
    </div>
  ),
  component: Cerca,
});

type Ordinamento = "prezzo" | "nome" | "citta" | "distanza";

function Cerca() {
  const { q, vicino } = Route.useSearch();
  const { data: campi } = useSuspenseQuery(campiQuery);

  const CITTA = useMemo(() => [...new Set(campi.map((c) => c.citta))].sort(), [campi]);

  const [citta, setCitta] = useState<string>(
    q && campi.some((c) => c.citta.toLowerCase() === q.toLowerCase()) ? q : "tutte",
  );
  const [prezzo, setPrezzo] = useState([20, 200]);
  const [tipi, setTipi] = useState<string[]>([]);
  const [coperture, setCoperture] = useState<string[]>([]);
  const [superfici, setSuperfici] = useState<string[]>([]);
  const [servizi, setServizi] = useState<string[]>([]);
  const [ordine, setOrdine] = useState<Ordinamento>("prezzo");
  const [posizione, setPosizione] = useState<{ lat: number; lng: number } | null>(null);

  const toggle = <T,>(list: T[], set: (v: T[]) => void, value: T) =>
    set(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const risultati = useMemo(() => {
    const filtrati = campi.filter((c) => {
      if (citta !== "tutte" && c.citta.toLowerCase() !== citta.toLowerCase()) return false;
      if (c.prezzo_ora < prezzo[0]! || c.prezzo_ora > prezzo[1]!) return false;
      if (tipi.length && !tipi.includes(c.tipo)) return false;
      if (coperture.length && !coperture.includes(c.copertura)) return false;
      if (superfici.length && !superfici.includes(c.superficie)) return false;
      if (servizi.length && !servizi.every((s) => c.servizi.includes(s))) return false;
      return true;
    });

    return filtrati.sort((a, b) => {
      if (ordine === "nome") return a.nome.localeCompare(b.nome);
      if (ordine === "citta") return a.citta.localeCompare(b.citta);
      if (ordine === "distanza" && posizione) {
        return distanzaKm(posizione, a) - distanzaKm(posizione, b);
      }
      return a.prezzo_ora - b.prezzo_ora;
    });
  }, [campi, citta, prezzo, tipi, coperture, superfici, servizi, ordine, posizione]);

  // "Vicino a me" dalla barra di ricerca o dal pulsante sulla mappa.
  useEffect(() => {
    if (!vicino || posizione || typeof navigator === "undefined" || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setPosizione({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      setOrdine("distanza");
    });
  }, [vicino, posizione]);

  const reset = () => {
    setCitta("tutte");
    setPrezzo([20, 200]);
    setTipi([]);
    setCoperture([]);
    setSuperfici([]);
    setServizi([]);
  };

  const Filtri = (
    <div className="space-y-7">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold">Filtri</h2>
        <Button variant="ghost" size="sm" onClick={reset}>
          <X /> Azzera
        </Button>
      </div>

      <div className="space-y-2">
        <Label>Città</Label>
        <Select value={citta} onValueChange={setCitta}>
          <SelectTrigger>
            <SelectValue placeholder="Tutte le città" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tutte">Tutte le città</SelectItem>
            {CITTA.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <FiltroGruppo titolo="Tipo di campo">
        {TIPI_CAMPO.map((t) => (
          <CheckRow key={t} id={t} label={t} checked={tipi.includes(t)} onChange={() => toggle(tipi, setTipi, t)} />
        ))}
      </FiltroGruppo>

      <FiltroGruppo titolo="Struttura">
        {["Coperto", "Scoperto"].map((c) => (
          <CheckRow
            key={c}
            id={c}
            label={c}
            checked={coperture.includes(c)}
            onChange={() => toggle(coperture, setCoperture, c)}
          />
        ))}
      </FiltroGruppo>

      <FiltroGruppo titolo="Superficie">
        {["Sintetico", "Erba naturale"].map((s) => (
          <CheckRow
            key={s}
            id={s}
            label={s}
            checked={superfici.includes(s)}
            onChange={() => toggle(superfici, setSuperfici, s)}
          />
        ))}
      </FiltroGruppo>

      <div className="space-y-3">
        <Label>
          Prezzo: {prezzo[0]}€ - {prezzo[1]}€ / ora
        </Label>
        <Slider value={prezzo} onValueChange={setPrezzo} min={20} max={200} step={5} />
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            value={prezzo[0]}
            onChange={(e) => setPrezzo([Number(e.target.value), prezzo[1]!])}
            aria-label="Prezzo minimo"
          />
          <Input
            type="number"
            value={prezzo[1]}
            onChange={(e) => setPrezzo([prezzo[0]!, Number(e.target.value)])}
            aria-label="Prezzo massimo"
          />
        </div>
      </div>

      <FiltroGruppo titolo="Servizi">
        {SERVIZI.map((s) => (
          <CheckRow
            key={s}
            id={s}
            label={s}
            checked={servizi.includes(s)}
            onChange={() => toggle(servizi, setServizi, s)}
          />
        ))}
      </FiltroGruppo>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold">Cerca campi da calcio</h1>
      <p className="mt-1 text-sm text-muted-foreground">{risultati.length} campi disponibili</p>

      <div className="mt-6">
        <SearchBar compact />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-border bg-card p-5 shadow-card">{Filtri}</div>
        </aside>

        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="lg:hidden">
                  <SlidersHorizontal /> Filtri
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[320px] overflow-y-auto">
                <div className="mt-6">{Filtri}</div>
              </SheetContent>
            </Sheet>

            <div className="ml-auto flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Ordina per</span>
              <Select value={ordine} onValueChange={(v) => setOrdine(v as Ordinamento)}>
                <SelectTrigger className="w-[170px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="prezzo">Prezzo</SelectItem>
                  <SelectItem value="nome">Nome</SelectItem>
                  <SelectItem value="citta">Città</SelectItem>
                  <SelectItem value="distanza" disabled={!posizione}>
                    Distanza da me
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-2xl">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
              <MapIcon className="size-4" /> Mappa dei risultati
              {posizione && <span className="font-normal">· ordinati per distanza da te</span>}
            </div>
            <MappaCampi
              height="h-64 sm:h-80"
              posizione={posizione}
              onPosizione={setPosizione}
              punti={risultati.map((c) => ({
                id: c.id,
                nome: c.nome,
                slug: c.slug,
                indirizzo: `${c.indirizzo}, ${c.citta}`,
                lat: c.lat,
                lng: c.lng,
                prezzo: c.prezzo_ora,
              }))}
            />
          </div>

          {risultati.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center">
              <p className="font-semibold">Nessun campo trovato</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Prova a rimuovere qualche filtro o ad allargare la fascia di prezzo.
              </p>
              <Button className="mt-4" variant="soft" onClick={reset}>
                Azzera filtri
              </Button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {risultati.map((c) => (
                <CampoCard key={c.id} campo={c} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FiltroGruppo({ titolo, children }: { titolo: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3 border-t border-border pt-5">
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{titolo}</p>
      <div className="space-y-2.5">{children}</div>
    </div>
  );
}

function CheckRow({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <Checkbox id={id} checked={checked} onCheckedChange={onChange} />
      <Label htmlFor={id} className="cursor-pointer text-sm font-normal">
        {label}
      </Label>
    </div>
  );
}
