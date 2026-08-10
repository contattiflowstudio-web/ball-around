CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TABLE public.partite (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organizzatore_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  organizzatore_nome text NOT NULL DEFAULT 'Giocatore',
  campo_id uuid REFERENCES public.campi(id) ON DELETE SET NULL,
  titolo text NOT NULL,
  zona text NOT NULL DEFAULT '',
  data date NOT NULL,
  ora text NOT NULL,
  livello text NOT NULL DEFAULT 'Intermedio',
  ruolo_cercato text NOT NULL DEFAULT 'Chiunque',
  posti_totali integer NOT NULL DEFAULT 2,
  note text NOT NULL DEFAULT '',
  contatto text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.partite TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partite TO authenticated;
GRANT ALL ON public.partite TO service_role;
ALTER TABLE public.partite ENABLE ROW LEVEL SECURITY;
CREATE POLICY partite_public_read ON public.partite FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY partite_insert ON public.partite FOR INSERT TO authenticated WITH CHECK (organizzatore_id = auth.uid());
CREATE POLICY partite_update ON public.partite FOR UPDATE TO authenticated USING (organizzatore_id = auth.uid() OR public.has_role(auth.uid(), 'admin')) WITH CHECK (organizzatore_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY partite_delete ON public.partite FOR DELETE TO authenticated USING (organizzatore_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.partite_iscrizioni (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partita_id uuid NOT NULL REFERENCES public.partite(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  nome text NOT NULL DEFAULT '',
  telefono text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (partita_id, user_id)
);
GRANT SELECT ON public.partite_iscrizioni TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partite_iscrizioni TO authenticated;
GRANT ALL ON public.partite_iscrizioni TO service_role;
ALTER TABLE public.partite_iscrizioni ENABLE ROW LEVEL SECURITY;
CREATE POLICY partite_iscr_read ON public.partite_iscrizioni FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY partite_iscr_insert ON public.partite_iscrizioni FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY partite_iscr_delete ON public.partite_iscrizioni FOR DELETE TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin') OR EXISTS (SELECT 1 FROM public.partite p WHERE p.id = partita_id AND p.organizzatore_id = auth.uid()));

CREATE TABLE public.tornei (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  campo_id uuid REFERENCES public.campi(id) ON DELETE SET NULL,
  nome text NOT NULL,
  formato text NOT NULL DEFAULT 'Calcio a 5',
  data_inizio date NOT NULL,
  data_fine date,
  quota integer NOT NULL DEFAULT 0,
  premi text NOT NULL DEFAULT '',
  squadre_max integer NOT NULL DEFAULT 16,
  descrizione text NOT NULL DEFAULT '',
  regolamento text NOT NULL DEFAULT '',
  pubblicato boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.tornei TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tornei TO authenticated;
GRANT ALL ON public.tornei TO service_role;
ALTER TABLE public.tornei ENABLE ROW LEVEL SECURITY;
CREATE POLICY tornei_public_read ON public.tornei FOR SELECT TO anon, authenticated USING (pubblicato = true);
CREATE POLICY tornei_owner_read ON public.tornei FOR SELECT TO authenticated USING (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY tornei_insert ON public.tornei FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid() AND (public.has_role(auth.uid(), 'gestore') OR public.has_role(auth.uid(), 'admin')));
CREATE POLICY tornei_update ON public.tornei FOR UPDATE TO authenticated USING (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin')) WITH CHECK (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY tornei_delete ON public.tornei FOR DELETE TO authenticated USING (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.tornei_iscrizioni (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  torneo_id uuid NOT NULL REFERENCES public.tornei(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  nome_squadra text NOT NULL,
  referente text NOT NULL DEFAULT '',
  telefono text NOT NULL DEFAULT '',
  stato text NOT NULL DEFAULT 'in_attesa',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (torneo_id, user_id)
);
GRANT SELECT ON public.tornei_iscrizioni TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tornei_iscrizioni TO authenticated;
GRANT ALL ON public.tornei_iscrizioni TO service_role;
ALTER TABLE public.tornei_iscrizioni ENABLE ROW LEVEL SECURITY;
CREATE POLICY tornei_iscr_read ON public.tornei_iscrizioni FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY tornei_iscr_insert ON public.tornei_iscrizioni FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY tornei_iscr_update ON public.tornei_iscrizioni FOR UPDATE TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin') OR EXISTS (SELECT 1 FROM public.tornei t WHERE t.id = torneo_id AND t.owner_id = auth.uid())) WITH CHECK (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin') OR EXISTS (SELECT 1 FROM public.tornei t WHERE t.id = torneo_id AND t.owner_id = auth.uid()));
CREATE POLICY tornei_iscr_delete ON public.tornei_iscrizioni FOR DELETE TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin') OR EXISTS (SELECT 1 FROM public.tornei t WHERE t.id = torneo_id AND t.owner_id = auth.uid()));

CREATE TRIGGER trg_partite_updated BEFORE UPDATE ON public.partite FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_tornei_updated BEFORE UPDATE ON public.tornei FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_tornei_iscr_updated BEFORE UPDATE ON public.tornei_iscrizioni FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.tornei (owner_id, campo_id, nome, formato, data_inizio, data_fine, quota, premi, squadre_max, descrizione, regolamento)
SELECT c.owner_id, c.id, 'Winter League ' || c.citta, 'Calcio a 5', current_date + 14, current_date + 60, 250, 'Coppa + kit maglie per la squadra vincitrice', 16,
 'Girone unico con playoff finali, partite infrasettimanali serali.',
 'Partite 2x20 minuti, rosa massima 12 giocatori, tesseramento obbligatorio prima della prima giornata.'
FROM public.campi c ORDER BY c.created_at LIMIT 3;

INSERT INTO public.partite (organizzatore_nome, campo_id, titolo, zona, data, ora, livello, ruolo_cercato, posti_totali, note, contatto)
SELECT 'Marco', c.id, 'Mancano 2 giocatori per il calcetto', c.citta, current_date + 2, '21:00', 'Intermedio', 'Chiunque', 2, 'Partita amichevole, clima tranquillo.', ''
FROM public.campi c ORDER BY c.created_at LIMIT 2;