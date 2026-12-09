import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, Clock, MapPin, Plus, Trash2, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { SITE } from "@/config/site";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { ORARI_COMPLETI } from "@/lib/prenotazioni";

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
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Community,
});

type Partita = {
  id: string;
  titolo: string;
  zona: string;
  data: string;
  ora: string;
  livello: string;
  ruolo_cercato: string;
  posti_totali: number;
  note: string;
  contatto: string;
  organizzatore_id: string | null;
  organizzatore_nome: string;
  campi: { nome: string; slug: string; citta: string } | null;
};

type Iscrizione = { id: string; partita_id: string; user_id: string | null; nome: string };
type ConteggioPartita = { partita_id: string; partecipanti: number };

const LIVELLI = ["Principiante", "Intermedio", "Avanzato"];
const RUOLI = ["Chiunque", "Portiere", "Difensore", "Centrocampista", "Attaccante"];

function Community() {
  const { user, profilo, ruoli } = useAuth();
  const qc = useQueryClient();
  const [livello, setLivello] = useState("tutti");
  const [ruolo, setRuolo] = useState("tutti");
  const [zona, setZona] = useState("");

  const oggi = new Date().toISOString().slice(0, 10);

  const { data: partite = [], isLoading } = useQuery({
    queryKey: ["partite"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("partite")
        .select(
          "id, titolo, zona, data, ora, livello, ruolo_cercato, posti_totali, note, contatto, organizzatore_id, organizzatore_nome, campi(nome, slug, citta)",
        )
        .gte("data", oggi)
        .order("data");
      if (error) throw error;
      return (data ?? []) as unknown as Partita[];
    },
  });

  const { data: conteggi = [] } = useQuery({
    queryKey: ["partite-conteggi"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("partite_partecipanti_publici")
        .select("partita_id, partecipanti");
      if (error) throw error;
      return (data ?? []) as ConteggioPartita[];
    },
  });

  const { data: iscrizioni = [] } = useQuery({
    queryKey: ["partite-iscrizioni", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("partite_iscrizioni")
        .select("id, partita_id, user_id, nome");
      if (error) throw error;
      return (data ?? []) as Iscrizione[];
    },
  });

  const partecipa = useMutation({
    mutationFn: async (partitaId: string) => {
      const { error } = await supabase.from("partite_iscrizioni").insert({
        partita_id: partitaId,
        user_id: user!.id,
        nome: profilo?.nome ?? "Giocatore",
        telefono: profilo?.telefono ?? "",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Ti sei unito alla partita!");
      void qc.invalidateQueries({ queryKey: ["partite-iscrizioni"] });
      void qc.invalidateQueries({ queryKey: ["partite-conteggi"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const annulla = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("partite_iscrizioni").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Partecipazione annullata");
      void qc.invalidateQueries({ queryKey: ["partite-iscrizioni"] });
      void qc.invalidateQueries({ queryKey: ["partite-conteggi"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const eliminaPartita = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("partite").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Annuncio rimosso");
      void qc.invalidateQueries({ queryKey: ["partite"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const filtrate = useMemo(
    () =>
      partite.filter(
        (p) =>
          (livello === "tutti" || p.livello === livello) &&
          (ruolo === "tutti" || p.ruolo_cercato === ruolo) &&
          (zona === "" ||
            p.zona.toLowerCase().includes(zona.toLowerCase()) ||
            (p.campi?.citta ?? "").toLowerCase().includes(zona.toLowerCase())),
      ),
    [partite, livello, ruolo, zona],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Community</h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            Manca un giocatore? Cerchi una squadra? Pubblica un annuncio reale e trova compagni di
            partita nella tua zona.
          </p>
        </div>
        {user ? (
          <NuovaPartita />
        ) : (
          <Button asChild variant="hero" size="lg">
            <Link to="/accedi">Accedi per pubblicare</Link>
          </Button>
        )}
      </div>

      <div className="mt-8 grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-card sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label>Livello</Label>
          <Select value={livello} onValueChange={setLivello}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tutti">Tutti i livelli</SelectItem>
              {LIVELLI.map((l) => (
                <SelectItem key={l} value={l}>
                  {l}
                </SelectItem>
              ))}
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
              {RUOLI.map((r) => (
                <SelectItem key={r} value={r}>
                  {r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="zona">Zona</Label>
          <Input
            id="zona"
            value={zona}
            onChange={(e) => setZona(e.target.value)}
            placeholder="Es. Milano"
          />
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {isLoading && <p className="text-sm text-muted-foreground">Caricamento partite…</p>}
        {!isLoading && filtrate.length === 0 && (
          <p className="text-sm text-muted-foreground">Nessuna partita aperta con questi filtri.</p>
        )}
        {filtrate.map((p) => {
          const numeroIscritti = conteggi.find((c) => c.partita_id === p.id)?.partecipanti ?? 0;
          const mia = iscrizioni.find((i) => i.partita_id === p.id && i.user_id === user?.id);
          const puoVederePartecipanti =
            !!user && (p.organizzatore_id === user.id || ruoli.includes("admin"));
          const iscritti = puoVederePartecipanti
            ? iscrizioni.filter((i) => i.partita_id === p.id)
            : [];
          const rimasti = Math.max(0, p.posti_totali - numeroIscritti);
          return (
            <article
              key={p.id}
              className="card-hover rounded-2xl border border-border bg-card p-6 shadow-card"
            >
              <div className="flex flex-wrap gap-2">
                <Badge>{p.ruolo_cercato}</Badge>
                <Badge variant="secondary">{p.livello}</Badge>
                <Badge variant="outline">
                  {rimasti} post{rimasti === 1 ? "o" : "i"} rimast{rimasti === 1 ? "o" : "i"}
                </Badge>
              </div>
              <h2 className="mt-3 font-display text-lg font-bold">{p.titolo}</h2>
              <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <MapPin className="size-4" />
                  {p.campi ? (
                    <Link to="/campo/$slug" params={{ slug: p.campi.slug }} className="hover:underline">
                      {p.campi.nome}
                    </Link>
                  ) : (
                    "Campo da definire"
                  )}
                  {p.zona ? ` · ${p.zona}` : ""}
                </li>
                <li className="flex items-center gap-2">
                  <CalendarDays className="size-4" /> {p.data}
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="size-4" /> {p.ora}
                </li>
                <li className="flex items-center gap-2">
                  <Users className="size-4" /> Organizzata da {p.organizzatore_nome}
                  {p.contatto ? ` · ${p.contatto}` : ""}
                </li>
              </ul>
              {p.note && <p className="mt-3 text-sm italic text-muted-foreground">“{p.note}”</p>}
              {iscritti.length > 0 && (
                <p className="mt-3 text-xs text-muted-foreground">
                  Partecipanti: {iscritti.map((i) => i.nome || "Giocatore").join(", ")}
                </p>
              )}
              <div className="mt-5 flex flex-wrap gap-2">
                {!user && (
                  <Button asChild variant="hero" className="flex-1">
                    <Link to="/accedi">Accedi per partecipare</Link>
                  </Button>
                )}
                {user && mia && (
                  <Button variant="outline" className="flex-1" onClick={() => annulla.mutate(mia.id)}>
                    Annulla partecipazione
                  </Button>
                )}
                {user && !mia && (
                  <Button
                    variant="hero"
                    className="flex-1"
                    disabled={rimasti === 0 || partecipa.isPending}
                    onClick={() => partecipa.mutate(p.id)}
                  >
                    {rimasti === 0 ? "Completa" : "Partecipa"}
                  </Button>
                )}
                {user?.id === p.organizzatore_id && (
                  <Button variant="outline" size="icon" aria-label="Elimina annuncio" onClick={() => eliminaPartita.mutate(p.id)}>
                    <Trash2 />
                  </Button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function NuovaPartita() {
  const { user, profilo } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [campoId, setCampoId] = useState("");
  const [livello, setLivello] = useState("Intermedio");
  const [ruolo, setRuolo] = useState("Chiunque");
  const [ora, setOra] = useState("21:00");

  const { data: campi = [] } = useQuery({
    queryKey: ["campi-pubblici-select"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campi")
        .select("id, nome, citta")
        .eq("pubblicato", true)
        .order("nome");
      if (error) throw error;
      return data ?? [];
    },
  });

  const crea = useMutation({
    mutationFn: async (form: { titolo: string; data: string; posti: number; note: string; contatto: string; zona: string }) => {
      const { error } = await supabase.from("partite").insert({
        organizzatore_id: user!.id,
        organizzatore_nome: profilo?.nome ?? "Giocatore",
        campo_id: campoId || null,
        titolo: form.titolo,
        zona: form.zona,
        data: form.data,
        ora,
        livello,
        ruolo_cercato: ruolo,
        posti_totali: form.posti,
        note: form.note,
        contatto: form.contatto,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Annuncio pubblicato nella community!");
      setOpen(false);
      void qc.invalidateQueries({ queryKey: ["partite"] });
      void qc.invalidateQueries({ queryKey: ["partite-conteggi"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button variant="hero" size="lg" onClick={() => setOpen(true)}>
        <Plus /> Pubblica annuncio
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Pubblica un annuncio</DialogTitle>
          <DialogDescription>
            Descrivi la partita e chi stai cercando: gli altri giocatori potranno unirsi davvero.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            crea.mutate({
              titolo: String(f.get("titolo")),
              data: String(f.get("data")),
              posti: Number(f.get("posti")),
              note: String(f.get("note") ?? ""),
              contatto: String(f.get("contatto") ?? ""),
              zona: String(f.get("zona") ?? ""),
            });
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="titolo">Titolo</Label>
            <Input id="titolo" name="titolo" required placeholder="Mancano 2 giocatori venerdì sera" />
          </div>
          <div className="space-y-1.5">
            <Label>Campo</Label>
            <Select value={campoId} onValueChange={setCampoId}>
              <SelectTrigger>
                <SelectValue placeholder="Scegli un campo" />
              </SelectTrigger>
              <SelectContent>
                {campi.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.nome} · {c.citta}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="data-post">Data</Label>
              <Input id="data-post" name="data" type="date" required />
            </div>
            <div className="space-y-1.5">
              <Label>Ora</Label>
              <Select value={ora} onValueChange={setOra}>
                <SelectTrigger>
                  <SelectValue />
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
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Livello</Label>
              <Select value={livello} onValueChange={setLivello}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LIVELLI.map((l) => (
                    <SelectItem key={l} value={l}>
                      {l}
                    </SelectItem>
                  ))}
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
                  {RUOLI.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="posti">Posti</Label>
              <Input id="posti" name="posti" type="number" min={1} defaultValue={2} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="zona">Zona</Label>
              <Input id="zona" name="zona" placeholder="Navigli" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contatto">Contatto</Label>
              <Input id="contatto" name="contatto" placeholder="333 1234567" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="note">Note</Label>
            <Textarea id="note" name="note" rows={2} placeholder="Livello amatoriale, si gioca tranquilli" />
          </div>
          <DialogFooter>
            <Button type="submit" variant="hero" className="w-full" disabled={crea.isPending}>
              Pubblica
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
