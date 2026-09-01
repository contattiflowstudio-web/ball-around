import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { Check, ChevronLeft, ChevronRight, Mail, MapPin, MessageCircle, Phone, Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { MappaCampi } from "@/components/MappaCampi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SITE } from "@/config/site";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { getCampo, type CampoPublic, type Recensione as RecensioneT, type SlotOccupato } from "@/lib/campi.functions";
import { fotoList } from "@/lib/foto";
import { ORARI_COMPLETI, prossimiGiorni } from "@/lib/prenotazioni";

export const Route = createFileRoute("/campo/$slug")({
  loader: async ({ params }) => {
    const res = await getCampo({ data: { slug: params.slug } });
    if (!res) throw notFound();
    return res;
  },

  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: `Campo non disponibile | ${SITE.name}` }, { name: "robots", content: "noindex" }],
      };
    }
    const c = loaderData.campo;
    const voto =
      loaderData.recensioni.length > 0
        ? loaderData.recensioni.reduce((s, r) => s + r.voto, 0) / loaderData.recensioni.length
        : 0;
    const title = `${c.nome} — ${c.tipo} a ${c.citta} | ${SITE.name}`;
    const description = `Prenota ${c.nome} a ${c.citta}: ${c.tipo}, ${c.superficie}, ${c.copertura}. Da ${c.prezzo_ora}€/ora.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SportsActivityLocation",
            name: c.nome,
            description: c.descrizione,
            telephone: c.telefono,
            email: c.email,
            address: { "@type": "PostalAddress", streetAddress: c.indirizzo, addressLocality: c.citta },
            geo: { "@type": "GeoCoordinates", latitude: c.lat, longitude: c.lng },
            ...(voto > 0
              ? {
                  aggregateRating: {
                    "@type": "AggregateRating",
                    ratingValue: Number(voto.toFixed(1)),
                    reviewCount: loaderData.recensioni.length,
                  },
                }
              : {}),
          }),
        },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-display text-2xl font-bold">Campo non trovato</h1>
      <p className="mt-2 text-sm text-muted-foreground">Questo campo non esiste o non è più pubblicato.</p>
      <Button asChild className="mt-6" variant="hero">
        <Link to="/cerca">Cerca altri campi</Link>
      </Button>
    </div>
  ),
  errorComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-display text-2xl font-bold">Errore di caricamento</h1>
      <Button asChild className="mt-6" variant="hero">
        <Link to="/cerca">Torna alla ricerca</Link>
      </Button>
    </div>
  ),
  component: PaginaCampo,
});

function PaginaCampo() {
  const { campo, recensioni, occupati } = Route.useLoaderData() as {
    campo: CampoPublic;
    recensioni: RecensioneT[];
    occupati: SlotOccupato[];
  };
  const { user, profilo } = useAuth();
  const navigate = useNavigate();
  const [inviata, setInviata] = useState(false);
  const [slot, setSlot] = useState<{ data: string; ora: string } | null>(null);

  const foto = fotoList(campo.foto);
  const [settimana, setSettimana] = useState(0);
  const inizioSettimana = new Date();
  inizioSettimana.setDate(inizioSettimana.getDate() + settimana * 7);
  const giorni = prossimiGiorni(7, inizioSettimana);
  const adesso = new Date();
  const voto =
    recensioni.length > 0
      ? (recensioni.reduce((s, r) => s + r.voto, 0) / recensioni.length).toFixed(1)
      : "—";

  const statoSlot = (data: string, ora: string) =>
    occupati.find((o) => o.data === data && o.ora === ora)?.stato ?? "libero";

  const prenota = useMutation({
    mutationFn: async (form: {
      nome: string;
      telefono: string;
      giocatori: number;
      data: string;
      ora: string;
      note: string;
    }) => {
      const { error } = await supabase.from("prenotazioni").insert({
        campo_id: campo.id,
        user_id: user!.id,
        data: form.data,
        ora: form.ora,
        giocatori: form.giocatori,
        note: form.note,
        nome_contatto: form.nome,
        telefono_contatto: form.telefono,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setInviata(true);
      toast.success("Richiesta inviata! Il gestore ti risponderà a breve.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link to="/" className="hover:text-foreground">
              Home
            </Link>
          </li>
          <li>/</li>
          <li>
            <Link to="/cerca" className="hover:text-foreground">
              Campi
            </Link>
          </li>
          <li>/</li>
          <li className="text-foreground">{campo.nome}</li>
        </ol>
      </nav>

      <div className="grid gap-2 overflow-hidden rounded-3xl md:grid-cols-[2fr_1fr]">
        <img
          src={foto[0]}
          alt={`${campo.nome} — vista principale`}
          width={1024}
          height={768}
          className="h-64 w-full object-cover md:h-[420px]"
        />
        <div className="grid gap-2">
          {foto.slice(1, 3).map((f, i) => (
            <img
              key={i}
              src={f}
              alt={`${campo.nome} — foto ${i + 2}`}
              loading="lazy"
              width={1024}
              height={768}
              className="h-32 w-full object-cover md:h-[206px]"
            />
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-10">
          <header>
            <div className="flex flex-wrap gap-2">
              <Badge>{campo.tipo}</Badge>
              <Badge variant="secondary">{campo.superficie}</Badge>
              <Badge variant="secondary">{campo.copertura}</Badge>
            </div>
            <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">{campo.nome}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <MapPin className="size-4" /> {campo.indirizzo}, {campo.citta}
              </span>
              <span className="flex items-center gap-1 font-semibold text-foreground">
                <Star className="size-4 fill-warning text-warning" /> {voto}
                <span className="font-normal text-muted-foreground">({recensioni.length} recensioni)</span>
              </span>
            </p>
          </header>

          <section>
            <h2 className="font-display text-xl font-bold">Descrizione</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">{campo.descrizione}</p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold">Servizi disponibili</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {campo.servizi.map((s) => (
                <li key={s} className="flex items-center gap-2 text-sm">
                  <span className="grid size-6 place-items-center rounded-full bg-accent text-accent-foreground">
                    <Check className="size-3.5" />
                  </span>
                  {s}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold">Calendario disponibilità</h2>
            <p className="mb-4 mt-1 text-sm text-muted-foreground">
              Orari: {campo.orari} · Prezzo {campo.prezzo_ora}€/ora · seleziona uno slot libero
            </p>
            <div className="mb-3 flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={settimana === 0}
                onClick={() => setSettimana((s) => Math.max(0, s - 1))}
              >
                <ChevronLeft /> Settimana precedente
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => setSettimana((s) => s + 1)}>
                Settimana successiva <ChevronRight />
              </Button>
              {settimana > 0 && (
                <Button type="button" variant="ghost" size="sm" onClick={() => setSettimana(0)}>
                  Oggi
                </Button>
              )}
            </div>
            <div className="flex flex-wrap gap-4 pb-3 text-xs font-medium">
              <span className="flex items-center gap-2">
                <span className="size-3 rounded-full border border-success/30 bg-success/15" /> Libero
              </span>
              <span className="flex items-center gap-2">
                <span className="size-3 rounded-full border border-warning/40 bg-warning/20" /> In attesa
              </span>
              <span className="flex items-center gap-2">
                <span className="size-3 rounded-full border border-destructive/30 bg-destructive/12" /> Occupato
              </span>
            </div>
            <div className="overflow-x-auto">
              <div className="grid min-w-[620px] grid-cols-[64px_repeat(7,1fr)] gap-1.5">
                <div />
                {giorni.map((g) => (
                  <div
                    key={g.iso}
                    className="pb-1 text-center text-xs font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    {g.label}
                  </div>
                ))}
                {ORARI_COMPLETI.map((f) => (
                  <div key={f} className="contents">
                    <div className="flex items-center text-xs font-semibold text-muted-foreground">{f}</div>
                    {giorni.map((g) => {
                      const stato = statoSlot(g.iso, f);
                      const passato = new Date(`${g.iso}T${f}:00`) < adesso;
                      const selezionato = slot?.data === g.iso && slot.ora === f;
                      const cls =
                        stato === "confermata"
                          ? "bg-destructive/12 text-destructive border-destructive/30"
                          : passato
                            ? "border-border bg-muted text-muted-foreground"
                            : stato === "in_attesa"
                            ? "bg-warning/20 text-warning-foreground border-warning/40"
                            : selezionato
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-success/15 text-success border-success/30 hover:bg-success/25";
                      return (
                        <button
                          key={g.iso + f}
                          type="button"
                          disabled={stato !== "libero" || passato}
                          onClick={() => setSlot({ data: g.iso, ora: f })}
                          className={`h-9 rounded-lg border text-[11px] font-semibold transition-colors disabled:cursor-not-allowed ${cls}`}
                        >
                          {stato === "libero" ? (selezionato ? "Scelto" : "Libero") : stato === "confermata" ? "—" : "Attesa"}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold">Dove si trova</h2>
            <div className="mt-4">
              <MappaCampi
                height="h-72"
                indicazioni={campo.indirizzo}
                punti={[{ id: campo.id, nome: campo.nome, lat: campo.lat, lng: campo.lng }]}
              />
            </div>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold">Regolamento</h2>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              {campo.regolamento.map((r) => (
                <li key={r} className="flex gap-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                  {r}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <div className="flex items-end justify-between">
              <h2 className="font-display text-xl font-bold">Recensioni</h2>
              <span className="flex items-center gap-1 text-sm font-semibold">
                <Star className="size-4 fill-warning text-warning" /> {voto} / 5
              </span>
            </div>
            <div className="mt-4 space-y-4">
              {recensioni.length === 0 && (
                <p className="text-sm text-muted-foreground">Ancora nessuna recensione per questo campo.</p>
              )}
              {recensioni.map((r) => (
                <div key={r.id} className="rounded-2xl border border-border bg-card p-5 shadow-card">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">{r.autore}</p>
                    <span className="text-xs text-muted-foreground">
                      {new Date(r.created_at).toLocaleDateString("it-IT")}
                    </span>
                  </div>
                  <div className="mt-1 flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`size-3.5 ${i < r.voto ? "fill-warning text-warning" : "text-muted-foreground/40"}`}
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed">{r.testo}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside>
          <div className="sticky top-24 space-y-4">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-lift">
              <p className="font-display text-2xl font-extrabold">
                {campo.prezzo_ora}€<span className="text-sm font-medium text-muted-foreground"> /ora</span>
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Nessun pagamento online: confermi con il gestore.
              </p>

              {!user ? (
                <div className="mt-6 space-y-3 rounded-xl bg-accent p-5 text-center text-accent-foreground">
                  <p className="text-sm font-semibold">Accedi per prenotare</p>
                  <Button
                    variant="hero"
                    className="w-full"
                    onClick={() =>
                      navigate({ to: "/accedi", search: { redirect: `/campo/${campo.slug}` } })
                    }
                  >
                    Accedi o registrati
                  </Button>
                </div>
              ) : inviata ? (
                <div className="mt-6 rounded-xl bg-accent p-5 text-center text-accent-foreground">
                  <Check className="mx-auto size-6" />
                  <p className="mt-2 font-semibold">Richiesta inviata</p>
                  <p className="mt-1 text-xs">La trovi nella tua area personale, in attesa di conferma.</p>
                  <Button variant="ghost" size="sm" className="mt-3" onClick={() => setInviata(false)}>
                    Invia un'altra richiesta
                  </Button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    prenota.mutate({
                      nome: String(f.get("nome")),
                      telefono: String(f.get("tel")),
                      giocatori: Number(f.get("giocatori")),
                      data: String(f.get("giorno")),
                      ora: String(f.get("orario")),
                      note: String(f.get("note") ?? ""),
                    });
                  }}
                  className="mt-6 space-y-3"
                >
                  <div className="space-y-1.5">
                    <Label htmlFor="nome">Nome e cognome</Label>
                    <Input id="nome" name="nome" required defaultValue={profilo?.nome ?? ""} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="tel">Telefono</Label>
                      <Input
                        id="tel"
                        name="tel"
                        required
                        type="tel"
                        defaultValue={profilo?.telefono ?? ""}
                        placeholder="333 1234567"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="giocatori">Giocatori</Label>
                      <Input id="giocatori" name="giocatori" type="number" min={2} defaultValue={10} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="giorno">Giorno</Label>
                      <Input
                        id="giorno"
                        name="giorno"
                        required
                        type="date"
                        value={slot?.data ?? ""}
                        onChange={(e) => setSlot({ data: e.target.value, ora: slot?.ora ?? "21:00" })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="orario">Orario</Label>
                      <select
                        id="orario"
                        name="orario"
                        required
                        value={slot?.ora ?? ""}
                        onChange={(e) => setSlot({ data: slot?.data ?? "", ora: e.target.value })}
                        className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                      >
                        <option value="">Scegli…</option>
                        {ORARI_COMPLETI.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="note">Note</Label>
                    <Textarea id="note" name="note" placeholder="Serve il pallone, arriviamo alle 20:45..." />
                  </div>
                  <Button
                    type="submit"
                    variant="hero"
                    size="lg"
                    className="w-full"
                    disabled={prenota.isPending}
                  >
                    Invia richiesta di prenotazione
                  </Button>
                </form>
              )}
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <p className="text-sm font-semibold">Contatta il gestore</p>
              <div className="mt-3 grid gap-2">
                <Button asChild variant="outline" className="justify-start">
                  <a href={`tel:${campo.telefono}`}>
                    <Phone /> {campo.telefono}
                  </a>
                </Button>
                <Button asChild variant="outline" className="justify-start">
                  <a href={`https://wa.me/${campo.whatsapp}`} target="_blank" rel="noopener noreferrer">
                    <MessageCircle /> WhatsApp
                  </a>
                </Button>
                <Button asChild variant="outline" className="justify-start">
                  <a href={`mailto:${campo.email}`}>
                    <Mail /> Email
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
