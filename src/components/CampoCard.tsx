import { Link } from "@tanstack/react-router";
import { MapPin, Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fotoSrc } from "@/lib/foto";

export type CardCampo = {
  id: string;
  slug: string;
  nome: string;
  citta: string;
  tipo: string;
  superficie: string;
  copertura: string;
  prezzo_ora: number;
  foto: string[];
  voto?: number | undefined;
  nuovo?: boolean | undefined;
};

export function CampoCard({ campo }: { campo: CardCampo }) {
  return (
    <article className="card-hover group overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <Link to="/campo/$slug" params={{ slug: campo.slug }} className="block" aria-label={campo.nome}>
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={fotoSrc(campo.foto[0])}
            alt={`Campo da calcio ${campo.nome} a ${campo.citta}`}
            loading="lazy"
            width={1024}
            height={768}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {campo.copertura === "Coperto" && <Badge variant="secondary">Coperto</Badge>}
            {campo.superficie === "Sintetico" && <Badge variant="secondary">Sintetico</Badge>}
          </div>
          {campo.nuovo && (
            <span className="absolute right-3 top-3 rounded-full bg-ink px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-foreground">
              Nuovo
            </span>
          )}
        </div>
      </Link>

      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-display text-lg font-bold">
              <Link to="/campo/$slug" params={{ slug: campo.slug }} className="hover:underline">
                {campo.nome}
              </Link>
            </h3>
            <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="size-3.5" />
              {campo.citta}
            </p>
          </div>
          {campo.voto ? (
            <span className="flex shrink-0 items-center gap-1 rounded-lg bg-muted px-2 py-1 text-sm font-semibold">
              <Star className="size-3.5 fill-warning text-warning" />
              {campo.voto.toFixed(1)}
            </span>
          ) : null}
        </div>

        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {campo.tipo} · {campo.superficie} · {campo.copertura}
        </p>

        <div className="flex items-center justify-between pt-1">
          <p className="font-display text-xl font-extrabold">
            {campo.prezzo_ora}€<span className="text-sm font-medium text-muted-foreground"> /ora</span>
          </p>
          <Button asChild variant="hero" size="sm">
            <Link to="/campo/$slug" params={{ slug: campo.slug }}>
              Prenota
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
