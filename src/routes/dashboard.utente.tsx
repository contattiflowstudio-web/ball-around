import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, CalendarCheck, Heart, Star, Trophy, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SITE } from "@/config/site";
import { CAMPI, POSTS, TORNEI, getCampoBySlug } from "@/data/campi";

export const Route = createFileRoute("/dashboard/utente")({
  head: () => ({
    meta: [
      { title: `Area giocatore | ${SITE.name}` },
      { name: "description", content: "Le tue prenotazioni, i campi preferiti e le partite a cui sei iscritto." },
      { property: "og:title", content: `Area giocatore | ${SITE.name}` },
      { property: "og:description", content: "Gestisci prenotazioni, preferiti e recensioni." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AreaUtente,
});

const PRENOTAZIONI = [
  { id: "b1", slug: "green-arena-milano", data: "Ven 14 ago", ora: "21:00", stato: "Confermata" },
  { id: "b2", slug: "sport-center-navigli", data: "Sab 22 ago", ora: "18:30", stato: "In attesa" },
  { id: "b3", slug: "city-football-bicocca", data: "Mer 5 ago", ora: "20:00", stato: "Completata" },
];

const NOTIFICHE = [
  "La tua richiesta a Green Arena Milano è stata confermata",
  "Nuovo torneo a Monza: Monza Winter Trophy",
  "Manca 1 giocatore alla partita di sabato ai Navigli",
];

export function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <Icon className="size-4 text-primary" />
      </div>
      <p className="mt-2 font-display text-2xl font-extrabold">{value}</p>
    </div>
  );
}

function AreaUtente() {
  const preferiti = CAMPI.slice(0, 2);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold">Ciao, Marco 👋</h1>
      <p className="mt-1 text-muted-foreground">La tua area personale su {SITE.name}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Prenotazioni" value={12} icon={CalendarCheck} />
        <StatCard label="Preferiti" value={preferiti.length} icon={Heart} />
        <StatCard label="Partite iscritte" value={3} icon={Users} />
        <StatCard label="Recensioni" value={5} icon={Star} />
      </div>

      <Tabs defaultValue="prenotazioni" className="mt-8">
        <TabsList className="flex-wrap">
          <TabsTrigger value="prenotazioni">Prenotazioni</TabsTrigger>
          <TabsTrigger value="preferiti">Preferiti</TabsTrigger>
          <TabsTrigger value="partite">Partite e tornei</TabsTrigger>
          <TabsTrigger value="notifiche">Notifiche</TabsTrigger>
        </TabsList>

        <TabsContent value="prenotazioni" className="mt-6 space-y-3">
          {PRENOTAZIONI.map((p) => {
            const campo = getCampoBySlug(p.slug)!;
            return (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-card"
              >
                <div>
                  <Link
                    to="/campo/$slug"
                    params={{ slug: campo.slug }}
                    className="font-semibold hover:underline"
                  >
                    {campo.nome}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    {p.data} · {p.ora} · {campo.prezzoOra}€
                  </p>
                </div>
                <Badge
                  variant={
                    p.stato === "Confermata"
                      ? "default"
                      : p.stato === "In attesa"
                        ? "secondary"
                        : "outline"
                  }
                >
                  {p.stato}
                </Badge>
              </div>
            );
          })}
        </TabsContent>

        <TabsContent value="preferiti" className="mt-6 grid gap-4 sm:grid-cols-2">
          {preferiti.map((c) => (
            <div key={c.id} className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <p className="font-semibold">{c.nome}</p>
              <p className="text-sm text-muted-foreground">
                {c.citta} · {c.prezzoOra}€/ora
              </p>
              <Button asChild variant="soft" size="sm" className="mt-3">
                <Link to="/campo/$slug" params={{ slug: c.slug }}>
                  Prenota di nuovo
                </Link>
              </Button>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="partite" className="mt-6 grid gap-4 md:grid-cols-2">
          {POSTS.slice(0, 2).map((p) => (
            <div key={p.id} className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <p className="font-semibold">{p.titolo}</p>
              <p className="text-sm text-muted-foreground">
                {p.data} · {p.ora}
              </p>
            </div>
          ))}
          {TORNEI.slice(0, 2).map((t) => (
            <div key={t.id} className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <p className="flex items-center gap-2 font-semibold">
                <Trophy className="size-4 text-primary" /> {t.nome}
              </p>
              <p className="text-sm text-muted-foreground">{t.date}</p>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="notifiche" className="mt-6 space-y-3">
          {NOTIFICHE.map((n) => (
            <div
              key={n}
              className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5 shadow-card"
            >
              <Bell className="mt-0.5 size-4 text-primary" />
              <p className="text-sm">{n}</p>
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
