-- Volta da migration 0135_rh_conversas_pastas_sala_agenda
DROP TRIGGER IF EXISTS trg_sala_reuniao_valida_reserva ON public.sala_reuniao_reservas;
DROP FUNCTION IF EXISTS public.sala_reuniao_valida_reserva();
DROP FUNCTION IF EXISTS public.rh_colaboradores();
DROP POLICY IF EXISTS sala_reservas_update ON public.sala_reuniao_reservas;
CREATE POLICY sala_reservas_update ON public.sala_reuniao_reservas FOR UPDATE TO authenticated
  USING ((created_by = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK ((created_by = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role));
DROP POLICY IF EXISTS sala_reservas_delete ON public.sala_reuniao_reservas;
CREATE POLICY sala_reservas_delete ON public.sala_reuniao_reservas FOR DELETE TO authenticated
  USING ((created_by = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role));
ALTER TABLE public.sala_reuniao_reservas DROP CONSTRAINT IF EXISTS sala_reuniao_reservas_status_chk;
-- As colunas novas (status, observacao, updated_at; proximos_passos, proxima_conversa,
-- updated_at, updated_by, excluida_em, excluida_por) podem ficar: a tela antiga as ignora.
