import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

function serverClient() {
  const url = process.env["SUPABASE_URL"]!;
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

const CAMPO_COLS =
  "id, slug, nome, citta, indirizzo, prezzo_ora, tipo, superficie, copertura, servizi, descrizione, regolamento, orari, telefono, whatsapp, email, lat, lng, foto, created_at";

export type CampoPublic = {
  id: string;
  slug: string;
  nome: string;
  citta: string;
  indirizzo: string;
  prezzo_ora: number;
  tipo: string;
  superficie: string;
  copertura: string;
  servizi: string[];
  descrizione: string;
  regolamento: string[];
  orari: string;
  telefono: string;
  whatsapp: string;
  email: string;
  lat: number;
  lng: number;
  foto: string[];
  created_at: string;
};

export type Recensione = {
  id: string;
  autore: string;
  voto: number;
  testo: string;
  created_at: string;
};

export type SlotOccupato = { data: string; ora: string; stato: string };

export const listCampi = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await serverClient()
    .from("campi")
    .select(CAMPO_COLS)
    .eq("pubblicato", true)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as CampoPublic[];
});

export type RecensioneHome = {
  id: string;
  autore: string;
  voto: number;
  testo: string;
  created_at: string;
  campi: { nome: string; slug: string } | null;
};

export const listRecensioniRecenti = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await serverClient()
    .from("recensioni")
    .select("id, autore, voto, testo, created_at, campi(nome, slug)")
    .order("created_at", { ascending: false })
    .limit(3);
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as RecensioneHome[];
});

export const getCampo = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => d)
  .handler(async ({ data }) => {
    const sb = serverClient();
    const { data: campo } = await sb
      .from("campi")
      .select(CAMPO_COLS)
      .eq("slug", data.slug)
      .eq("pubblicato", true)
      .maybeSingle();
    if (!campo) return null;

    const [{ data: recensioni }, { data: occupati }] = await Promise.all([
      sb
        .from("recensioni")
        .select("id, autore, voto, testo, created_at")
        .eq("campo_id", (campo as { id: string }).id)
        .order("created_at", { ascending: false }),
      sb.rpc("slot_occupati", { _slug: data.slug }),
    ]);

    return {
      campo: campo as unknown as CampoPublic,
      recensioni: (recensioni ?? []) as unknown as Recensione[],
      occupati: (occupati ?? []) as unknown as SlotOccupato[],
    };
  });
