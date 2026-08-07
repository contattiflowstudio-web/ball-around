import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SITE } from "@/config/site";
import { EVENTI, getCampoBySlug } from "@/data/campi";

export const Route = createFileRoute("/eventi")({
  head: () => ({
    meta: [
      { title: `Eventi sportivi: open day, clinic e allenamenti | ${SITE.name}` },
      {
        name: "description",
        content:
          "Open day, clinic, allenamenti aperti ed eventi speciali organizzati dai centri sportivi della tua zona.",
      },
      { property: "og:title", content: `Eventi sportivi | ${SITE.name}` },
      { property: "og:description", content: "Open day, clinic e allenamenti aperti vicino a te." },
    ],
  }),
  component: Eventi,
});

function Eventi() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Eventi</h1>
      <p className="mt-2 max-w-xl text-muted-foreground">
        Open day, clinic, allenamenti aperti ed eventi speciali nei centri sportivi vicino a te.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {EVENTI.map((e) => {
          const campo = getCampoBySlug(e.campoSlug);
          return (
            <article
              key={e.id}
              className="card-hover flex flex-col rounded-2xl border border-border bg-card p-6 shadow-card"
            >
              <Badge className="w-fit">{e.tipo}</Badge>
              <h2 className="mt-3 font-display text-xl font-bold">{e.nome}</h2>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{e.descrizione}</p>
              <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CalendarDays className="size-4" /> {e.data}
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="size-4" /> {e.ora}
                </li>
                {campo && (
                  <li className="flex items-center gap-2">
                    <MapPin className="size-4" />
                    <Link
                      to="/campo/$slug"
                      params={{ slug: campo.slug }}
                      className="hover:text-foreground hover:underline"
                    >
                      {campo.nome}
                    </Link>
                  </li>
                )}
              </ul>
              <Button
                variant="hero"
                className="mt-5"
                onClick={() => toast.success("Richiesta di partecipazione inviata!")}
              >
                Partecipa
              </Button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
