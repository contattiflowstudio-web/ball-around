import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, ShieldCheck, Sparkles, Star, Trophy, Users, Zap } from "lucide-react";

import heroImg from "@/assets/hero-campo.jpg";
import { CampoCard } from "@/components/CampoCard";
import { FloatingBalls } from "@/components/FootballDecor";
import { SearchBar } from "@/components/SearchBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SITE } from "@/config/site";
import { EVENTI, POSTS, TORNEI } from "@/data/campi";
import { listCampi, listRecensioniRecenti } from "@/lib/campi.functions";

const campiQuery = queryOptions({ queryKey: ["campi-pubblici"], queryFn: () => listCampi() });
const recensioniQuery = queryOptions({
  queryKey: ["recensioni-recenti"],
  queryFn: () => listRecensioniRecenti(),
});

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(campiQuery),
      context.queryClient.ensureQueryData(recensioniQuery),
    ]);
  },
  head: () => ({
    meta: [
      { title: `${SITE.name} — Trova e prenota campi da calcetto vicino a te` },
      {
        name: "description",
        content:
          "Cerca campi da calcio a 5, 7, 8 e 11 nella tua zona, confronta prezzi e recensioni e invia la richiesta di prenotazione al gestore. Nessun pagamento online.",
      },
      { property: "og:title", content: `${SITE.name} — Trova il campo perfetto` },
      { property: "og:description", content: SITE.subtitle },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-display text-2xl font-bold">Caricamento non riuscito</h1>
      <p className="mt-2 text-sm text-muted-foreground">Ricarica la pagina per riprovare.</p>
    </div>
  ),
  component: Home,
});

