-- ROLES
CREATE TYPE public.app_role AS ENUM ('admin', 'gestore', 'utente');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  telefono text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

CREATE POLICY "user_roles_select" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- CAMPI
CREATE TABLE public.campi (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  slug text NOT NULL UNIQUE,
  nome text NOT NULL,
  citta text NOT NULL,
  indirizzo text NOT NULL DEFAULT '',
  prezzo_ora integer NOT NULL DEFAULT 50,
  tipo text NOT NULL DEFAULT 'Calcio a 5',
  superficie text NOT NULL DEFAULT 'Sintetico',
  copertura text NOT NULL DEFAULT 'Coperto',
  servizi text[] NOT NULL DEFAULT '{}',
  descrizione text NOT NULL DEFAULT '',
  regolamento text[] NOT NULL DEFAULT '{}',
  orari text NOT NULL DEFAULT 'Lun-Dom 08:00 - 23:00',
  telefono text NOT NULL DEFAULT '',
  whatsapp text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  lat double precision NOT NULL DEFAULT 45.46,
  lng double precision NOT NULL DEFAULT 9.19,
  foto text[] NOT NULL DEFAULT '{campo-1}',
  pubblicato boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.campi TO authenticated;
GRANT SELECT ON public.campi TO anon;
GRANT ALL ON public.campi TO service_role;
ALTER TABLE public.campi ENABLE ROW LEVEL SECURITY;

CREATE POLICY "campi_public_read" ON public.campi FOR SELECT TO anon, authenticated
  USING (pubblicato = true);
CREATE POLICY "campi_owner_read" ON public.campi FOR SELECT TO authenticated
  USING (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "campi_owner_insert" ON public.campi FOR INSERT TO authenticated
  WITH CHECK (owner_id = auth.uid() AND (public.has_role(auth.uid(), 'gestore') OR public.has_role(auth.uid(), 'admin')));
CREATE POLICY "campi_owner_update" ON public.campi FOR UPDATE TO authenticated
  USING (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "campi_owner_delete" ON public.campi FOR DELETE TO authenticated
  USING (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- PRENOTAZIONI
CREATE TABLE public.prenotazioni (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campo_id uuid NOT NULL REFERENCES public.campi(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  nome_contatto text NOT NULL DEFAULT '',
  telefono_contatto text NOT NULL DEFAULT '',
  data date NOT NULL,
  ora text NOT NULL,
  giocatori integer NOT NULL DEFAULT 10,
  note text,
  stato text NOT NULL DEFAULT 'in_attesa',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX prenotazioni_campo_data_idx ON public.prenotazioni (campo_id, data);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.prenotazioni TO authenticated;
GRANT ALL ON public.prenotazioni TO service_role;
ALTER TABLE public.prenotazioni ENABLE ROW LEVEL SECURITY;

CREATE POLICY "prenotazioni_read" ON public.prenotazioni FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR public.has_role(auth.uid(), 'admin')
    OR EXISTS (SELECT 1 FROM public.campi c WHERE c.id = campo_id AND c.owner_id = auth.uid())
  );
CREATE POLICY "prenotazioni_insert" ON public.prenotazioni FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
CREATE POLICY "prenotazioni_update" ON public.prenotazioni FOR UPDATE TO authenticated
  USING (
    user_id = auth.uid()
    OR public.has_role(auth.uid(), 'admin')
    OR EXISTS (SELECT 1 FROM public.campi c WHERE c.id = campo_id AND c.owner_id = auth.uid())
  )
  WITH CHECK (
    user_id = auth.uid()
    OR public.has_role(auth.uid(), 'admin')
    OR EXISTS (SELECT 1 FROM public.campi c WHERE c.id = campo_id AND c.owner_id = auth.uid())
  );
CREATE POLICY "prenotazioni_delete" ON public.prenotazioni FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- RECENSIONI
CREATE TABLE public.recensioni (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campo_id uuid NOT NULL REFERENCES public.campi(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  autore text NOT NULL DEFAULT 'Utente',
  voto integer NOT NULL DEFAULT 5,
  testo text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.recensioni TO authenticated;
GRANT SELECT ON public.recensioni TO anon;
GRANT ALL ON public.recensioni TO service_role;
ALTER TABLE public.recensioni ENABLE ROW LEVEL SECURITY;

CREATE POLICY "recensioni_public_read" ON public.recensioni FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "recensioni_insert" ON public.recensioni FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "recensioni_delete" ON public.recensioni FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- Disponibilità pubblica senza dati personali
CREATE OR REPLACE FUNCTION public.slot_occupati(_slug text)
RETURNS TABLE (data date, ora text, stato text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p.data, p.ora, p.stato
  FROM public.prenotazioni p
  JOIN public.campi c ON c.id = p.campo_id
  WHERE c.slug = _slug AND p.stato <> 'rifiutata' AND p.data >= current_date - 1
$$;
GRANT EXECUTE ON FUNCTION public.slot_occupati(text) TO anon, authenticated;

-- Nuovi utenti: profilo + ruolo
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _ruolo public.app_role;
BEGIN
  INSERT INTO public.profiles (id, nome, email, telefono)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nome', NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.email, ''),
    NEW.raw_user_meta_data->>'telefono'
  )
  ON CONFLICT (id) DO NOTHING;

  BEGIN
    _ruolo := COALESCE(NULLIF(NEW.raw_user_meta_data->>'ruolo', ''), 'utente')::public.app_role;
  EXCEPTION WHEN others THEN
    _ruolo := 'utente';
  END;

  IF lower(COALESCE(NEW.email, '')) = 'contattiflowstudio@gmail.com' THEN
    _ruolo := 'admin';
  END IF;

  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, _ruolo)
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- SEED campi demo
INSERT INTO public.campi (slug, nome, citta, indirizzo, prezzo_ora, tipo, superficie, copertura, servizi, descrizione, regolamento, orari, telefono, whatsapp, email, lat, lng, foto) VALUES
('green-arena-milano','Green Arena Milano','Milano','Via dei Platani 24, Milano',70,'Calcio a 5','Sintetico','Coperto','{Spogliatoi,Docce,Parcheggio,Bar,Illuminazione}','Struttura coperta di ultima generazione con manto sintetico di terza generazione, illuminazione LED e spogliatoi rinnovati nel 2024. Perfetta per partite serali e tornei aziendali.','{"Obbligatorie scarpe da calcetto o turf, vietati i tacchetti in ferro","Disdetta gratuita fino a 24 ore prima","Massimo 14 persone per campo"}','Lun-Dom 08:00 - 24:00','+39 02 1111 2222','393331112222','info@greenarena.it',45.478,9.174,'{campo-1,campo-2,campo-4}'),
('sport-center-navigli','Sport Center Navigli','Milano','Alzaia Naviglio Grande 118, Milano',85,'Calcio a 7','Sintetico','Scoperto','{Spogliatoi,Docce,Bar,Illuminazione,Parcheggio}','Due campi a 7 all''aperto affacciati sul Naviglio, con torri faro professionali e bar interno per il terzo tempo.','{"Arrivare 15 minuti prima dell''orario prenotato","Disdetta gratuita fino a 12 ore prima","Vietato fumare nell''area di gioco"}','Lun-Dom 09:00 - 23:30','+39 02 3333 4444','393334445555','prenotazioni@sportcenternavigli.it',45.451,9.163,'{campo-2,campo-4,campo-1}'),
('stadio-comunale-sesto','Stadio Comunale Sesto','Sesto San Giovanni','Via dello Sport 3, Sesto San Giovanni',120,'Calcio a 11','Erba naturale','Scoperto','{Spogliatoi,Docce,Parcheggio,Illuminazione,Accessibilità}','Campo regolamentare in erba naturale con tribuna da 500 posti. Ideale per campionati amatoriali e finali di torneo.','{"Solo tacchetti da erba naturale","Prenotazione minima 90 minuti","Disdetta gratuita fino a 48 ore prima"}','Lun-Sab 10:00 - 22:00','+39 02 5555 6666','393335556666','campo@comunalesesto.it',45.533,9.226,'{campo-3,campo-4,campo-2}'),
('padiglione-nord-arena','Padiglione Nord Arena','Monza','Viale Industria 45, Monza',60,'Calcio a 5','Sintetico','Coperto','{Spogliatoi,Parcheggio,Illuminazione}','Nuovissimo palazzetto aperto nel 2026 con due campi coperti, riscaldamento invernale e prezzi accessibili.','{"Scarpe pulite obbligatorie","Disdetta gratuita fino a 24 ore prima","Vietato l''ingresso agli animali"}','Lun-Dom 08:00 - 23:00','+39 039 777 888','393337778888','info@padiglionenord.it',45.585,9.273,'{campo-1,campo-4,campo-3}'),
('city-football-bicocca','City Football Bicocca','Milano','Via Chiese 70, Milano',78,'Calcio a 8','Sintetico','Scoperto','{Spogliatoi,Docce,Bar,Illuminazione,Accessibilità}','Impianto urbano su tetto con vista skyline, campo a 8 in sintetico ibrido e area lounge per il post partita.','{"Accesso consentito 20 minuti prima","Disdetta gratuita fino a 24 ore prima","Rispettare gli orari di silenzio dopo le 22:30"}','Lun-Dom 09:00 - 23:00','+39 02 9999 0000','393339990000','hello@cityfootball.it',45.516,9.212,'{campo-4,campo-2,campo-1}'),
('campo-dei-pini-rho','Campo dei Pini Rho','Rho','Via dei Pini 8, Rho',55,'Calcio a 7','Erba naturale','Scoperto','{Spogliatoi,Parcheggio,Bar}','Campo immerso nel verde con pineta e area picnic, perfetto per partite tra amici nel weekend.','{"Nessun tacchetto in ferro","Disdetta gratuita fino a 24 ore prima","Area barbecue su prenotazione"}','Lun-Dom 09:00 - 22:00','+39 02 4444 1111','393334441111','info@campodeipini.it',45.53,9.041,'{campo-3,campo-2,campo-4}');

INSERT INTO public.recensioni (campo_id, autore, voto, testo)
SELECT c.id, v.autore, v.voto, v.testo FROM public.campi c
JOIN (VALUES
  ('green-arena-milano','Marco T.',5,'Campo impeccabile e spogliatoi puliti. Torneremo.'),
  ('green-arena-milano','Luca B.',4,'Ottima illuminazione, parcheggio un poّ piccolo.'),
  ('sport-center-navigli','Andrea P.',5,'Posto bellissimo, si gioca sul Naviglio.'),
  ('stadio-comunale-sesto','Federico M.',5,'Erba curatissima, sembra di giocare in Serie A.'),
  ('padiglione-nord-arena','Paolo V.',4,'Tutto nuovo, prezzi onesti. Consigliato.'),
  ('city-football-bicocca','Nicolò S.',5,'Vista pazzesca, campo veloce.'),
  ('campo-dei-pini-rho','Stefano G.',4,'Bel contesto, spogliatoi essenziali.')
) AS v(slug, autore, voto, testo) ON v.slug = c.slug;