import type { Session, User } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { supabase } from "@/integrations/supabase/client";

export type Ruolo = "admin" | "gestore" | "utente";

export type Profilo = {
  id: string;
  nome: string;
  email: string;
  telefono: string | null;
};

type AuthState = {
  session: Session | null;
  user: User | null;
  profilo: Profilo | null;
  ruoli: Ruolo[];
  ruoloPrincipale: Ruolo | null;
  loading: boolean;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthState>({
  session: null,
  user: null,
  profilo: null,
  ruoli: [],
  ruoloPrincipale: null,
  loading: true,
  refresh: async () => {},
});

export const dashboardPerRuolo = (ruolo: Ruolo | null) =>
  ruolo === "admin"
    ? "/dashboard/admin"
    : ruolo === "gestore"
      ? "/dashboard/gestore"
      : "/dashboard/utente";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profilo, setProfilo] = useState<Profilo | null>(null);
  const [ruoli, setRuoli] = useState<Ruolo[]>([]);
  const [loading, setLoading] = useState(true);

  const caricaDati = useCallback(async (userId: string | undefined) => {
    if (!userId) {
      setProfilo(null);
      setRuoli([]);
      return;
    }
    const [p, r] = await Promise.all([
      supabase.from("profiles").select("id, nome, email, telefono").eq("id", userId).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", userId),
    ]);
    setProfilo((p.data as Profilo | null) ?? null);
    setRuoli(((r.data ?? []) as { role: Ruolo }[]).map((x) => x.role));
  }, []);

  useEffect(() => {
    let attivo = true;

    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      if (!attivo) return;
      setSession(s);
      void caricaDati(s?.user?.id);
    });

    void supabase.auth.getSession().then(async ({ data }) => {
      if (!attivo) return;
      setSession(data.session);
      await caricaDati(data.session?.user?.id);
      setLoading(false);
    });

    return () => {
      attivo = false;
      sub.subscription.unsubscribe();
    };
  }, [caricaDati]);

  const refresh = useCallback(async () => {
    await caricaDati(session?.user?.id);
  }, [caricaDati, session]);

  const value = useMemo<AuthState>(() => {
    const principale: Ruolo | null = ruoli.includes("admin")
      ? "admin"
      : ruoli.includes("gestore")
        ? "gestore"
        : ruoli.includes("utente")
          ? "utente"
          : null;
    return {
      session,
      user: session?.user ?? null,
      profilo,
      ruoli,
      ruoloPrincipale: principale,
      loading,
      refresh,
    };
  }, [session, profilo, ruoli, loading, refresh]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
