import { Link } from "@tanstack/react-router";
import { Mail, MessageCircle, Phone } from "lucide-react";

import { Logo } from "@/components/layout/Header";
import { SITE, SPORTS } from "@/config/site";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-muted/40 bg-pitch-lines">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            La piattaforma per trovare e prenotare campi sportivi nella tua zona. Nessun pagamento
            online: invii la richiesta, il gestore conferma.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider">Piattaforma</h3>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link to="/cerca" className="hover:text-foreground">
                Cerca campi
              </Link>
            </li>
            <li>
              <Link to="/community" className="hover:text-foreground">
                Community
              </Link>
            </li>
            <li>
              <Link to="/tornei" className="hover:text-foreground">
                Tornei
              </Link>
            </li>
            <li>
              <Link to="/eventi" className="hover:text-foreground">
                Eventi
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider">Sport</h3>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            {SPORTS.map((s) => (
              <li key={s.id}>
                {s.label}
                {!s.active && (
                  <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold uppercase text-accent-foreground">
                    presto
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider">Contatti</h3>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <Mail className="size-4" /> {SITE.email}
            </li>
            <li className="flex items-center gap-2">
              <Phone className="size-4" /> {SITE.phone}
            </li>
            <li className="flex items-center gap-2">
              <MessageCircle className="size-4" /> WhatsApp in arrivo
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {SITE.name}. Tutti i diritti riservati.
      </div>
    </footer>
  );
}
