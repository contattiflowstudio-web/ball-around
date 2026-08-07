import { createFileRoute } from "@tanstack/react-router";
import { Check, Eye, Inbox, Plus, Star, TrendingUp, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { CalendarioDisponibilita } from "@/components/CalendarioDisponibilita";
import { StatCard } from "@/routes/dashboard.utente";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { SITE } from "@/config/site";
import { CAMPI } from "@/data/campi";

export const Route = createFileRoute("/dashboard/gestore")({
  head: () => ({
    meta: [
      { title: `Area gestore | ${SITE.name}` },
      {
        name: "description",
        content: "Gestisci campi, calendario, richieste di prenotazione, tornei e statistiche.",
      },
      { property: "og:title", content: `Area gestore | ${SITE.name}` },
      { property: "og:description", content: "Dashboard per i centri sportivi." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AreaGestore,
});

type Richiesta = {
  id: string;
  nome: string;
  campo: string;
  data: string;
  ora: string;
  giocatori: number;
  stato: "In attesa" | "Confermata" | "Rifiutata";
};

const INIZIALI: Richiesta[] = [
  { id: "r1", nome: "Marco Tosi", campo: "Green Arena Milano", data: "Ven 14 ago", ora: "21:00", giocatori: 10, stato: "In attesa" },
  { id: "r2", nome: "Luca Bianchi", campo: "Green Arena Milano", data: "Sab 15 ago", ora: "18:30", giocatori: 12, stato: "In attesa" },
  { id: "r3", nome: "Nicolò Serra", campo: "Green Arena Milano", data: "Dom 16 ago", ora: "10:00", giocatori: 14, stato: "Confermata" },
];

function AreaGestore() {
  const [richieste, setRichieste] = useState(INIZIALI);
  const miei = CAMPI.slice(0, 2);

  const aggiorna = (id: string, stato: Richiesta["stato"]) => {
    setRichieste((prev) => prev.map((r) => (r.id === id ? { ...r, stato } : r)));
    toast.success(stato === "Confermata" ? "Richiesta confermata" : "Richiesta rifiutata");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Dashboard gestore</h1>
          <p className="mt-1 text-muted-foreground">Green Arena Milano · 2 campi attivi</p>
        </div>
        <Button variant="hero" onClick={() => toast("Modulo aggiunta campo in arrivo")}>
          <Plus /> Aggiungi campo
        </Button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Visualizzazioni" value="4.238" icon={Eye} />
        <StatCard label="Richieste ricevute" value={richieste.length} icon={Inbox} />
        <StatCard label="Ore prenotate" value="182" icon={TrendingUp} />
        <StatCard label="Voto medio" value="4.8" icon={Star} />
      </div>

      <Tabs defaultValue="richieste" className="mt-8">
        <TabsList className="flex-wrap">
          <TabsTrigger value="richieste">Richieste</TabsTrigger>
          <TabsTrigger value="calendario">Calendario</TabsTrigger>
          <TabsTrigger value="campi">I miei campi</TabsTrigger>
          <TabsTrigger value="statistiche">Statistiche</TabsTrigger>
        </TabsList>

        <TabsContent value="richieste" className="mt-6 space-y-3">
          {richieste.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-card"
            >
              <div>
                <p className="font-semibold">{r.nome}</p>
                <p className="text-sm text-muted-foreground">
                  {r.campo} · {r.data} · {r.ora} · {r.giocatori} giocatori
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge
                  variant={
                    r.stato === "Confermata"
                      ? "default"
                      : r.stato === "Rifiutata"
                        ? "destructive"
                        : "secondary"
                  }
                >
                  {r.stato}
                </Badge>
                {r.stato === "In attesa" && (
                  <>
                    <Button size="sm" variant="hero" onClick={() => aggiorna(r.id, "Confermata")}>
                      <Check /> Accetta
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => aggiorna(r.id, "Rifiutata")}>
                      <X /> Rifiuta
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="calendario" className="mt-6">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <p className="mb-4 text-sm text-muted-foreground">
              Clicca su uno slot libero per bloccarlo o liberarlo.
            </p>
            <CalendarioDisponibilita slug="green-arena-milano" />
          </div>
        </TabsContent>

        <TabsContent value="campi" className="mt-6 grid gap-6 md:grid-cols-2">
          {miei.map((c) => (
            <form
              key={c.id}
              onSubmit={(e) => {
                e.preventDefault();
                toast.success("Campo aggiornato");
              }}
              className="space-y-3 rounded-2xl border border-border bg-card p-6 shadow-card"
            >
              <img
                src={c.foto[0]}
                alt={c.nome}
                loading="lazy"
                width={1024}
                height={768}
                className="h-36 w-full rounded-xl object-cover"
              />
              <div className="space-y-1.5">
                <Label htmlFor={`nome-${c.id}`}>Nome campo</Label>
                <Input id={`nome-${c.id}`} defaultValue={c.nome} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`prezzo-${c.id}`}>Prezzo orario (€)</Label>
                <Input id={`prezzo-${c.id}`} type="number" defaultValue={c.prezzoOra} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`desc-${c.id}`}>Descrizione</Label>
                <Textarea id={`desc-${c.id}`} defaultValue={c.descrizione} rows={3} />
              </div>
              <div className="flex gap-2">
                <Button type="submit" variant="hero" className="flex-1">
                  Salva
                </Button>
                <Button type="button" variant="outline" onClick={() => toast("Upload foto in arrivo")}>
                  Carica foto
                </Button>
              </div>
            </form>
          ))}
        </TabsContent>

        <TabsContent value="statistiche" className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="font-display text-lg font-bold">Ore più prenotate</h2>
            <ul className="mt-4 space-y-3">
              {[
                { ora: "21:00", perc: 92 },
                { ora: "20:00", perc: 78 },
                { ora: "19:00", perc: 54 },
                { ora: "18:00", perc: 31 },
              ].map((o) => (
                <li key={o.ora} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>{o.ora}</span>
                    <span className="font-semibold">{o.perc}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted">
                    <div className="h-full rounded-full bg-pitch-gradient" style={{ width: `${o.perc}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="font-display text-lg font-bold">Campi più richiesti</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {miei.map((c) => (
                <li key={c.id} className="flex justify-between border-b border-border pb-2">
                  <span>{c.nome}</span>
                  <span className="font-semibold">{c.prenotazioniMese} prenotazioni</span>
                </li>
              ))}
            </ul>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
