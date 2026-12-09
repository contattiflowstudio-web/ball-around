DROP POLICY recensioni_public_read ON public.recensioni;
CREATE POLICY recensioni_public_read
ON public.recensioni
FOR SELECT
TO anon, authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.campi c
    WHERE c.id = recensioni.campo_id
      AND c.pubblicato = true
  )
);

DROP POLICY partite_public_read ON public.partite;
CREATE POLICY partite_public_read
ON public.partite
FOR SELECT
TO anon
USING (data >= CURRENT_DATE);

CREATE POLICY partite_authenticated_read
ON public.partite
FOR SELECT
TO authenticated
USING (
  data >= CURRENT_DATE
  OR organizzatore_id = (select auth.uid())
  OR (select public.has_role((select auth.uid()), 'admin'))
);

DROP POLICY partite_iscr_read ON public.partite_iscrizioni;
CREATE POLICY partite_iscr_read
ON public.partite_iscrizioni
FOR SELECT
TO authenticated
USING (
  user_id = (select auth.uid())
  OR (select public.has_role((select auth.uid()), 'admin'))
  OR EXISTS (
    SELECT 1
    FROM public.partite p
    WHERE p.id = partite_iscrizioni.partita_id
      AND p.organizzatore_id = (select auth.uid())
  )
);
REVOKE SELECT ON public.partite_iscrizioni FROM anon;

DROP POLICY tornei_iscr_read ON public.tornei_iscrizioni;
CREATE POLICY tornei_iscr_read
ON public.tornei_iscrizioni
FOR SELECT
TO authenticated
USING (
  user_id = (select auth.uid())
  OR (select public.has_role((select auth.uid()), 'admin'))
  OR EXISTS (
    SELECT 1
    FROM public.tornei t
    WHERE t.id = tornei_iscrizioni.torneo_id
      AND t.owner_id = (select auth.uid())
  )
);
REVOKE SELECT ON public.tornei_iscrizioni FROM anon;

CREATE VIEW public.partite_partecipanti_publici
WITH (security_invoker = false) AS
SELECT
  p.id AS partita_id,
  COUNT(pi.id)::integer AS partecipanti
FROM public.partite p
LEFT JOIN public.partite_iscrizioni pi ON pi.partita_id = p.id
GROUP BY p.id;

REVOKE ALL ON public.partite_partecipanti_publici FROM PUBLIC;
GRANT SELECT ON public.partite_partecipanti_publici TO anon, authenticated;
GRANT ALL ON public.partite_partecipanti_publici TO service_role;

CREATE VIEW public.tornei_squadre_pubbliche
WITH (security_invoker = false) AS
SELECT
  t.id AS torneo_id,
  COUNT(ti.id) FILTER (WHERE ti.stato <> 'rifiutata')::integer AS squadre_iscritte,
  COALESCE(
    ARRAY_AGG(ti.nome_squadra) FILTER (WHERE ti.id IS NOT NULL AND ti.stato <> 'rifiutata'),
    '{}'::text[]
  ) AS nomi_squadre
FROM public.tornei t
LEFT JOIN public.tornei_iscrizioni ti ON ti.torneo_id = t.id
GROUP BY t.id;

REVOKE ALL ON public.tornei_squadre_pubbliche FROM PUBLIC;
GRANT SELECT ON public.tornei_squadre_pubbliche TO anon, authenticated;
GRANT ALL ON public.tornei_squadre_pubbliche TO service_role;