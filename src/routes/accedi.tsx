import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SITE } from "@/config/site";
import { dashboardPerRuolo, useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

type Search = { redirect?: string | undefined };

export const Route = createFileRoute("/accedi")({
  validateSearch: (search: Record<string, unknown>): Search => {
    const r = search["redirect"];
    return { redirect: typeof r === "string" && r.startsWith("/") ? r : undefined };
  },
  head: () => ({
    meta: [
      { title: `Accedi o registrati | ${SITE.name}` },
      {
        name: "description",
        content:
          "Accedi come giocatore o gestore di centro sportivo per prenotare campi e gestire il calendario.",
      },
      { property: "og:title", content: `Accedi | ${SITE.name}` },
      { property: "og:description", content: "Area riservata giocatori, gestori e admin." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Accedi,
});

function Accedi() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const { session, ruoloPrincipale, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const [registrato, setRegistrato] = useState(false);

  useEffect(() => {
    if (loading || !session) return;
    void navigate({ to: redirect ?? dashboardPerRuolo(ruoloPrincipale), replace: true });
  }, [loading, session, ruoloPrincipale, redirect, navigate]);

  const login = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(f.get("email")),
      password: String(f.get("password")),
    });
    setBusy(false);
    if (error) {
      toast.error(
        error.message.includes("Invalid login")
          ? "Email o password non corretti."
          : error.message.includes("not confirmed")
            ? "Conferma prima la tua email: controlla la posta."
            : error.message,
      );
      return;
    }
    toast.success("Bentornato!");
  };

  const registrati = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: String(f.get("email")),
      password: String(f.get("password")),
      options: {
        emailRedirectTo: window.location.origin,
        data: { nome: String(f.get("nome")), telefono: String(f.get("telefono") ?? "") },
      },
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    if (!data.session) {
      setRegistrato(true);
      toast.success("Account creato: conferma l'email per accedere.");
    } else {
      toast.success("Account creato!");
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
      <h1 className="text-center font-display text-3xl font-extrabold">Accedi a {SITE.name}</h1>
      <p className="mt-2 text-center text-sm text-muted-foreground">
        Un solo account: il ruolo (giocatore, gestore, admin) determina la dashboard che vedi.
      </p>

      {registrato ? (
        <div className="mt-8 rounded-2xl border border-border bg-card p-6 text-center shadow-lift">
          <p className="font-semibold">Controlla la tua email</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Ti abbiamo inviato un link di conferma. Dopo averlo aperto potrai accedere.
          </p>
          <Button variant="ghost" className="mt-4" onClick={() => setRegistrato(false)}>
            Torna al login
          </Button>
        </div>
      ) : (
        <Tabs defaultValue="login" className="mt-8">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Accedi</TabsTrigger>
            <TabsTrigger value="registrati">Registrati</TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="mt-6">
            <form onSubmit={login} className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-lift">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" required placeholder="tu@email.it" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input id="password" name="password" type="password" required placeholder="••••••••" />
              </div>
              <Button type="submit" variant="hero" size="lg" className="w-full" disabled={busy}>
                Accedi
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="registrati" className="mt-6">
            <form
              onSubmit={registrati}
              className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-lift"
            >
              <div className="space-y-1.5">
                <Label htmlFor="nome">Nome e cognome</Label>
                <Input id="nome" name="nome" required placeholder="Mario Rossi" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="telefono">Telefono (opzionale)</Label>
                <Input id="telefono" name="telefono" type="tel" placeholder="333 1234567" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email-r">Email</Label>
                <Input id="email-r" name="email" type="email" required placeholder="tu@email.it" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password-r">Password</Label>
                <Input
                  id="password-r"
                  name="password"
                  type="password"
                  required
                  minLength={6}
                  placeholder="Almeno 6 caratteri"
                />
              </div>
              <Button type="submit" variant="hero" size="lg" className="w-full" disabled={busy}>
                Crea account
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Vuoi pubblicare i tuoi campi? Registrati e chiedi a un admin il ruolo gestore.
              </p>
            </form>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
