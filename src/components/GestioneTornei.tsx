import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Plus, Trophy, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { STATO_LABEL, statoVariant } from "@/lib/prenotazioni";

type TorneoRow = {
  id: string;
  nome: string;
  formato: string;
  data_inizio: string;
  data_fine: string | null;
  quota: number;
  premi: string;
  squadre_max: number;
  pubblicato: boolean;
  campo_id: string | null;
  owner_id: string | null;
  campi: { nome: string; citta: string } | null;
};

type IscrizioneRow = {
  id: string;
  torneo_id: string;
  nome_squadra: string;
  referente: string;
  telefono: string;
  stato: string;
};

/** Gestione tornei e iscrizioni: usata dal gestore (solo i suoi) e dall'admin (tutti). */
export function GestioneTornei({
  scope,
  campi,
  ownerId,
}: {
  scope: "owner" | "admin";
  campi: { id: string; nome: string }[];
  ownerId?: string | undefined;
}) {
  const qc = useQueryClient();
  const [nuovo, setNuovo] = useState(false);
  const [campoId, setCampoId] = useState(campi[0]?.id ?? "");

  const { data: tornei = [] } = useQuery({
    queryKey: ["tornei-gestione", scope, ownerId],
    queryFn: async () => {
      const q = supabase
        .from("tornei")
        .select(
          "id, nome, formato, data_inizio, data_fine, quota, premi, squadre_max, pubblicato, campo_id, owner_id, campi(nome, citta)",
        )
        .order("data_inizio", { ascending: false });
      const { data, error } = scope === "owner" && ownerId ? await q.eq("owner_id", ownerId) : await q;
      if (error) throw error;
      return (data ?? []) as unknown as TorneoRow[];
    },
  });

  const { data: iscrizioni = [] } = useQuery({
    queryKey: ["tornei-iscrizioni-gestione"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tornei_iscrizioni")
        .select("id, torneo_id, nome_squadra, referente, telefono, stato")
        .order("created_at");
      if (error) throw error;
      return (data ?? []) as IscrizioneRow[];
    },
  });

  const cambiaStato = useMutation({
    mutationFn: async ({ id, stato }: { id: string; stato: string }) => {
      const { error } = await supabase.from("tornei_iscrizioni").update({ stato }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Iscrizione aggiornata");
      void qc.invalidateQueries({ queryKey: ["tornei-iscrizioni-gestione"] });
      void qc.invalidateQueries({ queryKey: ["tornei-iscrizioni"] });
      void qc.invalidateQueries({ queryKey: ["tornei-squadre-pubbliche"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const togglePubblicato = useMutation({
    mutationFn: async ({ id, pubblicato }: { id: string; pubblicato: boolean }) => {
      const { error } = await supabase.from("tornei").update({ pubblicato }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["tornei-gestione"] }),
    onError: (e: Error) => toast.error(e.message),
  });

  const crea = useMutation({
    mutationFn: async (f: FormData) => {
      const { error } = await supabase.from("tornei").insert({
        owner_id: ownerId ?? null,
        campo_id: campoId || null,
        nome: String(f.get("nome")),
        formato: String(f.get("formato") || "Calcio a 5"),
        data_inizio: String(f.get("data_inizio")),
        data_fine: String(f.get("data_fine") || "") || null,
        quota: Number(f.get("quota") || 0),
        premi: String(f.get("premi") ?? ""),
        squadre_max: Number(f.get("squadre_max") || 8),
        descrizione: String(f.get("descrizione") ?? ""),
        regolamento: String(f.get("regolamento") ?? ""),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Torneo creato");
      setNuovo(false);
      void qc.invalidateQueries({ queryKey: ["tornei-gestione"] });
      void qc.invalidateQueries({ queryKey: ["tornei"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Le squadre si iscrivono dalla pagina Tornei: qui confermi o rifiuti le richieste.
        </p>
        <Button variant="hero" onClick={() => setNuovo((v) => !v)}>
          <Plus /> Nuovo torneo
        </Button>
      </div>

      {nuovo && (
        <form
          className="grid gap-3 rounded-2xl border border-border bg-card p-5 shadow-card sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            crea.mutate(new FormData(e.currentTarget));
          }}
        >
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="t-nome">Nome torneo</Label>
            <Input id="t-nome" name="nome" required placeholder="Winter Cup" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="t-campo">Campo</Label>
            <select
              id="t-campo"
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              value={campoId}
              onChange={(e) => setCampoId(e.target.value)}
            >
              <option value="">Nessun campo</option>
              {campi.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="t-formato">Formato</Label>
            <Input id="t-formato" name="formato" defaultValue="Calcio a 5" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="t-di">Inizio</Label>
            <Input id="t-di" name="data_inizio" type="date" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="t-df">Fine</Label>
            <Input id="t-df" name="data_fine" type="date" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="t-quota">Quota (€)</Label>
            <Input id="t-quota" name="quota" type="number" min={0} defaultValue={150} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="t-max">Squadre max</Label>
            <Input id="t-max" name="squadre_max" type="number" min={2} defaultValue={8} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="t-premi">Premi</Label>
            <Input id="t-premi" name="premi" placeholder="Trofeo + kit per i vincitori" />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="t-desc">Descrizione</Label>
            <Textarea id="t-desc" name="descrizione" rows={2} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="t-reg">Regolamento</Label>
            <Textarea id="t-reg" name="regolamento" rows={2} />
          </div>
          <Button type="submit" variant="hero" className="sm:col-span-2" disabled={crea.isPending}>
            Crea torneo
          </Button>
        </form>
      )}

      {tornei.length === 0 && <p className="text-sm text-muted-foreground">Nessun torneo ancora.</p>}

      {tornei.map((t) => {
        const sue = iscrizioni.filter((i) => i.torneo_id === t.id);
        return (
          <div key={t.id} className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 font-semibold">
                  <Trophy className="size-4 text-primary" /> {t.nome}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t.campi?.nome ?? "Campo non assegnato"} · {t.formato} · {t.data_inizio} ·{" "}
                  {sue.filter((i) => i.stato !== "rifiutata").length}/{t.squadre_max} squadre
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => togglePubblicato.mutate({ id: t.id, pubblicato: !t.pubblicato })}
              >
                {t.pubblicato ? "Nascondi" : "Pubblica"}
              </Button>
            </div>
            <div className="mt-4 space-y-2">
              {sue.length === 0 && (
                <p className="text-sm text-muted-foreground">Nessuna squadra iscritta.</p>
              )}
              {sue.map((i) => (
                <div
                  key={i.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/30 px-4 py-2.5 text-sm"
                >
                  <span>
                    <strong>{i.nome_squadra}</strong>
                    {i.referente ? ` · ${i.referente}` : ""}
                    {i.telefono ? ` · ${i.telefono}` : ""}
                  </span>
                  <div className="flex items-center gap-2">
                    <Badge variant={statoVariant(i.stato)}>{STATO_LABEL[i.stato] ?? i.stato}</Badge>
                    {i.stato !== "confermata" && (
                      <Button
                        size="sm"
                        onClick={() => cambiaStato.mutate({ id: i.id, stato: "confermata" })}
                      >
                        <Check /> Accetta
                      </Button>
                    )}
                    {i.stato !== "rifiutata" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => cambiaStato.mutate({ id: i.id, stato: "rifiutata" })}
                      >
                        <X /> Rifiuta
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Riepilogo community per l'admin: tutte le partite aperte con i partecipanti. */
export function PanoramicaPartite() {
  const { data: partite = [] } = useQuery({
    queryKey: ["admin-partite"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("partite")
        .select("id, titolo, zona, data, ora, livello, posti_totali, organizzatore_nome, campi(nome)")
        .order("data", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as {
        id: string;
        titolo: string;
        zona: string;
        data: string;
        ora: string;
        livello: string;
        posti_totali: number;
        organizzatore_nome: string;
        campi: { nome: string } | null;
      }[];
    },
  });

  const { data: iscrizioni = [] } = useQuery({
    queryKey: ["admin-partite-iscrizioni"],
    queryFn: async () => {
      const { data, error } = await supabase.from("partite_iscrizioni").select("id, partita_id, nome");
      if (error) throw error;
      return (data ?? []) as { id: string; partita_id: string; nome: string }[];
    },
  });

  if (partite.length === 0)
    return <p className="text-sm text-muted-foreground">Nessuna partita pubblicata.</p>;

  return (
    <div className="space-y-3">
      {partite.map((p) => {
        const iscritti = iscrizioni.filter((i) => i.partita_id === p.id);
        return (
          <div key={p.id} className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold">{p.titolo}</p>
              <Badge variant="secondary">
                {iscritti.length}/{p.posti_totali} giocatori
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {p.campi?.nome ?? "Campo da definire"}
              {p.zona ? ` · ${p.zona}` : ""} · {p.data} · {p.ora} · {p.livello} · organizzata da{" "}
              {p.organizzatore_nome}
            </p>
            {iscritti.length > 0 && (
              <p className="mt-2 text-xs text-muted-foreground">
                Partecipanti: {iscritti.map((i) => i.nome || "Giocatore").join(", ")}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
