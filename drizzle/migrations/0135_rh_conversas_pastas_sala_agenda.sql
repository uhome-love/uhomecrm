ALTER TABLE public.rh_conversas
  ADD COLUMN IF NOT EXISTS proximos_passos text,
  ADD COLUMN IF NOT EXISTS proxima_conversa date,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz,
  ADD COLUMN IF NOT EXISTS updated_by uuid,
  ADD COLUMN IF NOT EXISTS excluida_em timestamptz,
  ADD COLUMN IF NOT EXISTS excluida_por uuid;

CREATE INDEX IF NOT EXISTS rh_conversas_colaborador_data_idx
  ON public.rh_conversas (colaborador_id, data_conversa DESC);

ALTER TABLE public.sala_reuniao_reservas
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'agendada',
  ADD COLUMN IF NOT EXISTS observacao text,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz;

ALTER TABLE public.sala_reuniao_reservas
  ADD CONSTRAINT sala_reuniao_reservas_status_chk
  CHECK (status IN ('agendada','aconteceu','nao_aconteceu','cancelada'));

CREATE INDEX IF NOT EXISTS sala_reuniao_reservas_data_idx
  ON public.sala_reuniao_reservas (data, hora_inicio);

CREATE OR REPLACE FUNCTION public.sala_reuniao_valida_reserva()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := now();
  IF NEW.status = 'cancelada' THEN
    RETURN NEW;
  END IF;
  IF NEW.hora_fim <= NEW.hora_inicio THEN
    RAISE EXCEPTION 'O horário de fim deve ser depois do início.' USING ERRCODE = '22023';
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.sala_reuniao_reservas r
    WHERE r.data = NEW.data
      AND r.id <> NEW.id
      AND r.status <> 'cancelada'
      AND r.hora_inicio < NEW.hora_fim
      AND r.hora_fim > NEW.hora_inicio
  ) THEN
    RAISE EXCEPTION 'Já existe reserva da sala nesse horário.' USING ERRCODE = '23P01';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sala_reuniao_valida_reserva ON public.sala_reuniao_reservas;
CREATE TRIGGER trg_sala_reuniao_valida_reserva
  BEFORE INSERT OR UPDATE ON public.sala_reuniao_reservas
  FOR EACH ROW EXECUTE FUNCTION public.sala_reuniao_valida_reserva();

DROP POLICY IF EXISTS sala_reservas_update ON public.sala_reuniao_reservas;
CREATE POLICY sala_reservas_update ON public.sala_reuniao_reservas
  FOR UPDATE TO authenticated
  USING (created_by = (select auth.uid())
         OR (select public.has_role((select auth.uid()), 'admin'::public.app_role))
         OR (select public.has_role((select auth.uid()), 'rh'::public.app_role)))
  WITH CHECK (created_by = (select auth.uid())
         OR (select public.has_role((select auth.uid()), 'admin'::public.app_role))
         OR (select public.has_role((select auth.uid()), 'rh'::public.app_role)));

DROP POLICY IF EXISTS sala_reservas_delete ON public.sala_reuniao_reservas;
CREATE POLICY sala_reservas_delete ON public.sala_reuniao_reservas
  FOR DELETE TO authenticated
  USING (created_by = (select auth.uid())
         OR (select public.has_role((select auth.uid()), 'admin'::public.app_role))
         OR (select public.has_role((select auth.uid()), 'rh'::public.app_role)));

CREATE OR REPLACE FUNCTION public.rh_colaboradores()
RETURNS TABLE (id uuid, nome text, ativo boolean, grupo text, equipe text)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT (public.has_role(auth.uid(), 'rh'::public.app_role)
          OR public.has_role(auth.uid(), 'admin'::public.app_role)) THEN
    RAISE EXCEPTION 'Acesso restrito ao RH.' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  SELECT p.id,
         p.nome,
         COALESCE(p.ativo, true),
         CASE
           WHEN EXISTS (SELECT 1 FROM public.user_roles ur
                        WHERE ur.user_id = p.user_id AND ur.role IN ('gestor','diretor')) THEN 'gerente'
           WHEN EXISTS (SELECT 1 FROM public.user_roles ur
                        WHERE ur.user_id = p.user_id AND ur.role = 'corretor') THEN 'corretor'
           ELSE 'outro'
         END,
         (SELECT g.nome
            FROM public.team_members tm
            JOIN public.profiles g ON g.user_id = tm.gerente_id
           WHERE tm.user_id = p.user_id AND tm.status = 'ativo'
           ORDER BY tm.updated_at DESC NULLS LAST
           LIMIT 1)
  FROM public.profiles p
  ORDER BY p.nome;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.rh_colaboradores() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.rh_colaboradores() TO authenticated, service_role;