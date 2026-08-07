import { createFileRoute } from "@tanstack/react-router";
import { Building2, CreditCard, LayoutGrid, MessageSquare, Users } from "lucide-react";
import { toast } from "sonner";

import { StatCard } from "@/routes/dashboard.utente";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SITE, SPORTS } from "@/config/site";
import { CAMPI } from "@/data/campi";

export const Route = createFileRoute("/dashboard/admin")({
  head: () => ({
    meta: [
      { title: `Pannello admin | ${SITE.name}` },
      {
        name: "description",
        content: "Gestione di utenti, gestori, campi, recensioni, abbonamenti e sport disponibili.",
      },
      { property: "og:title", content: `Pannello admin | ${SITE.name}` },
      { property: "og:description", content: "Controllo completo della piattaforma." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AreaAdmin,
});

const UTENTI = [
  { nome: "Marco Tosi", ruolo: "Giocatore", stato: "Attivo" },
  { nome: "Green Arena Srl", ruolo: "Gestore", stato: "Attivo" },
  { nome: "Sport Center Navigli", ruolo: "Gestore", stato: "Da verificare" },
  { nome: "Luca Bianchi", ruolo: "Giocatore", stato: "Sospeso" },
];

function AreaAdmin() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold">Pannello admin</h1>
      <p className="mt-1 text-muted-foreground">Controllo completo di {SITE.name}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Utenti" value="8.412" icon={Users} />
        <StatCard label="Gestori" value="147" icon={Building2} />
        <StatCard label="Campi" value={CAMPI.length} icon={LayoutGrid} />
        <StatCard label="Abbonamenti" value="38 Pro" icon={CreditCard} />
      </div>

      <Tabs defaultValue="utenti" className="mt-8">
        <TabsList className="flex-wrap">
          <TabsTrigger value="utenti">Utenti e gestori</TabsTrigger>
          <TabsTrigger value="campi">Campi</TabsTrigger>
          <TabsTrigger value="recensioni">Recensioni</TabsTrigger>
          <TabsTrigger value="sport">Sport e contenuti</TabsTrigger>
        </TabsList>

        <TabsContent value="utenti" className="mt-6 space-y-3">
          {UTENTI.map((u) => (
            <div
              key={u.nome}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-card"
            >
              <div>
                <p className="font-semibold">{u.nome}</p>
                <p className="text-sm text-muted-foreground">{u.ruolo}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={u.stato === "Attivo" ? "default" : u.stato === "Sospeso" ? "destructive" : "secondary"}>
                  {u.stato}
                </Badge>
                <Button size="sm" variant="outline" onClick={() => toast("Azione demo")}>
                  Gestisci
                </Button>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="campi" className="mt-6 space-y-3">
          {CAMPI.map((c) => (
            <div
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-card"
            >
              <div>
                <p className="font-semibold">{c.nome}</p>
                <p className="text-sm text-muted-foreground">
                  {c.citta} · {c.tipo} · {c.prezzoOra}€/ora
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">Pubblicato</span>
                <Switch defaultChecked />
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="recensioni" className="mt-6 space-y-3">
          {CAMPI.flatMap((c) => c.recensioni.map((r) => ({ ...r, campo: c.nome })))
            .slice(0, 6)
            .map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-card"
              >
                <div className="min-w-0">
                  <p className="font-semibold">
                    {r.autore} · <span className="font-normal text-muted-foreground">{r.campo}</span>
                  </p>
                  <p className="truncate text-sm text-muted-foreground">{r.testo}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{r.voto}/5</Badge>
                  <Button size="sm" variant="outline" onClick={() => toast("Recensione rimossa (demo)")}>
                    <MessageSquare /> Modera
                  </Button>
                </div>
              </div>
            ))}
        </TabsContent>

        <TabsContent value="sport" className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="font-display text-lg font-bold">Sport disponibili</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Attiva un nuovo sport per aprirlo a gestori e giocatori.
            </p>
            <ul className="mt-4 space-y-3">
              {SPORTS.map((s) => (
                <li key={s.id} className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {s.icon} {s.label}
                  </span>
                  <Switch defaultChecked={s.active} />
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="font-display text-lg font-bold">Banner e contenuti</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Gestisci il banner promozionale in home page e le pagine informative.
            </p>
            <Button variant="soft" className="mt-4" onClick={() => toast("Editor contenuti in arrivo")}>
              Modifica contenuti
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
