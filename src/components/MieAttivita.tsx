import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Trophy, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { STATO_LABEL, statoVariant } from "@/lib/prenotazioni";

/** Community e tornei dell'utente: annunci creati, partite a cui partecipa, squadre iscritte. */
export function MieAttivita({ userId }: { userId: string | undefined }) {
  const { data: mieiAnnunci = [] } = useQuery({
    queryKey: ["mie-partite", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("partite")
        .select("id, titolo, data, ora, zona, posti_totali, campi(nome)")
        .eq("organizzatore_id", userId!)
        .order("data");
      if (error) throw error;
      return (data ?? []) as unknown as {
        id: string;
        titolo: string;
        data: string;
        ora: string;
        zona: string;
        posti_totali: number;
        campi: { nome: string } | null;
      }[];
    },
  });

  const { data: partecipazioni = [] } = useQuery({
    queryKey: ["mie-partecipazioni", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("partite_iscrizioni")
        .select("id, partite(titolo, data, ora, zona)")
        .eq("user_id", userId!);
      if (error) throw error;
      return (data ?? []) as unknown as {
        id: string;
        partite: { titolo: string; data: string; ora: string; zona: string } | null;
      }[];
    },
  });

  const { data: squadre = [] } = useQuery({
    queryKey: ["mie-iscrizioni-tornei", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tornei_iscrizioni")
        .select("id, nome_squadra, stato, tornei(nome, data_inizio)")
        .eq("user_id", userId!);
      if (error) throw error;
      return (data ?? []) as unknown as {
        id: string;
        nome_squadra: string;
        stato: string;
        tornei: { nome: string; data_inizio: string } | null;
      }[];
    },
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-2xl border border-border bg-card p-5 shadow-card">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold">
          <Users className="size-4 text-primary" /> Community
        </h2>
        <div className="mt-4 space-y-2">
          {mieiAnnunci.length === 0 && partecipazioni.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Non partecipi ancora a nessuna partita aperta.
            </p>
          )}
          {mieiAnnunci.map((a) => (
            <div key={a.id} className="rounded-xl border border-border/70 bg-muted/30 px-4 py-2.5 text-sm">
              <strong>{a.titolo}</strong> · {a.data} · {a.ora} ·{" "}
              {a.campi?.nome ?? (a.zona || "Campo da definire")}
              <Badge variant="secondary" className="ml-2">
                tuo annuncio
              </Badge>
            </div>
          ))}
          {partecipazioni.map((p) => (
            <div key={p.id} className="rounded-xl border border-border/70 bg-muted/30 px-4 py-2.5 text-sm">
              <strong>{p.partite?.titolo}</strong> · {p.partite?.data} · {p.partite?.ora}
              <Badge variant="outline" className="ml-2">
                partecipi
              </Badge>
            </div>
          ))}
        </div>
        <Button asChild variant="outline" className="mt-4 w-full">
          <Link to="/community">Vai alla community</Link>
        </Button>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-card">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold">
          <Trophy className="size-4 text-primary" /> Tornei
        </h2>
        <div className="mt-4 space-y-2">
          {squadre.length === 0 && (
            <p className="text-sm text-muted-foreground">Nessuna squadra iscritta a un torneo.</p>
          )}
          {squadre.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/30 px-4 py-2.5 text-sm"
            >
              <span>
                <strong>{s.nome_squadra}</strong> · {s.tornei?.nome} · {s.tornei?.data_inizio}
              </span>
              <Badge variant={statoVariant(s.stato)}>{STATO_LABEL[s.stato] ?? s.stato}</Badge>
            </div>
          ))}
        </div>
        <Button asChild variant="outline" className="mt-4 w-full">
          <Link to="/tornei">Vedi tutti i tornei</Link>
        </Button>
      </section>
    </div>
  );
}
