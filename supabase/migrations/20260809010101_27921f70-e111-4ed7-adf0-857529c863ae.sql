-- 1. Rimuovi eventuali admin diversi dall'owner
DELETE FROM public.user_roles ur
USING auth.users u
WHERE ur.user_id = u.id
  AND ur.role = 'admin'
  AND lower(coalesce(u.email,'')) <> 'contattiflowstudio@gmail.com';

-- 2. La registrazione assegna sempre 'utente' (tranne l'owner)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  _ruolo public.app_role := 'utente';
BEGIN
  INSERT INTO public.profiles (id, nome, email, telefono)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nome', NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.email, ''),
    NEW.raw_user_meta_data->>'telefono'
  )
  ON CONFLICT (id) DO NOTHING;

  IF lower(COALESCE(NEW.email, '')) = 'contattiflowstudio@gmail.com' THEN
    _ruolo := 'admin';
  END IF;

  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, _ruolo)
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;

-- 3. Blocco a livello database: nessun altro può diventare admin
CREATE OR REPLACE FUNCTION public.enforce_single_admin()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.role = 'admin' THEN
    IF lower(coalesce((SELECT email FROM auth.users WHERE id = NEW.user_id), '')) <> 'contattiflowstudio@gmail.com' THEN
      RAISE EXCEPTION 'Solo il proprietario della piattaforma può essere admin';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.enforce_single_admin() FROM public, anon, authenticated;

DROP TRIGGER IF EXISTS trg_enforce_single_admin ON public.user_roles;
CREATE TRIGGER trg_enforce_single_admin
BEFORE INSERT OR UPDATE ON public.user_roles
FOR EACH ROW EXECUTE FUNCTION public.enforce_single_admin();