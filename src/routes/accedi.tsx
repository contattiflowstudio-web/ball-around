import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Building2, ShieldCheck, User } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SITE } from "@/config/site";

type Ruolo = "utente" | "gestore" | "admin";
type Search = { ruolo?: Ruolo | undefined };

export const Route = createFileRoute("/accedi")({
  validateSearch: (search: Record<string, unknown>): Search => {
    const r = search["ruolo"];
    return { ruolo: r === "gestore" || r === "admin" || r === "utente" ? r : undefined };
  },
  head: () => ({
    meta: [
      { title: `Accedi o registrati | ${SITE.name}` },
      {
        name: "description",
        content:
          "Accedi come giocatore, gestore di centro sportivo o amministratore per gestire prenotazioni, campi e tornei.",
      },
      { property: "og:title", content: `Accedi | ${SITE.name}` },
      { property: "og:description", content: "Area riservata giocatori, gestori e admin." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Accedi,
});

const RUOLI = [
  {
    id: "utente" as const,
    label: "Giocatore",
    icon: User,
    desc: "Prenota campi, entra nelle partite aperte e segui le tue squadre.",
    to: "/dashboard/utente" as const,
  },
  {
    id: "gestore" as const,
    label: "Gestore",
    icon: Building2,
    desc: "Pubblica i tuoi campi, gestisci calendario e richieste di prenotazione.",
    to: "/dashboard/gestore" as const,
  },
  {
    id: "admin" as const,
    label: "Admin",
    icon: ShieldCheck,
    desc: "Controllo completo su utenti, gestori, campi e contenuti.",
    to: "/dashboard/admin" as const,
  },
];

function Accedi() {
  const { ruolo } = Route.useSearch();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
      <h1 className="text-center font-display text-3xl font-extrabold">Accedi a {SITE.name}</h1>
      <p className="mt-2 text-center text-sm text-muted-foreground">
        Scegli il tipo di account. Demo: l'autenticazione reale arriverà con il backend.
      </p>

      <Tabs defaultValue={ruolo ?? "utente"} className="mt-8">
        <TabsList className="grid w-full grid-cols-3">
          {RUOLI.map((r) => (
            <TabsTrigger key={r.id} value={r.id}>
              {r.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {RUOLI.map((r) => (
          <TabsContent key={r.id} value={r.id} className="mt-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                toast.success(`Benvenuto! Accesso demo come ${r.label.toLowerCase()}.`);
                navigate({ to: r.to });
              }}
              className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-lift"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground">
                  <r.icon className="size-5" />
                </span>
                <p className="text-sm text-muted-foreground">{r.desc}</p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={`email-${r.id}`}>Email</Label>
                <Input id={`email-${r.id}`} type="email" required placeholder="tu@email.it" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`pwd-${r.id}`}>Password</Label>
                <Input id={`pwd-${r.id}`} type="password" required placeholder="••••••••" />
              </div>

              <Button type="submit" variant="hero" size="lg" className="w-full">
                Accedi come {r.label}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Non hai un account? La registrazione sarà attiva a breve.
              </p>
            </form>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
