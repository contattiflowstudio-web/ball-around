import { Link, useNavigate } from "@tanstack/react-router";
import { CalendarDays, Clock, LocateFixed, MapPin, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ORARI_COMPLETI } from "@/lib/prenotazioni";

export function SearchBar({ compact = false }: { compact?: boolean }) {
  const navigate = useNavigate();
  const [citta, setCitta] = useState("");
  const [data, setData] = useState("");
  const [ora, setOra] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/cerca", search: { q: citta || undefined } });
  };

  const vicinoAMe = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocalizzazione non disponibile su questo dispositivo");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => {
        toast.success("Posizione rilevata: mostriamo i campi più vicini");
        navigate({ to: "/cerca", search: { vicino: true } });
      },
      () => toast.error("Non riusciamo a rilevare la tua posizione"),
    );
  };

  return (
    <form
      onSubmit={submit}
      className={`grid gap-2 rounded-2xl border border-border bg-card p-2 shadow-lift md:grid-cols-[1.4fr_1fr_1fr_auto] ${
        compact ? "" : "md:p-3"
      }`}
    >
      <div className="relative">
        <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={citta}
          onChange={(e) => setCitta(e.target.value)}
          placeholder="Città o zona"
          aria-label="Città"
          className="h-12 rounded-xl border-0 bg-muted/60 pl-9 text-base focus-visible:ring-1"
        />
        <button
          type="button"
          onClick={vicinoAMe}
          className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-primary transition-colors hover:bg-accent"
        >
          <LocateFixed className="size-3.5" /> Vicino a me
        </button>
      </div>

      <div className="relative">
        <CalendarDays className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="date"
          value={data}
          onChange={(e) => setData(e.target.value)}
          aria-label="Data"
          className="h-12 rounded-xl border-0 bg-muted/60 pl-9 text-base"
        />
      </div>

      <div className="relative">
        <Clock className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
        <Select value={ora} onValueChange={setOra}>
          <SelectTrigger aria-label="Ora" className="h-12 rounded-xl border-0 bg-muted/60 pl-9 text-base">
            <SelectValue placeholder="Orario" />
          </SelectTrigger>
          <SelectContent>
            {ORARI_COMPLETI.map((o) => (
              <SelectItem key={o} value={o}>
                {o}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button type="submit" variant="hero" size="lg" className="h-12 md:px-8">
        <Search /> Cerca
      </Button>
    </form>
  );
}

export function SearchBarLinkFallback() {
  return (
    <Button asChild variant="hero">
      <Link to="/cerca">Cerca campi</Link>
    </Button>
  );
}
