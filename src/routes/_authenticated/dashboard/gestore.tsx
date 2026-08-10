import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Inbox, LayoutGrid, Pencil, Plus, TrendingUp, X } from "lucide-react";
import { Fragment, useState } from "react";
import { toast } from "sonner";

import { CalendarioMensile } from "@/components/CalendarioMensile";
import { GestioneTornei } from "@/components/GestioneTornei";
import { ModificaPrenotazione } from "@/components/ModificaPrenotazione";
import { StatCard } from "@/components/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { SITE } from "@/config/site";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { fotoSrc } from "@/lib/foto";
import { FASCE_ORARIE, prossimiGiorni, STATO_LABEL, statoVariant } from "@/lib/prenotazioni";

export const Route = createFileRoute("/_authenticated/dashboard/gestore")({
  head: () => ({
    meta: [
      { title: `Area gestore | ${SITE.name}` },
      {
        name: "description",
        content: "Gestisci i tuoi campi, il calendario e le richieste di prenotazione in tempo reale.",
      },
      { property: "og:title", content: `Area gestore | ${SITE.name}` },
      { property: "og:description", content: "Dashboard per i centri sportivi." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AreaGestore,
});

type Campo = {
  id: string;
  slug: string;
  nome: string;
  citta: string;
  indirizzo: string;
  prezzo_ora: number;
  descrizione: string;
  foto: string[];
  pubblicato: boolean;
};

type Prenotazione = {
  id: string;
  campo_id: string;
  data: string;
  ora: string;
  giocatori: number;
  stato: string;
  note: string | null;
  nome_contatto: string;
  telefono_contatto: string;
  campi: { nome: string } | null;
};

function AreaGestore() {
  const { user, ruoli, profilo } = useAuth();
  const qc = useQueryClient();
  const isGestore = ruoli.includes("gestore") || ruoli.includes("admin");

  const { data: campi = [] } = useQuery({
    queryKey: ["campi-gestore", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campi")
        .select("id, slug, nome, citta, indirizzo, prezzo_ora, descrizione, foto, pubblicato")
        .eq("owner_id", user!.id)
        .order("created_at");
      if (error) throw error;
      return (data ?? []) as unknown as Campo[];
    },
  });

  const ids = campi.map((c) => c.id);

  const { data: prenotazioni = [] } = useQuery({
    queryKey: ["prenotazioni-gestore", ids.join(",")],
    enabled: ids.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("prenotazioni")
        .select("id, campo_id, data, ora, giocatori, stato, note, nome_contatto, telefono_contatto, campi(nome)")
        .in("campo_id", ids)
        .order("data");
      if (error) throw error;
      return (data ?? []) as unknown as Prenotazione[];
    },
  });

  const aggiorna = useMutation({
    mutationFn: async ({ id, stato }: { id: string; stato: string }) => {
      const { error } = await supabase.from("prenotazioni").update({ stato }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Richiesta aggiornata");
      void qc.invalidateQueries({ queryKey: ["prenotazioni-gestore"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const salvaCampo = useMutation({
    mutationFn: async (c: {
      id: string;
      nome: string;
      citta: string;
      indirizzo: string;
      prezzo_ora: number;
      descrizione: string;
      pubblicato: boolean;
    }) => {
      const { error } = await supabase
        .from("campi")
        .update({
          nome: c.nome,
          prezzo_ora: c.prezzo_ora,
          descrizione: c.descrizione,
          citta: c.citta,
          indirizzo: c.indirizzo,
          pubblicato: c.pubblicato,
        })
        .eq("id", c.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Campo aggiornato");
      void qc.invalidateQueries({ queryKey: ["campi-gestore"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const [nuovo, setNuovo] = useState(false);
  const creaCampo = useMutation({
    mutationFn: async (form: { nome: string; citta: string; indirizzo: string; prezzo: number }) => {
      const slug =
        form.nome
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") + `-${Math.random().toString(36).slice(2, 6)}`;
      const { error } = await supabase.from("campi").insert({
        owner_id: user!.id,
        slug,
        nome: form.nome,
        citta: form.citta,
        indirizzo: form.indirizzo,
        prezzo_ora: form.prezzo,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Campo creato e pubblicato");
      setNuovo(false);
      void qc.invalidateQueries({ queryKey: ["campi-gestore"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const attesa = prenotazioni.filter((p) => p.stato === "in_attesa");
  const confermate = prenotazioni.filter((p) => p.stato === "confermata");
  const giorni = prossimiGiorni(7);
  const [campoCal, setCampoCal] = useState<string | null>(null);
  const [slotSel, setSlotSel] = useState<string | null>(null);
  const [modificaId, setModificaId] = useState<string | null>(null);
  const calId = campoCal ?? campi[0]?.id ?? null;
  const dettaglio = prenotazioni.find((p) => p.id === slotSel) ?? null;
  const inModifica = prenotazioni.find((p) => p.id === modificaId) ?? null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Dashboard gestore</h1>
          <p className="mt-1 text-muted-foreground">
            {profilo?.nome} · {campi.length} camp{campi.length === 1 ? "o" : "i"} attiv{campi.length === 1 ? "o" : "i"}
          </p>
        </div>
        <Button variant="hero" onClick={() => setNuovo((v) => !v)} disabled={!isGestore}>
          <Plus /> Aggiungi campo
        </Button>
      </div>

      {!isGestore && (
        <p className="mt-6 rounded-2xl border border-warning/40 bg-warning/10 p-4 text-sm">
          Il tuo account non ha ancora il ruolo <strong>gestore</strong>. Chiedi a un amministratore di
          abilitarlo per pubblicare campi.
        </p>
      )}

      {nuovo && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            creaCampo.mutate({
              nome: String(f.get("nome")),
              citta: String(f.get("citta")),
              indirizzo: String(f.get("indirizzo")),
              prezzo: Number(f.get("prezzo")),
            });
          }}
          className="mt-6 grid gap-4 rounded-2xl border border-border bg-card p-6 shadow-card sm:grid-cols-2"
        >
          <div className="space-y-1.5">
            <Label htmlFor="nome">Nome campo</Label>
            <Input id="nome" name="nome" required placeholder="Green Arena Milano" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="citta">Città</Label>
            <Input id="citta" name="citta" required placeholder="Milano" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="indirizzo">Indirizzo</Label>
            <Input id="indirizzo" name="indirizzo" required placeholder="Via dei Platani 24" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prezzo">Prezzo orario (€)</Label>
            <Input id="prezzo" name="prezzo" type="number" required defaultValue={70} />
          </div>
          <Button type="submit" variant="hero" className="sm:col-span-2" disabled={creaCampo.isPending}>
            Pubblica campo
          </Button>
        </form>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Campi" value={campi.length} icon={LayoutGrid} />
        <StatCard label="Richieste in attesa" value={attesa.length} icon={Inbox} />
        <StatCard label="Confermate" value={confermate.length} icon={Check} />
        <StatCard label="Incasso stimato" value={`${confermate.length * (campi[0]?.prezzo_ora ?? 0)}€`} icon={TrendingUp} />
      </div>

      <Tabs defaultValue="richieste" className="mt-8">
        <TabsList className="flex-wrap">
          <TabsTrigger value="richieste">Richieste</TabsTrigger>
          <TabsTrigger value="calendario">Settimana</TabsTrigger>
          <TabsTrigger value="mese">Mese</TabsTrigger>
          <TabsTrigger value="campi">I miei campi</TabsTrigger>
          <TabsTrigger value="tornei">Tornei</TabsTrigger>
        </TabsList>

        <TabsContent value="richieste" className="mt-6 space-y-3">
          {prenotazioni.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Nessuna richiesta ricevuta. Le prenotazioni dei giocatori compariranno qui in tempo reale.
            </p>
          )}
          {prenotazioni.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-card"
            >
              <div>
                <p className="font-semibold">{r.nome_contatto || "Giocatore"}</p>
                <p className="text-sm text-muted-foreground">
                  {r.campi?.nome} · {r.data} · {r.ora} · {r.giocatori} giocatori
                  {r.telefono_contatto ? ` · ${r.telefono_contatto}` : ""}
                </p>
                {r.note && <p className="mt-1 text-sm italic text-muted-foreground">“{r.note}”</p>}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={statoVariant(r.stato)}>{STATO_LABEL[r.stato] ?? r.stato}</Badge>
                {r.stato !== "confermata" && (
                  <Button size="sm" variant="hero" onClick={() => aggiorna.mutate({ id: r.id, stato: "confermata" })}>
                    <Check /> Accetta
                  </Button>
                )}
                {r.stato !== "rifiutata" && (
                  <Button size="sm" variant="outline" onClick={() => aggiorna.mutate({ id: r.id, stato: "rifiutata" })}>
                    <X /> Rifiuta
                  </Button>
                )}
                <Button size="sm" variant="soft" onClick={() => setModificaId(r.id)}>
                  <Pencil /> Modifica
                </Button>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="calendario" className="mt-6">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <div className="mb-4 flex flex-wrap gap-2">
              {campi.map((c) => (
                <Button
                  key={c.id}
                  size="sm"
                  variant={calId === c.id ? "hero" : "outline"}
                  onClick={() => setCampoCal(c.id)}
                >
                  {c.nome}
                </Button>
              ))}
            </div>
            {!calId && <p className="text-sm text-muted-foreground">Aggiungi un campo per vedere il calendario.</p>}
            {calId && (
              <div className="overflow-x-auto">
                <div className="min-w-[620px] grid grid-cols-[64px_repeat(7,1fr)] gap-1.5">
                  <div />
                  {giorni.map((g) => (
                    <div key={g.iso} className="pb-1 text-center text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      {g.label}
                    </div>
                  ))}
                  {FASCE_ORARIE.map((f) => (
                    <Fragment key={f}>
                      <div className="flex items-center text-xs font-semibold text-muted-foreground">
                        {f}
                      </div>
                      {giorni.map((g) => {
                        const p = prenotazioni.find(
                          (x) => x.campo_id === calId && x.data === g.iso && x.ora === f && x.stato !== "rifiutata",
                        );
                        const cls = !p
                          ? "bg-success/15 text-success border-success/30"
                          : p.stato === "confermata"
                            ? "bg-destructive/12 text-destructive border-destructive/30"
                            : "bg-warning/20 text-warning-foreground border-warning/40";
                        return (
                          <button
                            type="button"
                            key={g.iso + f}
                            disabled={!p}
                            onClick={() => p && setSlotSel(p.id)}
                            title={p ? `${p.nome_contatto} · ${STATO_LABEL[p.stato]}` : "Libero"}
                            className={`grid h-9 place-items-center rounded-lg border text-[11px] font-semibold ${cls} ${p ? "cursor-pointer" : "cursor-default"}`}
                          >
                            {!p ? "Libero" : p.stato === "confermata" ? "Occupato" : "Attesa"}
                          </button>
                        );
                      })}
                    </Fragment>
                  ))}

                </div>
              </div>
            )}
            {dettaglio && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 p-4">
                <div>
                  <p className="font-semibold">{dettaglio.nome_contatto || "Giocatore"}</p>
                  <p className="text-sm text-muted-foreground">
                    {dettaglio.campi?.nome} · {dettaglio.data} · {dettaglio.ora} · {dettaglio.giocatori} giocatori
                    {dettaglio.telefono_contatto ? ` · ${dettaglio.telefono_contatto}` : ""}
                  </p>
                  {dettaglio.note && (
                    <p className="mt-1 text-sm italic text-muted-foreground">“{dettaglio.note}”</p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={statoVariant(dettaglio.stato)}>
                    {STATO_LABEL[dettaglio.stato] ?? dettaglio.stato}
                  </Badge>
                  {dettaglio.stato !== "confermata" && (
                    <Button
                      size="sm"
                      variant="hero"
                      onClick={() => aggiorna.mutate({ id: dettaglio.id, stato: "confermata" })}
                    >
                      <Check /> Accetta
                    </Button>
                  )}
                  {dettaglio.stato !== "rifiutata" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => aggiorna.mutate({ id: dettaglio.id, stato: "rifiutata" })}
                    >
                      <X /> Rifiuta
                    </Button>
                  )}
                  <Button size="sm" variant="soft" onClick={() => setModificaId(dettaglio.id)}>
                    <Pencil /> Modifica
                  </Button>
                </div>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="mese" className="mt-6 space-y-4">
          <CalendarioMensile
            eventi={prenotazioni.map((p) => ({
              id: p.id,
              data: p.data,
              ora: p.ora,
              stato: p.stato,
              titolo: p.nome_contatto || "Giocatore",
              sottotitolo: p.campi?.nome,
            }))}
            onSelect={(id) => setSlotSel(id)}
          />
          {dettaglio && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-card">
              <div>
                <p className="font-semibold">{dettaglio.nome_contatto || "Giocatore"}</p>
                <p className="text-sm text-muted-foreground">
                  {dettaglio.campi?.nome} · {dettaglio.data} · {dettaglio.ora} · {dettaglio.giocatori} giocatori
                  {dettaglio.telefono_contatto ? ` · ${dettaglio.telefono_contatto}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={statoVariant(dettaglio.stato)}>
                  {STATO_LABEL[dettaglio.stato] ?? dettaglio.stato}
                </Badge>
                {dettaglio.stato !== "confermata" && (
                  <Button
                    size="sm"
                    variant="hero"
                    onClick={() => aggiorna.mutate({ id: dettaglio.id, stato: "confermata" })}
                  >
                    <Check /> Accetta
                  </Button>
                )}
                {dettaglio.stato !== "rifiutata" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => aggiorna.mutate({ id: dettaglio.id, stato: "rifiutata" })}
                  >
                    <X /> Rifiuta
                  </Button>
                )}
                <Button size="sm" variant="soft" onClick={() => setModificaId(dettaglio.id)}>
                  <Pencil /> Modifica
                </Button>
              </div>
            </div>
          )}
        </TabsContent>



        <TabsContent value="campi" className="mt-6 grid gap-6 md:grid-cols-2">
          {campi.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Non gestisci ancora nessun campo. Usa “Aggiungi campo” per pubblicarne uno.
            </p>
          )}
          {campi.map((c) => (
            <form
              key={c.id}
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                salvaCampo.mutate({
                  id: c.id,
                  nome: String(f.get("nome")),
                  citta: String(f.get("citta")),
                  indirizzo: String(f.get("indirizzo")),
                  prezzo_ora: Number(f.get("prezzo")),
                  descrizione: String(f.get("descrizione")),
                  pubblicato: f.get("pubblicato") === "on",
                });
              }}
              className="space-y-3 rounded-2xl border border-border bg-card p-6 shadow-card"
            >
              <img
                src={fotoSrc(c.foto[0])}
                alt={c.nome}
                loading="lazy"
                width={1024}
                height={768}
                className="h-36 w-full rounded-xl object-cover"
              />
              <div className="space-y-1.5">
                <Label htmlFor={`nome-${c.id}`}>Nome campo</Label>
                <Input id={`nome-${c.id}`} name="nome" defaultValue={c.nome} />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor={`citta-${c.id}`}>Città</Label>
                  <Input id={`citta-${c.id}`} name="citta" defaultValue={c.citta} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`prezzo-${c.id}`}>Prezzo orario (€)</Label>
                  <Input id={`prezzo-${c.id}`} name="prezzo" type="number" defaultValue={c.prezzo_ora} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`ind-${c.id}`}>Indirizzo</Label>
                <Input id={`ind-${c.id}`} name="indirizzo" defaultValue={c.indirizzo} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`desc-${c.id}`}>Descrizione</Label>
                <Textarea id={`desc-${c.id}`} name="descrizione" defaultValue={c.descrizione} rows={3} />
              </div>
              <div className="flex items-center gap-2">
                <Switch id={`pub-${c.id}`} name="pubblicato" defaultChecked={c.pubblicato} />
                <Label htmlFor={`pub-${c.id}`}>Visibile ai giocatori</Label>
              </div>
              <Button type="submit" variant="hero" className="w-full" disabled={salvaCampo.isPending}>
                Salva modifiche
              </Button>
            </form>
          ))}
        </TabsContent>

        <TabsContent value="tornei" className="mt-6">
          <GestioneTornei scope="owner" campi={campi} ownerId={user?.id} />
        </TabsContent>
      </Tabs>



      <ModificaPrenotazione
        prenotazione={inModifica}
        open={!!inModifica}
        onOpenChange={(v) => !v && setModificaId(null)}
        invalidateKeys={["prenotazioni-gestore", "admin-prenotazioni", "mie-prenotazioni", "slot"]}
      />
    </div>
  );
}
