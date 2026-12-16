-- Volta das correções de vendas de 16/12/2026 (aprovadas pelo Lucas).
-- Valores ANTERIORES de cada linha alterada. Rodar só se for preciso desfazer.

-- Rafaella Tomasi (Casa Tua, 30/04): valor final era 690000
UPDATE public.negocios SET vgv_final = 690000 WHERE id = '158c5e43-c18b-44ba-b19e-a30074a8a10c';

-- Alexandre Marques (Shift 1301): data de assinatura era 2026-09-18
UPDATE public.negocios SET data_assinatura = '2026-09-18' WHERE id = '4eb3b379-5a1a-4f8c-843f-2201efa7a8f5';

-- José Lauro: parceiro era Bruno Schuler (fb61ecda-5c4b-49d7-bda7-ccf9b589da07) desde 11/12
UPDATE public.pipeline_parcerias SET corretor_parceiro_id = 'fb61ecda-5c4b-49d7-bda7-ccf9b589da07'
 WHERE id = '450fb639-4f6e-4bb2-a3f2-2bc7f6ce6d29';

-- Edson Lopes: parceria estava encerrada em 2026-11-04 04:01:05.069375+00
UPDATE public.pipeline_parcerias
   SET status = 'encerrada', encerrada_em = '2026-11-04 04:01:05.069375+00',
       motivo = 'Visita em parceria | Encerrada: lead saiu do pipeline / reentrou — vida nova'
 WHERE id = '89e2db01-356d-450f-ae26-af4864fe957d';
-- Obs.: depois da proteção de parcerias de venda assinada, estas duas voltas precisam ser
-- feitas por admin logado ou com a marca de correção administrativa (ver migration).
