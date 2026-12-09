import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, Euro, Medal, Trophy, Users } from "lucide-react";
import { useState } from "react";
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
import { Progress } from "@/components/ui/progress";
import { SITE } from "@/config/site";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { STATO_LABEL, statoVariant } from "@/lib/prenotazioni";

export const Route = createFileRoute("/tornei")({
  head: () => ({
    meta: [
      { title: `Tornei di calcio a 5, 7 e 11 | ${SITE.name}` },
      {
        name: "description",
        content:
          "Scopri i tornei organizzati dai centri sportivi della tua zona: date, formato, montepremi e iscrizioni per la tua squadra.",
      },
      { property: "og:title", content: `Tornei di calcio | ${SITE.name}` },
      { property: "og:description", content: "Iscrivi la tua squadra ai tornei della tua zona." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Tornei,
});

type Torneo = {
  id: string;
  nome: string;
  formato: string;
  data_inizio: string;
  data_fine: string | null;
  quota: number;
  premi: string;
  squadre_max: number;
  descrizione: string;
  regolamento: string;
  campi: { nome: string; slug: string; citta: string } | null;
};

type IscrizioneTorneo = {
  id: string;
  torneo_id: string;
  user_id: string | null;
  nome_squadra: string;
  stato: string;
};

type RiepilogoTorneo = {
  torneo_id: string;
  squadre_iscritte: number;
  nomi_squadre: string[];
};

function Tornei() {
  const { user, profilo } = useAuth();
  const qc = useQueryClient();
  const [aperto, setAperto] = useState<string | null>(null);

  const { data: tornei = [], isLoading } = useQuery({
    queryKey: ["tornei"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tornei")
        .select(
          "id, nome, formato, data_inizio, data_fine, quota, premi, squadre_max, descrizione, regolamento, campi(nome, slug, citta)",
        )
        .eq("pubblicato", true)
        .order("data_inizio");
      if (error) throw error;
      return (data ?? []) as unknown as Torneo[];
    },
  });

  const { data: riepiloghi = [] } = useQuery({
    queryKey: ["tornei-squadre-pubbliche"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tornei_squadre_pubbliche")
        .select("torneo_id, squadre_iscritte, nomi_squadre");
      if (error) throw error;
      return (data ?? []) as RiepilogoTorneo[];
    },
  });

  const { data: iscrizioni = [] } = useQuery({
    queryKey: ["tornei-iscrizioni", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tornei_iscrizioni")
        .select("id, torneo_id, user_id, nome_squadra, stato");
      if (error) throw error;
      return (data ?? []) as IscrizioneTorneo[];
    },
  });

  const iscrivi = useMutation({
    mutationFn: async (form: { torneoId: string; squadra: string; telefono: string }) => {
      const { error } = await supabase.from("tornei_iscrizioni").insert({
        torneo_id: form.torneoId,
        user_id: user!.id,
        nome_squadra: form.squadra,
        referente: profilo?.nome ?? "",
        telefono: form.telefono,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Iscrizione inviata al gestore!");
      setAperto(null);
      void qc.invalidateQueries({ queryKey: ["tornei-iscrizioni"] });
      void qc.invalidateQueries({ queryKey: ["tornei-squadre-pubbliche"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const ritira = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("tornei_iscrizioni").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Iscrizione ritirata");
      void qc.invalidateQueries({ queryKey: ["tornei-iscrizioni"] });
      void qc.invalidateQueries({ queryKey: ["tornei-squadre-pubbliche"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Tornei</h1>
      <p className="mt-2 max-w-xl text-muted-foreground">
        Iscrivi la tua squadra: la richiesta arriva al gestore del centro, che la conferma o la
        rifiuta. La quota si salda direttamente in struttura.
      </p>

      {isLoading && <p className="mt-8 text-sm text-muted-foreground">Caricamento tornei…</p>}
      {!isLoading && tornei.length === 0 && (
        <p className="mt-8 text-sm text-muted-foreground">Nessun torneo in programma al momento.</p>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {tornei.map((t) => {
          const riepilogo = riepiloghi.find((r) => r.torneo_id === t.id);
          const numeroIscritte = riepilogo?.squadre_iscritte ?? 0;
          const nomiSquadre = riepilogo?.nomi_squadre ?? [];
          const mia = iscrizioni.find((i) => i.torneo_id === t.id && i.user_id === user?.id);
          const pieno = Math.round((numeroIscritte / t.squadre_max) * 100);
          return (
            <article
              key={t.id}
              className="card-hover overflow-hidden rounded-2xl border border-border bg-card shadow-card"
            >
              <div className="relative h-40 bg-ink bg-turf-stripes p-6 text-ink-foreground">
                <Trophy className="size-7 text-primary-glow" />
                <h2 className="mt-2 font-display text-2xl font-black">{t.nome}</h2>
                <p className="text-sm opacity-80">
                  {t.data_inizio}
                  {t.data_fine ? ` → ${t.data_fine}` : ""}
                </p>
              </div>
              <div className="space-y-4 p-6">
                <div className="flex flex-wrap gap-2">
                  <Badge>{t.formato}</Badge>
                  {t.campi && (
                    <Badge variant="secondary">
                      <Link to="/campo/$slug" params={{ slug: t.campi.slug }}>
                        {t.campi.nome}
                      </Link>
                    </Badge>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <Users className="size-4" /> Squadre iscritte
                    </span>
                    <span className="font-semibold">
                      {numeroIscritte}/{t.squadre_max}
                    </span>
                  </div>
                  <Progress value={pieno} className="mt-2" />
                </div>

                <ul className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                  <li className="flex items-center gap-2">
                    <Euro className="size-4" /> Quota {t.quota}€ (informativa)
                  </li>
                  <li className="flex items-center gap-2">
                    <CalendarDays className="size-4" /> Inizio {t.data_inizio}
                  </li>
                  <li className="flex items-center gap-2 sm:col-span-2">
                    <Medal className="size-4" /> {t.premi}
                  </li>
                </ul>

                {nomiSquadre.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    In gara: {nomiSquadre.join(", ")}
                  </p>
                )}

                {t.regolamento && (
                  <p className="rounded-xl bg-muted p-3 text-xs text-muted-foreground">
                    Regolamento: {t.regolamento}
                  </p>
                )}

                {!user && (
                  <Button asChild variant="hero" className="w-full">
                    <Link to="/accedi">Accedi per iscriverti</Link>
                  </Button>
                )}
                {user && mia && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 p-3">
                    <span className="text-sm">
                      <strong>{mia.nome_squadra}</strong> ·{" "}
                      <Badge variant={statoVariant(mia.stato)}>{STATO_LABEL[mia.stato] ?? mia.stato}</Badge>
                    </span>
                    <Button size="sm" variant="outline" onClick={() => ritira.mutate(mia.id)}>
                      Ritira iscrizione
                    </Button>
                  </div>
                )}
                {user && !mia && (
                  <Button
                    variant="hero"
                    className="w-full"
                    disabled={numeroIscritte >= t.squadre_max}
                    onClick={() => setAperto(t.id)}
                  >
                    {numeroIscritte >= t.squadre_max ? "Posti esauriti" : "Iscrivi la squadra"}
                  </Button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <Dialog open={!!aperto} onOpenChange={(v) => !v && setAperto(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Iscrivi la tua squadra</DialogTitle>
            <DialogDescription>
              Il gestore riceverà la richiesta e potrà confermarla o rifiutarla.
            </DialogDescription>
          </DialogHeader>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              iscrivi.mutate({
                torneoId: aperto!,
                squadra: String(f.get("squadra")),
                telefono: String(f.get("telefono") ?? ""),
              });
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="squadra">Nome squadra</Label>
              <Input id="squadra" name="squadra" required placeholder="FC Naviglio" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="telefono">Telefono referente</Label>
              <Input id="telefono" name="telefono" placeholder="333 1234567" />
            </div>
            <DialogFooter>
              <Button type="submit" variant="hero" className="w-full" disabled={iscrivi.isPending}>
                Invia iscrizione
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