function Section({
  titolo,
  sottotitolo,
  action,
  children,
}: {
  titolo: string;
  sottotitolo?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold sm:text-3xl">{titolo}</h2>
          {sottotitolo && <p className="mt-1 text-sm text-muted-foreground">{sottotitolo}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Home() {
  const { data: campi } = useSuspenseQuery(campiQuery);
  const { data: recensioni } = useSuspenseQuery(recensioniQuery);

  const popolari = campi.slice(0, 3);
  const nuovi = [...campi].reverse().slice(0, 3);
  const economici = [...campi].sort((a, b) => a.prezzo_ora - b.prezzo_ora).slice(0, 3);

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden">
        <img
          src={heroImg}
          alt="Campo da calcetto illuminato di sera"
          width={1920}
          height={1088}
          className="absolute inset-0 -z-10 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/75 via-black/60 to-black/85" />
        <FloatingBalls />

        <div className="mx-auto max-w-5xl px-4 pb-14 pt-24 text-center sm:px-6 sm:pt-32">
          <span className="animate-rise inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur">
            <Zap className="size-3.5" /> {campi.length} campi già online
          </span>
          <h1 className="animate-rise mt-6 font-display text-4xl font-black leading-[1.05] text-white sm:text-6xl">
            Trova il campo perfetto.
            <br />
            <span className="text-gradient-pitch">Gioca quando vuoi.</span>
          </h1>
          <p className="animate-rise mx-auto mt-5 max-w-xl text-base text-white/80 sm:text-lg">
            {SITE.subtitle}
          </p>

          <div className="animate-rise mx-auto mt-9 max-w-4xl text-left">
            <SearchBar />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-white/70">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="size-4" /> Nessun pagamento online
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarDays className="size-4" /> Conferma diretta del gestore
            </span>
            <span className="flex items-center gap-1.5">
              <Sparkles className="size-4" /> Gratis per i giocatori
            </span>
          </div>
        </div>
      </section>

      <Section
        titolo="Campi più popolari"
        sottotitolo="I più richiesti questo mese nella tua zona"
        action={
          <Button asChild variant="ghost">
            <Link to="/cerca">
              Vedi tutti <ArrowRight />
            </Link>
          </Button>
        }
      >
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {popolari.map((c) => (
            <CampoCard key={c.id} campo={c} />
          ))}
        </div>
      </Section>

      <Section titolo="Nuovi campi" sottotitolo="Appena entrati nella piattaforma">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {nuovi.map((c) => (
            <CampoCard key={c.id} campo={{ ...c, nuovo: true }} />
          ))}
        </div>
      </Section>

      <Section titolo="Miglior prezzo" sottotitolo="Gioca spendendo meno">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {economici.map((c) => (
            <CampoCard key={c.id} campo={c} />
          ))}
        </div>
      </Section>

      {/* RECENSIONI */}
      {recensioni.length > 0 && (
        <section className="bg-muted/50 bg-pitch-lines py-4">
          <Section titolo="Ultime recensioni" sottotitolo="Cosa dicono i giocatori">
            <div className="grid gap-6 md:grid-cols-3">
              {recensioni.map((r) => (
                <div key={r.id} className="rounded-2xl border border-border bg-card p-6 shadow-card">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`size-4 ${i < r.voto ? "fill-warning text-warning" : "text-muted-foreground/40"}`}
                      />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed">“{r.testo}”</p>
                  <p className="mt-4 text-xs text-muted-foreground">
                    {r.autore}
                    {r.campi && (
                      <>
                        {" · "}
                        <Link to="/campo/$slug" params={{ slug: r.campi.slug }} className="hover:underline">
                          {r.campi.nome}
                        </Link>
                      </>
                    )}
                  </p>
                </div>
              ))}
            </div>
          </Section>
        </section>
      )}

      {/* TORNEI */}
      <Section
        titolo="Prossimi tornei"
        sottotitolo="Iscrivi la tua squadra"
        action={
          <Button asChild variant="ghost">
            <Link to="/tornei">
              Tutti i tornei <ArrowRight />
            </Link>
          </Button>
        }
      >
        <div className="grid gap-6 md:grid-cols-3">
          {TORNEI.map((t) => (
            <Link
              key={t.id}
              to="/tornei"
              className="card-hover rounded-2xl border border-border bg-card p-6 shadow-card"
            >
              <Trophy className="size-6 text-primary" />
              <h3 className="mt-3 font-display text-lg font-bold">{t.nome}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{t.date}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant="secondary">{t.formato}</Badge>
                <Badge variant="outline">
                  {t.squadre}/{t.squadreMax} squadre
                </Badge>
              </div>
            </Link>
          ))}
        </div>
      </Section>

      {/* PARTITE APERTE */}
      <Section
        titolo="Partite aperte"
        sottotitolo="Manca un giocatore? Entra in campo stasera"
        action={
          <Button asChild variant="ghost">
            <Link to="/community">
              Vai alla community <ArrowRight />
            </Link>
          </Button>
        }
      >
        <div className="grid gap-6 md:grid-cols-2">
          {POSTS.slice(0, 4).map((p) => (
            <div
              key={p.id}
              className="card-hover flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-card"
            >
              <div className="min-w-0">
                <h3 className="truncate font-semibold">{p.titolo}</h3>
                <p className="mt-1 truncate text-sm text-muted-foreground">
                  {p.data} · {p.ora}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge variant="secondary">{p.livello}</Badge>
                  <Badge variant="outline">{p.postiRimasti} posti</Badge>
                </div>
              </div>
              <Button asChild variant="soft" size="sm">
                <Link to="/community">
                  <Users /> Partecipa
                </Link>
              </Button>
            </div>
          ))}
        </div>
      </Section>

      {/* EVENTI + CTA GESTORI */}
      <Section titolo="Eventi in programma" sottotitolo="Open day, clinic e allenamenti aperti">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {EVENTI.map((e) => (
            <Link
              key={e.id}
              to="/eventi"
              className="card-hover rounded-2xl border border-border bg-card p-5 shadow-card"
            >
              <Badge variant="secondary">{e.tipo}</Badge>
              <h3 className="mt-3 font-display font-bold">{e.nome}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {e.data} · {e.ora}
              </p>
            </Link>
          ))}
        </div>
      </Section>

      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
        <div className="overflow-hidden rounded-3xl bg-ink bg-turf-stripes p-8 text-ink-foreground shadow-lift sm:p-14">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-black sm:text-4xl">Gestisci un centro sportivo?</h2>
            <p className="mt-3 text-base opacity-80">
              Pubblica i tuoi campi, gestisci il calendario, ricevi richieste di prenotazione e organizza
              tornei. Zero commissioni sui pagamenti: incassi direttamente tu.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild variant="hero" size="lg">
                <Link to="/accedi">Registra il tuo campo</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="bg-transparent">
                <Link to="/dashboard/gestore">Vedi la dashboard</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
