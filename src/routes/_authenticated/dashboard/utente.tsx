import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, Clock, MapPin, Star, Trophy } from "lucide-react";
import { Fragment } from "react";
import { toast } from "sonner";

import { MieAttivita } from "@/components/MieAttivita";
import { StatCard } from "@/components/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SITE } from "@/config/site";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { FASCE_ORARIE, prossimiGiorni, STATO_LABEL, statoVariant } from "@/lib/prenotazioni";

export const Route = createFileRoute("/_authenticated/dashboard/utente")({
  head: () => ({
    meta: [
      { title: `Le mie prenotazioni | ${SITE.name}` },
      { name: "description", content: "Gestisci le tue prenotazioni di campi da calcio e il tuo profilo." },
      { property: "og:title", content: `Area giocatore | ${SITE.name}` },
      { property: "og:description", content: "Le tue prenotazioni in un unico posto." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AreaUtente,
});

type Riga = {
  id: string;
  data: string;
  ora: string;
  giocatori: number;
  stato: string;
  note: string | null;
  campi: { nome: string; citta: string; slug: string; prezzo_ora: number } | null;
};

function AreaUtente() {
  const { user, profilo } = useAuth();
  const qc = useQueryClient();

  const { data: prenotazioni = [], isLoading } = useQuery({
    queryKey: ["mie-prenotazioni", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("prenotazioni")
        .select("id, data, ora, giocatori, stato, note, campi(nome, citta, slug, prezzo_ora)")
        .eq("user_id", user!.id)
        .order("data", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as Riga[];
    },
  });

  const annulla = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("prenotazioni").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Prenotazione annullata");
      void qc.invalidateQueries({ queryKey: ["mie-prenotazioni"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const oggi = new Date().toISOString().slice(0, 10);
  const prossime = prenotazioni.filter((p) => p.data >= oggi);
  const passate = prenotazioni.filter((p) => p.data < oggi);
  const spesa = prenotazioni
    .filter((p) => p.stato === "confermata")
    .reduce((s, p) => s + (p.campi?.prezzo_ora ?? 0), 0);
  const giorni = prossimiGiorni(7);


  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold">
        Ciao {profilo?.nome || "giocatore"} 👋
      </h1>
      <p className="mt-1 text-muted-foreground">Le tue partite e prenotazioni su {SITE.name}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Prenotazioni totali" value={prenotazioni.length} icon={CalendarDays} />
        <StatCard label="In programma" value={prossime.length} icon={Clock} />
        <StatCard label="Spesa confermata" value={`${spesa}€`} icon={Trophy} />
        <StatCard label="Campi diversi" value={new Set(prenotazioni.map((p) => p.campi?.slug)).size} icon={Star} />
      </div>

      <Tabs defaultValue="prossime" className="mt-8">
        <TabsList>
          <TabsTrigger value="prossime">Prossime</TabsTrigger>
          <TabsTrigger value="calendario">Calendario</TabsTrigger>
          <TabsTrigger value="storico">Storico</TabsTrigger>
          <TabsTrigger value="community">Community e tornei</TabsTrigger>
        </TabsList>

        <TabsContent value="prossime" className="mt-6 space-y-3">
          {isLoading && <p className="text-sm text-muted-foreground">Caricamento…</p>}
          {!isLoading && prossime.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center">
              <p className="text-muted-foreground">Non hai ancora prenotazioni in programma.</p>
              <Button asChild variant="hero" className="mt-4">
                <Link to="/cerca">Trova un campo</Link>
              </Button>
            </div>
          )}
          {prossime.map((p) => (
            <Card key={p.id} p={p} onAnnulla={() => annulla.mutate(p.id)} />
          ))}
        </TabsContent>

        <TabsContent value="calendario" className="mt-6">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <p className="mb-4 text-sm text-muted-foreground">
              I tuoi prossimi 7 giorni: le celle colorate sono le tue prenotazioni.
            </p>
            <div className="overflow-x-auto">
              <div className="grid min-w-[620px] grid-cols-[64px_repeat(7,1fr)] gap-1.5">
                <div />
                {giorni.map((g) => (
                  <div
                    key={g.iso}
                    className="pb-1 text-center text-xs font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    {g.label}
                  </div>
                ))}
                {FASCE_ORARIE.map((f) => (
                  <Fragment key={f}>
                    <div className="flex items-center text-xs font-semibold text-muted-foreground">{f}</div>
                    {giorni.map((g) => {
                      const p = prenotazioni.find(
                        (x) => x.data === g.iso && x.ora === f && x.stato !== "rifiutata",
                      );
                      const cls = !p
                        ? "border-border bg-muted/30 text-muted-foreground"
                        : p.stato === "confermata"
                          ? "bg-success/15 text-success border-success/30"
                          : "bg-warning/20 text-warning-foreground border-warning/40";
                      return (
                        <div
                          key={g.iso + f}
                          title={p ? `${p.campi?.nome} · ${STATO_LABEL[p.stato]}` : "Libero"}
                          className={`grid h-9 place-items-center truncate rounded-lg border px-1 text-[11px] font-semibold ${cls}`}
                        >
                          {p ? (p.stato === "confermata" ? "Confermata" : "Attesa") : "—"}
                        </div>
                      );
                    })}
                  </Fragment>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="storico" className="mt-6 space-y-3">
          {passate.length === 0 && <p className="text-sm text-muted-foreground">Nessuna partita passata.</p>}
          {passate.map((p) => (
            <Card key={p.id} p={p} />
          ))}
        </TabsContent>

        <TabsContent value="community" className="mt-6">
          <MieAttivita userId={user?.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Card({ p, onAnnulla }: { p: Riga; onAnnulla?: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-card">
      <div>
        <p className="font-semibold">{p.campi?.nome ?? "Campo"}</p>
        <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="size-3.5" /> {p.campi?.citta} · {p.data} · {p.ora} · {p.giocatori} giocatori
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant={statoVariant(p.stato)}>{STATO_LABEL[p.stato] ?? p.stato}</Badge>
        {onAnnulla && (
          <Button size="sm" variant="outline" onClick={onAnnulla}>
            Annulla
          </Button>
        )}
      </div>
    </div>
  );
}
