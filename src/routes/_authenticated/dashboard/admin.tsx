import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
  Building2,
  CalendarDays,
  Check,
  LayoutGrid,
  MessageSquare,
  Pencil,
  ShieldCheck,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { CalendarioMensile } from "@/components/CalendarioMensile";
import { ModificaPrenotazione } from "@/components/ModificaPrenotazione";
import { GestioneTornei, PanoramicaPartite } from "@/components/GestioneTornei";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { SITE, SPORTS } from "@/config/site";
import { useAuth, type Ruolo } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { STATO_LABEL, statoVariant } from "@/lib/prenotazioni";

export const Route = createFileRoute("/_authenticated/dashboard/admin")({
  head: () => ({
    meta: [
      { title: `Pannello admin | ${SITE.name}` },
      {
        name: "description",
        content: "Gestione di utenti, gestori, campi, prenotazioni e recensioni.",
      },
      { property: "og:title", content: `Pannello admin | ${SITE.name}` },
      { property: "og:description", content: "Controllo completo della piattaforma." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AreaAdmin,
});

type Utente = {
  id: string;
  nome: string;
  email: string;
  telefono: string | null;
  created_at: string;
  ruoli: Ruolo[];
};

type PrenotazioneAdmin = {
  id: string;
  data: string;
  ora: string;
  giocatori: number;
  stato: string;
  note: string | null;
  nome_contatto: string;
  telefono_contatto: string;
  user_id: string | null;
  campo_id: string;
  campi: { nome: string; citta: string; owner_id: string | null } | null;
};

function AreaAdmin() {
  const { ruoli, user } = useAuth();
  const isAdmin = ruoli.includes("admin");
  const qc = useQueryClient();
  const [tab, setTab] = useState("utenti");
  const [vista, setVista] = useState<"lista" | "calendario">("lista");
  const [selezionata, setSelezionata] = useState<string | null>(null);
  const [modificaId, setModificaId] = useState<string | null>(null);

  const { data: utenti = [] } = useQuery({
    queryKey: ["admin-utenti"],
    enabled: isAdmin,
    queryFn: async () => {
      const [{ data: profili }, { data: roles }] = await Promise.all([
        supabase.from("profiles").select("id, nome, email, telefono, created_at").order("created_at"),
        supabase.from("user_roles").select("user_id, role"),
      ]);
      return (profili ?? []).map((p) => ({
        ...p,
        ruoli: (roles ?? []).filter((r) => r.user_id === p.id).map((r) => r.role as Ruolo),
      })) as Utente[];
    },
  });

  const { data: campi = [] } = useQuery({
    queryKey: ["admin-campi"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campi")
        .select("id, nome, citta, tipo, prezzo_ora, pubblicato, owner_id")
        .order("created_at");
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: prenotazioni = [] } = useQuery({
    queryKey: ["admin-prenotazioni"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("prenotazioni")
        .select(
          "id, data, ora, giocatori, stato, note, nome_contatto, telefono_contatto, user_id, campo_id, campi(nome, citta, owner_id)",
        )
        .order("data", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as PrenotazioneAdmin[];
    },
  });

  const { data: recensioni = [] } = useQuery({
    queryKey: ["admin-recensioni"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("recensioni")
        .select("id, autore, voto, testo, campi(nome)")
        .order("created_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return (data ?? []) as unknown as {
        id: string;
        autore: string;
        voto: number;
        testo: string;
        campi: { nome: string } | null;
      }[];
    },
  });

  const { data: conteggi } = useQuery({
    queryKey: ["admin-conteggi"],
    enabled: isAdmin,
    queryFn: async () => {
      const [partite, tornei] = await Promise.all([
        supabase.from("partite").select("id", { count: "exact", head: true }),
        supabase.from("tornei").select("id", { count: "exact", head: true }),
      ]);
      return { partite: partite.count ?? 0, tornei: tornei.count ?? 0 };
    },
  });


  const setGestore = useMutation({
    mutationFn: async ({ userId, attivo }: { userId: string; attivo: boolean }) => {
      if (attivo) {
        const { error } = await supabase.from("user_roles").insert({ user_id: userId, role: "gestore" });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("user_roles")
          .delete()
          .eq("user_id", userId)
          .eq("role", "gestore");
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success("Ruolo aggiornato");
      void qc.invalidateQueries({ queryKey: ["admin-utenti"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const togglePubblicato = useMutation({
    mutationFn: async ({ id, pubblicato }: { id: string; pubblicato: boolean }) => {
      const { error } = await supabase.from("campi").update({ pubblicato }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["admin-campi"] }),
    onError: (e: Error) => toast.error(e.message),
  });

  const assegnaCampo = useMutation({
    mutationFn: async ({ id, ownerId }: { id: string; ownerId: string }) => {
      const { error } = await supabase
        .from("campi")
        .update({ owner_id: ownerId || null })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Campo assegnato");
      void qc.invalidateQueries({ queryKey: ["admin-campi"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const eliminaRecensione = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("recensioni").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Recensione rimossa");
      void qc.invalidateQueries({ queryKey: ["admin-recensioni"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const aggiornaStato = useMutation({
    mutationFn: async ({ id, stato }: { id: string; stato: string }) => {
      const { error } = await supabase.from("prenotazioni").update({ stato }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Prenotazione aggiornata");
      void qc.invalidateQueries({ queryKey: ["admin-prenotazioni"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-extrabold">Accesso riservato</h1>
        <p className="mt-2 text-muted-foreground">
          Questo pannello è visibile solo all'amministratore della piattaforma.
        </p>
      </div>
    );
  }

  const gestori = utenti.filter((u) => u.ruoli.includes("gestore"));
  const nomeUtente = (id: string | null) => utenti.find((u) => u.id === id)?.nome ?? "—";
  const dettaglio = prenotazioni.find((p) => p.id === selezionata) ?? null;
  const inModifica = prenotazioni.find((p) => p.id === modificaId) ?? null;

  const AzioniPrenotazione = ({ p }: { p: PrenotazioneAdmin }) => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant={statoVariant(p.stato)}>{STATO_LABEL[p.stato] ?? p.stato}</Badge>
      {p.stato !== "confermata" && (
        <Button size="sm" variant="hero" onClick={() => aggiornaStato.mutate({ id: p.id, stato: "confermata" })}>
          <Check /> Conferma
        </Button>
      )}
      {p.stato !== "rifiutata" && (
        <Button size="sm" variant="outline" onClick={() => aggiornaStato.mutate({ id: p.id, stato: "rifiutata" })}>
          <X /> Rifiuta
        </Button>
      )}
      <Button size="sm" variant="soft" onClick={() => setModificaId(p.id)}>
        <Pencil /> Modifica
      </Button>
    </div>
  );


  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold">Pannello admin</h1>
      <p className="mt-1 text-muted-foreground">Controllo completo di {SITE.name}</p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(
          [
            { id: "utenti", label: "Utenti", value: utenti.length, icon: Users },
            { id: "gestori", label: "Gestori", value: gestori.length, icon: Building2 },
            { id: "campi", label: "Campi", value: campi.length, icon: LayoutGrid },
            { id: "prenotazioni", label: "Prenotazioni", value: prenotazioni.length, icon: CalendarDays },
            { id: "recensioni", label: "Recensioni", value: recensioni.length, icon: MessageSquare },
            { id: "community", label: "Community", value: conteggi?.partite ?? 0, icon: Users },
            { id: "tornei", label: "Tornei", value: conteggi?.tornei ?? 0, icon: Trophy },
            { id: "sport", label: "Sport", value: SPORTS.length, icon: ShieldCheck },
          ] as const
        ).map((s) => (
          <SezioneCard
            key={s.id}
            label={s.label}
            value={"value" in s ? s.value : undefined}
            icon={s.icon}
            attiva={tab === s.id}
            onClick={() => setTab(s.id)}
          />
        ))}
      </div>

      <Tabs value={tab} onValueChange={setTab} className="mt-8">


        <TabsContent value="utenti" className="mt-6 space-y-3">
          <p className="text-sm text-muted-foreground">
            Chi si registra è sempre un <strong>utente</strong>. Da qui puoi promuoverlo a{" "}
            <strong>gestore</strong>. Il ruolo admin è riservato al tuo account.
          </p>
          {utenti.map((u) => {
            const isOwner = u.ruoli.includes("admin");
            const isGestore = u.ruoli.includes("gestore");
            return (
              <div
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-card"
              >
                <div className="min-w-0">
                  <p className="font-semibold">
                    {u.nome}{" "}
                    {u.id === user?.id && <span className="text-xs text-muted-foreground">(tu)</span>}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">
                    {u.email}
                    {u.telefono ? ` · ${u.telefono}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Badge variant={isOwner ? "default" : isGestore ? "secondary" : "outline"}>
                    {isOwner ? "admin" : isGestore ? "gestore" : "utente"}
                  </Badge>
                  {isOwner ? (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <ShieldCheck className="size-3.5" /> Proprietario
                    </span>
                  ) : (
                    <label className="flex items-center gap-2 text-xs text-muted-foreground">
                      Gestore
                      <Switch
                        checked={isGestore}
                        onCheckedChange={(v) => setGestore.mutate({ userId: u.id, attivo: v })}
                      />
                    </label>
                  )}
                </div>
              </div>
            );
          })}
        </TabsContent>

        <TabsContent value="gestori" className="mt-6 space-y-4">
          {gestori.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Nessun gestore ancora. Promuovi un utente dalla scheda “Utenti”.
            </p>
          )}
          {gestori.map((g) => {
            const suoiCampi = campi.filter((c) => c.owner_id === g.id);
            const suoiIds = suoiCampi.map((c) => c.id);
            const sue = prenotazioni.filter((p) => suoiIds.includes(p.campo_id));
            return (
              <div key={g.id} className="rounded-2xl border border-border bg-card p-5 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">{g.nome}</p>
                    <p className="text-sm text-muted-foreground">{g.email}</p>
                  </div>
                  <div className="flex gap-2 text-xs">
                    <Badge variant="secondary">{suoiCampi.length} campi</Badge>
                    <Badge variant="secondary">{sue.length} prenotazioni</Badge>
                    <Badge variant="secondary">
                      {sue.filter((p) => p.stato === "in_attesa").length} in attesa
                    </Badge>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  {sue.length === 0 && (
                    <p className="text-sm text-muted-foreground">Nessuna prenotazione sui suoi campi.</p>
                  )}
                  {sue.slice(0, 8).map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/30 px-4 py-2.5 text-sm"
                    >
                      <span>
                        <strong>{p.campi?.nome}</strong> · {p.data} · {p.ora} ·{" "}
                        {p.nome_contatto || nomeUtente(p.user_id)}
                      </span>
                      <Badge variant={statoVariant(p.stato)}>{STATO_LABEL[p.stato] ?? p.stato}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </TabsContent>

        <TabsContent value="campi" className="mt-6 space-y-3">
          {campi.map((c) => (
            <div
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-card"
            >
              <div>
                <p className="font-semibold">{c.nome}</p>
                <p className="text-sm text-muted-foreground">
                  {c.citta} · {c.tipo} · {c.prezzo_ora}€/ora ·{" "}
                  {c.owner_id ? `gestore: ${nomeUtente(c.owner_id)}` : "nessun gestore"} ·{" "}
                  {prenotazioni.filter((p) => p.campo_id === c.id).length} prenotazioni
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <select
                  className="h-9 rounded-lg border border-input bg-background px-2 text-sm"
                  value={c.owner_id ?? ""}
                  onChange={(e) => assegnaCampo.mutate({ id: c.id, ownerId: e.target.value })}
                >
                  <option value="">Assegna gestore…</option>
                  {gestori.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nome}
                    </option>
                  ))}
                </select>
                <span className="text-xs text-muted-foreground">Pubblicato</span>
                <Switch
                  checked={c.pubblicato}
                  onCheckedChange={(v) => togglePubblicato.mutate({ id: c.id, pubblicato: v })}
                />
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="prenotazioni" className="mt-6 space-y-4">
          {prenotazioni.length === 0 && (
            <p className="text-sm text-muted-foreground">Nessuna prenotazione registrata.</p>
          )}

          <div className="flex gap-2">
            <Button size="sm" variant={vista === "lista" ? "hero" : "outline"} onClick={() => setVista("lista")}>
              Lista
            </Button>
            <Button
              size="sm"
              variant={vista === "calendario" ? "hero" : "outline"}
              onClick={() => setVista("calendario")}
            >
              <CalendarDays /> Calendario mensile
            </Button>
          </div>

          {vista === "calendario" && (
            <>
              <CalendarioMensile
                eventi={prenotazioni.map((p) => ({
                  id: p.id,
                  data: p.data,
                  ora: p.ora,
                  stato: p.stato,
                  titolo: p.campi?.nome ?? "Campo",
                  sottotitolo: p.nome_contatto,
                }))}
                onSelect={(id) => setSelezionata(id)}
              />
              {dettaglio && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-card">
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {dettaglio.campi?.nome}{" "}
                      <span className="font-normal text-muted-foreground">· {dettaglio.campi?.citta}</span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {dettaglio.data} · {dettaglio.ora} · {dettaglio.giocatori} giocatori ·{" "}
                      {dettaglio.nome_contatto || nomeUtente(dettaglio.user_id)}
                      {dettaglio.telefono_contatto ? ` (${dettaglio.telefono_contatto})` : ""}
                    </p>
                  </div>
                  <AzioniPrenotazione p={dettaglio} />
                </div>
              )}
            </>
          )}

          {vista === "lista" &&
            prenotazioni.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-card"
              >
                <div className="min-w-0">
                  <p className="font-semibold">
                    {p.campi?.nome} <span className="font-normal text-muted-foreground">· {p.campi?.citta}</span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {p.data} · {p.ora} · {p.giocatori} giocatori · giocatore:{" "}
                    {p.nome_contatto || nomeUtente(p.user_id)}
                    {p.telefono_contatto ? ` (${p.telefono_contatto})` : ""} · gestore:{" "}
                    {p.campi?.owner_id ? nomeUtente(p.campi.owner_id) : "non assegnato"}
                  </p>
                  {p.note && <p className="mt-1 text-sm italic text-muted-foreground">“{p.note}”</p>}
                </div>
                <AzioniPrenotazione p={p} />
              </div>
            ))}
        </TabsContent>


        <TabsContent value="recensioni" className="mt-6 space-y-3">
          {recensioni.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-card"
            >
              <div className="min-w-0">
                <p className="font-semibold">
                  {r.autore} · <span className="font-normal text-muted-foreground">{r.campi?.nome}</span>
                </p>
                <p className="truncate text-sm text-muted-foreground">{r.testo}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{r.voto}/5</Badge>
                <Button size="sm" variant="outline" onClick={() => eliminaRecensione.mutate(r.id)}>
                  <MessageSquare /> Rimuovi
                </Button>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="community" className="mt-6">
          <PanoramicaPartite />
        </TabsContent>

        <TabsContent value="tornei" className="mt-6">
          <GestioneTornei scope="admin" campi={campi} ownerId={user?.id} />
        </TabsContent>

        <TabsContent value="sport" className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="font-display text-lg font-bold">Sport disponibili</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Oggi la piattaforma è dedicata al calcio: gli altri sport sono già predisposti.
            </p>
            <ul className="mt-4 space-y-3">
              {SPORTS.map((s) => (
                <li key={s.id} className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {s.icon} {s.label}
                  </span>
                  <Switch defaultChecked={s.active} disabled={!s.active} />
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="font-display text-lg font-bold">Nome della piattaforma</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Il brand è centralizzato: cambiando <code>SITE.name</code> si rinomina tutto il sito.
            </p>
            <p className="mt-4 font-display text-2xl font-extrabold">{SITE.name}</p>
          </div>
        </TabsContent>
      </Tabs>

      <ModificaPrenotazione
        prenotazione={inModifica}
        open={!!inModifica}
        onOpenChange={(v) => !v && setModificaId(null)}
        invalidateKeys={["admin-prenotazioni", "prenotazioni-gestore", "mie-prenotazioni", "slot"]}
      />
    </div>
  );
}

function SezioneCard({
  label,
  value,
  icon: Icon,
  attiva,
  onClick,
}: {
  label: string;
  value?: number | undefined;
  icon: React.ComponentType<{ className?: string }>;
  attiva: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={attiva ? "page" : undefined}
      className={`flex h-full flex-col justify-between rounded-2xl border p-4 text-left shadow-card transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        attiva ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary/40"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
        <Icon className="size-4 text-primary" />
      </div>
      <p className="mt-2 font-display text-2xl font-extrabold">{value ?? "—"}</p>
    </button>
  );
}
