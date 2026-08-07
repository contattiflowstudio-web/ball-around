import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, Clock, MapPin, MessageCircle, Plus, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SITE } from "@/config/site";
import { POSTS, getCampoBySlug } from "@/data/campi";

export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: `Community e partite aperte | ${SITE.name}` },
      {
        name: "description",
        content:
          "Cerchi un portiere, una squadra o due giocatori per stasera? Pubblica il tuo annuncio e unisciti alle partite aperte nella tua zona.",
      },
      { property: "og:title", content: `Community e partite aperte | ${SITE.name}` },
      {
        property: "og:description",
        content: "Trova giocatori, squadre e partite aperte vicino a te.",
      },
    ],
  }),
  component: Community,
});

const SQUADRE = [
  { nome: "FC Naviglio", colori: "Nero / Verde", giocatori: 14, vinte: 18, giocate: 24 },
  { nome: "Real Bicocca", colori: "Bianco / Blu", giocatori: 11, vinte: 12, giocate: 21 },
  { nome: "Atletico Sesto", colori: "Rosso / Nero", giocatori: 16, vinte: 9, giocate: 19 },
];

function Community() {
  const [livello, setLivello] = useState("tutti");
  const [ruolo, setRuolo] = useState("tutti");
  const [zona, setZona] = useState("");

  const filtrati = useMemo(
    () =>
      POSTS.filter(
        (p) =>
          (livello === "tutti" || p.livello === livello) &&
          (ruolo === "tutti" || p.ruoloCercato === ruolo) &&
          (zona === "" || p.zona.toLowerCase().includes(zona.toLowerCase())),
      ),
    [livello, ruolo, zona],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Community</h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            Manca un giocatore? Cerchi una squadra? Pubblica un annuncio e trova compagni di partita
            nella tua zona.
          </p>
        </div>
        <NuovoPost />
      </div>

      <Tabs defaultValue="annunci" className="mt-8">
        <TabsList>
          <TabsTrigger value="annunci">Partite e annunci</TabsTrigger>
          <TabsTrigger value="squadre">Squadre</TabsTrigger>
        </TabsList>

        <TabsContent value="annunci" className="mt-6 space-y-6">
          <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-card sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Livello</Label>
              <Select value={livello} onValueChange={setLivello}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tutti">Tutti i livelli</SelectItem>
                  <SelectItem value="Principiante">Principiante</SelectItem>
                  <SelectItem value="Intermedio">Intermedio</SelectItem>
                  <SelectItem value="Avanzato">Avanzato</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Ruolo cercato</Label>
              <Select value={ruolo} onValueChange={setRuolo}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tutti">Tutti i ruoli</SelectItem>
                  <SelectItem value="Portiere">Portiere</SelectItem>
                  <SelectItem value="Difensore">Difensore</SelectItem>
                  <SelectItem value="Centrocampista">Centrocampista</SelectItem>
                  <SelectItem value="Attaccante">Attaccante</SelectItem>
                  <SelectItem value="Chiunque">Chiunque</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="zona">Zona</Label>
              <Input
                id="zona"
                value={zona}
                onChange={(e) => setZona(e.target.value)}
                placeholder="Es. Navigli"
              />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {filtrati.map((p) => {
              const campo = getCampoBySlug(p.campoSlug);
              return (
                <article
                  key={p.id}
                  className="card-hover rounded-2xl border border-border bg-card p-6 shadow-card"
                >
                  <div className="flex flex-wrap gap-2">
                    <Badge>{p.ruoloCercato}</Badge>
                    <Badge variant="secondary">{p.livello}</Badge>
                    <Badge variant="outline">{p.postiRimasti} posti rimasti</Badge>
                  </div>
                  <h2 className="mt-3 font-display text-lg font-bold">{p.titolo}</h2>
                  <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <MapPin className="size-4" /> {campo?.nome} · {p.zona}
                    </li>
                    <li className="flex items-center gap-2">
                      <CalendarDays className="size-4" /> {p.data}
                    </li>
                    <li className="flex items-center gap-2">
                      <Clock className="size-4" /> {p.ora}
                    </li>
                    <li className="flex items-center gap-2">
                      <Users className="size-4" /> Organizzata da {p.organizzatore}
                    </li>
                  </ul>
                  <div className="mt-5 flex gap-2">
                    <Button
                      variant="hero"
                      className="flex-1"
                      onClick={() => toast.success("Richiesta di partecipazione inviata!")}
                    >
                      Partecipa
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => toast("Apriremo la chat con l'organizzatore")}
                    >
                      <MessageCircle /> Contatta
                    </Button>
                  </div>
                </article>
              );
            })}
            {filtrati.length === 0 && (
              <p className="text-sm text-muted-foreground">Nessun annuncio con questi filtri.</p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="squadre" className="mt-6">
          <div className="grid gap-6 md:grid-cols-3">
            {SQUADRE.map((s) => (
              <div
                key={s.nome}
                className="card-hover rounded-2xl border border-border bg-card p-6 shadow-card"
              >
                <div className="grid size-14 place-items-center rounded-2xl bg-pitch-gradient font-display text-xl font-black text-primary-foreground">
                  {s.nome
                    .split(" ")
                    .map((w) => w[0])
                    .join("")}
                </div>
                <h2 className="mt-4 font-display text-lg font-bold">{s.nome}</h2>
                <p className="text-sm text-muted-foreground">{s.colori}</p>
                <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <Stat label="Giocatori" value={s.giocatori} />
                  <Stat label="Vinte" value={s.vinte} />
                  <Stat label="Giocate" value={s.giocate} />
                </dl>
                <Button variant="soft" className="mt-5 w-full" onClick={() => toast("Richiesta inviata")}>
                  Unisciti alla squadra
                </Button>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-muted p-3">
      <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </dt>
      <dd className="font-display text-lg font-bold">{value}</dd>
    </div>
  );
}

function NuovoPost() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="hero" size="lg">
          <Plus /> Pubblica annuncio
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Pubblica un annuncio</DialogTitle>
          <DialogDescription>
            Descrivi la partita e chi stai cercando: gli altri giocatori potranno unirsi.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            setOpen(false);
            toast.success("Annuncio pubblicato nella community!");
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="titolo">Titolo</Label>
            <Input id="titolo" required placeholder="Mancano 2 giocatori venerdì sera" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="data-post">Data</Label>
              <Input id="data-post" type="date" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ora-post">Ora</Label>
              <Input id="ora-post" type="time" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="posti">Posti disponibili</Label>
              <Input id="posti" type="number" min={1} defaultValue={2} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contatto">Contatto</Label>
              <Input id="contatto" placeholder="333 1234567" />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" variant="hero" className="w-full">
              Pubblica
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
