import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Building2, CreditCard, LayoutGrid, MessageSquare, Users } from "lucide-react";
import { toast } from "sonner";

import { StatCard } from "@/components/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SITE, SPORTS } from "@/config/site";
import { useAuth, type Ruolo } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/dashboard/admin")({
  head: () => ({
    meta: [
      { title: `Pannello admin | ${SITE.name}` },
      {
        name: "description",
        content: "Gestione di utenti, gestori, campi, recensioni e sport disponibili.",
      },
      { property: "og:title", content: `Pannello admin | ${SITE.name}` },
      { property: "og:description", content: "Controllo completo della piattaforma." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AreaAdmin,
});

const RUOLI: Ruolo[] = ["utente", "gestore", "admin"];

function AreaAdmin() {
  const { ruoli, user } = useAuth();
  const isAdmin = ruoli.includes("admin");
  const qc = useQueryClient();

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
      }));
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

  const setRuolo = useMutation({
    mutationFn: async ({ userId, ruolo }: { userId: string; ruolo: Ruolo }) => {
      await supabase.from("user_roles").delete().eq("user_id", userId);
      const { error } = await supabase.from("user_roles").insert({ user_id: userId, role: ruolo });
      if (error) throw error;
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
      const { error } = await supabase.from("campi").update({ owner_id: ownerId }).eq("id", id);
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

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-extrabold">Accesso riservato</h1>
        <p className="mt-2 text-muted-foreground">
          Questo pannello è visibile solo agli amministratori della piattaforma.
        </p>
      </div>
    );
  }

  const gestori = utenti.filter((u) => u.ruoli.includes("gestore")).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold">Pannello admin</h1>
      <p className="mt-1 text-muted-foreground">Controllo completo di {SITE.name}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Utenti" value={utenti.length} icon={Users} />
        <StatCard label="Gestori" value={gestori} icon={Building2} />
        <StatCard label="Campi" value={campi.length} icon={LayoutGrid} />
        <StatCard label="Recensioni" value={recensioni.length} icon={CreditCard} />
      </div>

      <Tabs defaultValue="utenti" className="mt-8">
        <TabsList className="flex-wrap">
          <TabsTrigger value="utenti">Utenti e gestori</TabsTrigger>
          <TabsTrigger value="campi">Campi</TabsTrigger>
          <TabsTrigger value="recensioni">Recensioni</TabsTrigger>
          <TabsTrigger value="sport">Sport e contenuti</TabsTrigger>
        </TabsList>

        <TabsContent value="utenti" className="mt-6 space-y-3">
          {utenti.map((u) => (
            <div
              key={u.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-card"
            >
              <div className="min-w-0">
                <p className="font-semibold">
                  {u.nome} {u.id === user?.id && <span className="text-xs text-muted-foreground">(tu)</span>}
                </p>
                <p className="truncate text-sm text-muted-foreground">{u.email}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {u.ruoli.map((r) => (
                  <Badge key={r} variant={r === "admin" ? "default" : "secondary"}>
                    {r}
                  </Badge>
                ))}
                {RUOLI.map((r) => (
                  <Button
                    key={r}
                    size="sm"
                    variant="outline"
                    disabled={u.ruoli.length === 1 && u.ruoli[0] === r}
                    onClick={() => setRuolo.mutate({ userId: u.id, ruolo: r })}
                  >
                    {r}
                  </Button>
                ))}
              </div>
            </div>
          ))}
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
                  {c.owner_id
                    ? `gestore: ${utenti.find((u) => u.id === c.owner_id)?.nome ?? "assegnato"}`
                    : "nessun gestore"}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <select
                  className="h-9 rounded-lg border border-input bg-background px-2 text-sm"
                  value={c.owner_id ?? ""}
                  onChange={(e) => assegnaCampo.mutate({ id: c.id, ownerId: e.target.value })}
                >
                  <option value="">Assegna gestore…</option>
                  {utenti.map((u) => (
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
    </div>
  );
}
