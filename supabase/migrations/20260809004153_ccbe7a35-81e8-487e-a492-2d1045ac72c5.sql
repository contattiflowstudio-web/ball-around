INSERT INTO public.user_roles (user_id, role)
SELECT '5365cb47-2d0d-44c4-8a9c-9c09a1569972'::uuid, r
FROM (VALUES ('admin'::public.app_role), ('gestore'::public.app_role)) AS t(r)
ON CONFLICT (user_id, role) DO NOTHING;

UPDATE public.campi
SET owner_id = '5365cb47-2d0d-44c4-8a9c-9c09a1569972'::uuid
WHERE slug IN ('green-arena-milano', 'sport-center-navigli');