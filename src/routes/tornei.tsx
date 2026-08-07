import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, Euro, Medal, Trophy, Users } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { SITE } from "@/config/site";
import { TORNEI, getCampoBySlug } from "@/data/campi";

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
    ],
  }),
  component: Tornei,
});

function Tornei() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Tornei</h1>
      <p className="mt-2 max-w-xl text-muted-foreground">
        Iscrivi la tua squadra. La quota è indicativa e si salda direttamente al centro sportivo.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {TORNEI.map((t) => {
          const campo = getCampoBySlug(t.campoSlug);
          const pieno = Math.round((t.squadre / t.squadreMax) * 100);
          return (
            <article
              key={t.id}
              className="card-hover overflow-hidden rounded-2xl border border-border bg-card shadow-card"
            >
              <div className="relative h-40 bg-ink bg-turf-stripes p-6 text-ink-foreground">
                <Trophy className="size-7 text-primary-glow" />
                <h2 className="mt-2 font-display text-2xl font-black">{t.nome}</h2>
                <p className="text-sm opacity-80">{t.date}</p>
              </div>
              <div className="space-y-4 p-6">
                <div className="flex flex-wrap gap-2">
                  <Badge>{t.formato}</Badge>
                  {campo && (
                    <Badge variant="secondary">
                      <Link to="/campo/$slug" params={{ slug: campo.slug }}>
                        {campo.nome}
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
                      {t.squadre}/{t.squadreMax}
                    </span>
                  </div>
                  <Progress value={pieno} className="mt-2" />
                </div>

                <ul className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                  <li className="flex items-center gap-2">
                    <Euro className="size-4" /> Quota {t.quota}€ (informativa)
                  </li>
                  <li className="flex items-center gap-2">
                    <CalendarDays className="size-4" /> {t.date}
                  </li>
                  <li className="flex items-center gap-2 sm:col-span-2">
                    <Medal className="size-4" /> {t.premi}
                  </li>
                </ul>

                <p className="rounded-xl bg-muted p-3 text-xs text-muted-foreground">
                  Regolamento: partite da 2x20 minuti, rosa massima 12 giocatori, tesseramento
                  obbligatorio prima della prima giornata.
                </p>

                <Button
                  variant="hero"
                  className="w-full"
                  onClick={() => toast.success("Richiesta di iscrizione inviata al gestore!")}
                >
                  Richiedi iscrizione
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
