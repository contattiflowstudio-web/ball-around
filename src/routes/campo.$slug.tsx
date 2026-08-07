import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  Check,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Star,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { CalendarioDisponibilita } from "@/components/CalendarioDisponibilita";
import { MappaCampi } from "@/components/MappaCampi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SITE } from "@/config/site";
import { getCampoBySlug, type Campo } from "@/data/campi";

export const Route = createFileRoute("/campo/$slug")({
  loader: ({ params }): { campo: Campo } => {
    const campo = getCampoBySlug(params.slug);
    if (!campo) throw notFound();
    return { campo };
  },

  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: `Campo non disponibile | ${SITE.name}` }, { name: "robots", content: "noindex" }],
      };
    }
    const c = loaderData.campo;
    const title = `${c.nome} — ${c.tipo} a ${c.citta} | ${SITE.name}`;
    const description = `Prenota ${c.nome} a ${c.citta}: ${c.tipo}, ${c.superficie}, ${c.copertura}. Da ${c.prezzoOra}€/ora, valutazione ${c.voto}/5.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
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
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: c.voto,
              reviewCount: c.numRecensioni,
            },
          }),
        },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-display text-2xl font-bold">Campo non trovato</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Questo campo non esiste o non è più pubblicato.
      </p>
      <Button asChild className="mt-6" variant="hero">
        <Link to="/cerca">Cerca altri campi</Link>
      </Button>
    </div>
  ),
  component: PaginaCampo,
});

function PaginaCampo() {
  const { campo } = Route.useLoaderData() as { campo: Campo };
  const [inviata, setInviata] = useState(false);

  const invia = (e: React.FormEvent) => {
    e.preventDefault();
    setInviata(true);
    toast.success("Richiesta inviata! Il gestore ti risponderà a breve.");
  };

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

      {/* GALLERY */}
      <div className="grid gap-2 overflow-hidden rounded-3xl md:grid-cols-[2fr_1fr]">
        <img
          src={campo.foto[0]}
          alt={`${campo.nome} — vista principale`}
          width={1024}
          height={768}
          className="h-64 w-full object-cover md:h-[420px]"
        />
        <div className="grid gap-2">
          {campo.foto.slice(1, 3).map((f, i) => (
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
              {campo.disponibileOggi && <Badge variant="outline">Disponibile oggi</Badge>}
            </div>
            <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">{campo.nome}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <MapPin className="size-4" /> {campo.indirizzo}
              </span>
              <span className="flex items-center gap-1 font-semibold text-foreground">
                <Star className="size-4 fill-warning text-warning" /> {campo.voto}
                <span className="font-normal text-muted-foreground">
                  ({campo.numRecensioni} recensioni)
                </span>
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
              Orari: {campo.orari} · Prezzo {campo.prezzoOra}€/ora
            </p>
            <CalendarioDisponibilita slug={campo.slug} />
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
                <Star className="size-4 fill-warning text-warning" /> {campo.voto} / 5
              </span>
            </div>
            <div className="mt-4 space-y-4">
              {campo.recensioni.map((r) => (
                <div key={r.id} className="rounded-2xl border border-border bg-card p-5 shadow-card">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">{r.autore}</p>
                    <span className="text-xs text-muted-foreground">{r.data}</span>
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

        {/* SIDEBAR RICHIESTA */}
        <aside>
          <div className="sticky top-24 space-y-4">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-lift">
              <p className="font-display text-2xl font-extrabold">
                {campo.prezzoOra}€
                <span className="text-sm font-medium text-muted-foreground"> /ora</span>
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Nessun pagamento online: confermi con il gestore.
              </p>

              {inviata ? (
                <div className="mt-6 rounded-xl bg-accent p-5 text-center text-accent-foreground">
                  <Check className="mx-auto size-6" />
                  <p className="mt-2 font-semibold">Richiesta inviata</p>
                  <p className="mt-1 text-xs">
                    {campo.nome} ti risponderà via email o telefono.
                  </p>
                  <Button variant="ghost" size="sm" className="mt-3" onClick={() => setInviata(false)}>
                    Invia un'altra richiesta
                  </Button>
                </div>
              ) : (
                <form onSubmit={invia} className="mt-6 space-y-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="nome">Nome e cognome</Label>
                    <Input id="nome" required placeholder="Mario Rossi" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="tel">Telefono</Label>
                      <Input id="tel" required type="tel" placeholder="333 1234567" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="giocatori">Giocatori</Label>
                      <Input id="giocatori" type="number" min={2} defaultValue={10} />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" required type="email" placeholder="mario@email.it" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="giorno">Giorno</Label>
                      <Input id="giorno" required type="date" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="orario">Orario</Label>
                      <Input id="orario" required type="time" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="note">Note</Label>
                    <Textarea id="note" placeholder="Serve il pallone, arriviamo alle 20:45..." />
                  </div>
                  <Button type="submit" variant="hero" size="lg" className="w-full">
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
                  <a
                    href={`https://wa.me/${campo.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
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
