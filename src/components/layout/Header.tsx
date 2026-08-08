import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, Moon, Sun, CircleDot, LogOut, LayoutDashboard } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { SITE } from "@/config/site";
import { useTheme } from "@/hooks/use-theme";
import { dashboardPerRuolo, useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const NAV = [
  { to: "/cerca", label: "Cerca campi" },
  { to: "/community", label: "Community" },
  { to: "/tornei", label: "Tornei" },
  { to: "/eventi", label: "Eventi" },
];

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 group">
      <span className="grid size-9 place-items-center rounded-xl bg-pitch-gradient text-primary-foreground shadow-glow transition-transform group-hover:rotate-12">
        <CircleDot className="size-5" />
      </span>
      <span className="font-display text-xl font-extrabold tracking-tight">{SITE.name}</span>
    </Link>
  );
}

export function Header() {
  const { dark, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const { session, profilo, ruoloPrincipale } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const esci = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    setOpen(false);
    void navigate({ to: "/", replace: true });
  };

  const dash = dashboardPerRuolo(ruoloPrincipale);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
              activeProps={{ className: "text-foreground bg-accent" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggle} aria-label="Cambia tema">
            {dark ? <Sun /> : <Moon />}
          </Button>
          {session ? (
            <>
              <Button asChild variant="ghost" className="hidden sm:inline-flex">
                <Link to={dash}>
                  <LayoutDashboard /> {profilo?.nome?.split(" ")[0] ?? "Area personale"}
                </Link>
              </Button>
              <Button variant="outline" className="hidden sm:inline-flex" onClick={esci}>
                <LogOut /> Esci
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" className="hidden sm:inline-flex">
                <Link to="/accedi">Accedi</Link>
              </Button>
              <Button asChild variant="hero" className="hidden sm:inline-flex">
                <Link to="/accedi">Sei un gestore?</Link>
              </Button>
            </>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden" aria-label="Menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <div className="mt-8 flex flex-col gap-1">
                {NAV.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-3 text-base font-medium hover:bg-accent"
                  >
                    {item.label}
                  </Link>
                ))}
                {session ? (
                  <>
                    <Link
                      to={dash}
                      onClick={() => setOpen(false)}
                      className="rounded-lg px-3 py-3 text-base font-medium hover:bg-accent"
                    >
                      Area personale
                    </Link>
                    <button
                      onClick={esci}
                      className="rounded-lg px-3 py-3 text-left text-base font-medium hover:bg-accent"
                    >
                      Esci
                    </button>
                  </>
                ) : (
                  <Link
                    to="/accedi"
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-3 text-base font-medium hover:bg-accent"
                  >
                    Accedi
                  </Link>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
