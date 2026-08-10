import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";

export type EventoCalendario = {
  id: string;
  data: string; // ISO YYYY-MM-DD
  ora: string;
  stato: string;
  titolo: string;
  sottotitolo?: string | undefined;
};

const MESI = [
  "Gennaio",
  "Febbraio",
  "Marzo",
  "Aprile",
  "Maggio",
  "Giugno",
  "Luglio",
  "Agosto",
  "Settembre",
  "Ottobre",
  "Novembre",
  "Dicembre",
];

const GIORNI = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const colore = (stato: string) =>
  stato === "confermata"
    ? "bg-success/15 text-success border-success/30"
    : stato === "rifiutata"
      ? "bg-destructive/12 text-destructive border-destructive/30"
      : "bg-warning/20 text-warning-foreground border-warning/40";

export function CalendarioMensile({
  eventi,
  onSelect,
}: {
  eventi: EventoCalendario[];
  onSelect?: (id: string) => void;
}) {
  const oggi = new Date();
  const [mese, setMese] = useState(() => new Date(oggi.getFullYear(), oggi.getMonth(), 1));

  const celle = useMemo(() => {
    const primo = new Date(mese.getFullYear(), mese.getMonth(), 1);
    const offset = (primo.getDay() + 6) % 7;
    const giorniMese = new Date(mese.getFullYear(), mese.getMonth() + 1, 0).getDate();
    const out: (Date | null)[] = Array.from({ length: offset }, () => null);
    for (let g = 1; g <= giorniMese; g++) out.push(new Date(mese.getFullYear(), mese.getMonth(), g));
    while (out.length % 7 !== 0) out.push(null);
    return out;
  }, [mese]);

  const perGiorno = useMemo(() => {
    const map = new Map<string, EventoCalendario[]>();
    for (const e of eventi) {
      const list = map.get(e.data) ?? [];
      list.push(e);
      map.set(e.data, list);
    }
    for (const list of map.values()) list.sort((a, b) => a.ora.localeCompare(b.ora));
    return map;
  }, [eventi]);

  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-card sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold">
          {MESI[mese.getMonth()]} {mese.getFullYear()}
        </h2>
        <div className="flex items-center gap-2">
          <Button
            size="icon"
            variant="outline"
            aria-label="Mese precedente"
            onClick={() => setMese(new Date(mese.getFullYear(), mese.getMonth() - 1, 1))}
          >
            <ChevronLeft />
          </Button>
          <Button
            size="sm"
            variant="soft"
            onClick={() => setMese(new Date(oggi.getFullYear(), oggi.getMonth(), 1))}
          >
            Oggi
          </Button>
          <Button
            size="icon"
            variant="outline"
            aria-label="Mese successivo"
            onClick={() => setMese(new Date(mese.getFullYear(), mese.getMonth() + 1, 1))}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <div className="min-w-[680px]">
          <div className="grid grid-cols-7 gap-1.5">
            {GIORNI.map((g) => (
              <div
                key={g}
                className="pb-1 text-center text-xs font-bold uppercase tracking-wider text-muted-foreground"
              >
                {g}
              </div>
            ))}
            {celle.map((d, i) => {
              if (!d) return <div key={`v-${i}`} className="min-h-24 rounded-xl bg-muted/20" />;
              const key = iso(d);
              const list = perGiorno.get(key) ?? [];
              const isOggi = key === iso(oggi);
              return (
                <div
                  key={key}
                  className={`min-h-24 rounded-xl border p-1.5 ${
                    isOggi ? "border-primary bg-primary/5" : "border-border bg-background"
                  }`}
                >
                  <div className="mb-1 text-right text-[11px] font-bold text-muted-foreground">
                    {d.getDate()}
                  </div>
                  <div className="space-y-1">
                    {list.slice(0, 3).map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        onClick={() => onSelect?.(e.id)}
                        title={`${e.ora} · ${e.titolo}${e.sottotitolo ? ` · ${e.sottotitolo}` : ""}`}
                        className={`block w-full truncate rounded-md border px-1.5 py-1 text-left text-[10px] font-semibold ${colore(e.stato)}`}
                      >
                        {e.ora} {e.titolo}
                      </button>
                    ))}
                    {list.length > 3 && (
                      <p className="px-1 text-[10px] text-muted-foreground">+{list.length - 3} altre</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
