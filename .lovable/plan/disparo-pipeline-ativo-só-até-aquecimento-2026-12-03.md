# Disparo: Pipeline ativo só até Aquecimento

## Objetivo
Na Central de Reengajamento, ao escolher o público "Pipeline ativo", só podem receber disparo leads em **Novo Lead, Sem Contato, Atendimento e Aquecimento**. Visita, Pós-Visita, Documentação, Proposta, Contrato e Ganho nunca recebem, mesmo se alguém tentar selecionar.

## O que muda na tela
- A lista de etapas do disparador passa a mostrar só as 4 etapas permitidas, com o aviso: "Leads de Visita em diante nunca recebem disparo."

## Trava no servidor (garantia)
- Na contagem/prévia do público e na fila de envio, as etapas recebidas são filtradas para as 4 permitidas (pela ordem da etapa, até Aquecimento). Etapas fora disso são ignoradas; se não sobrar nenhuma, o disparo é recusado com mensagem clara.

## Não muda
Descartados, Base de Leads, Oferta Ativa, regras de resposta (Fila CEO / aviso ao dono), distribuição, banco de dados. Nenhuma migração.

## Detalhes técnicos
- `src/components/central-nutricao/DisparoCustomizadoCard.tsx`: filtrar `stages` por `ordem <= 3` (tipos novo_lead, sem_contato, qualificacao, aquecimento) e limpar seleções inválidas.
- `supabase/functions/reengajamento-audience-preview/index.ts` e `reengajamento-descartados-enqueue/index.ts`: antes de `.in("stage_id", stageIds)`, buscar `pipeline_stages` com `ordem <= 3` e intersectar; publicar as duas funções.
- Teste unitário pequeno do filtro de etapas permitidas.

## Validação
Abrir o disparador no preview (computador e celular 390px), ver só as 4 etapas; chamar a prévia com uma etapa "Visita" e confirmar que é ignorada/recusada. Sem envio real.
