-- Parceria de cliente com venda assinada não muda sozinha (desligamento, troca de carteira, reentrada).
-- Só admin logado ou correção administrativa marcada (SET LOCAL app.parceria_venda_correcao = 'on').
CREATE OR REPLACE FUNCTION public.guardar_parceria_venda_assinada()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM 'ativa' THEN RETURN NEW; END IF;
  IF NEW.status IS NOT DISTINCT FROM OLD.status
     AND NEW.corretor_principal_id IS NOT DISTINCT FROM OLD.corretor_principal_id
     AND NEW.corretor_parceiro_id IS NOT DISTINCT FROM OLD.corretor_parceiro_id
     AND NEW.divisao_principal IS NOT DISTINCT FROM OLD.divisao_principal
     AND NEW.divisao_parceiro IS NOT DISTINCT FROM OLD.divisao_parceiro
     AND NEW.pipeline_lead_id IS NOT DISTINCT FROM OLD.pipeline_lead_id THEN
    RETURN NEW;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.negocios n
     WHERE n.pipeline_lead_id = OLD.pipeline_lead_id
       AND n.fase = 'ganho' AND COALESCE(n.status, 'ativo') = 'ativo'
       AND n.data_assinatura IS NOT NULL
  ) THEN
    RETURN NEW;
  END IF;
  IF (auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'admin'))
     OR current_setting('app.parceria_venda_correcao', true) = 'on' THEN
    RETURN NEW;
  END IF;
  BEGIN
    INSERT INTO public.ops_events(fn, level, category, message, ctx)
    VALUES ('guardar_parceria_venda_assinada', 'info', 'vendas',
            'Parceria de venda assinada preservada',
            jsonb_build_object('parceria_id', OLD.id, 'pipeline_lead_id', OLD.pipeline_lead_id,
                               'status_pedido', NEW.status, 'parceiro_pedido', NEW.corretor_parceiro_id));
  EXCEPTION WHEN OTHERS THEN NULL;
  END;
  RETURN NULL; -- ignora a mudança, sem derrubar quem chamou
END $$;

DROP TRIGGER IF EXISTS zz_guardar_parceria_venda_assinada ON public.pipeline_parcerias;
CREATE TRIGGER zz_guardar_parceria_venda_assinada
BEFORE UPDATE ON public.pipeline_parcerias
FOR EACH ROW EXECUTE FUNCTION public.guardar_parceria_venda_assinada();

-- Fonte única de quem é gerente, para tirar gerentes do ranking de corretores.
CREATE OR REPLACE FUNCTION public.ids_gerentes()
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT DISTINCT ur.user_id FROM public.user_roles ur
   WHERE ur.role = 'gestor' AND auth.uid() IS NOT NULL;
$$;
REVOKE ALL ON FUNCTION public.ids_gerentes() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ids_gerentes() TO authenticated, service_role;