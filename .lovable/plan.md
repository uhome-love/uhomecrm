# Protótipo "HOMI Hoje" — tela inicial do corretor (sem substituir /corretor)

## Objetivo
Validar o HOMI como tela inicial ativa do corretor numa rota nova (/homi-hoje). A tela atual /corretor, o /homi e todas as regras (Roleta, distribuição, tarefas, visitas) ficam intactos. Seguindo o fluxo do projeto: mockup aprovado por Lucas → este plano aprovado → construção em fases → validação ao vivo no computador e no celular (390px).

## Como a tela fica (de cima para baixo)
```text
┌──────────────────────────────────────────┐
│ [mascote Homi] Boa tarde, Thalia!        │
│ frase do dia · sábado, 05/12             │
├──────────────────────────────────────────┤
│ BRIEFING DO DIA (6 cartões clicáveis)    │
│ Tarefas hoje | Visitas p/ realizar       │
│ Visitas p/ registrar | Leads novos       │
│ Desatualizados >7d | Roleta: faltam X    │
├──────────────────────────────────────────┤
│ POR ONDE COMEÇAR (top 5 + motivo)        │
│ 1. Fulano — visita de ontem sem registro │
│ 2. Ciclano — novo lead, sem contato      │
├──────────────────────────────────────────┤
│ RoletaTurnoCard (o mesmo de hoje)        │
├──────────────────────────────────────────┤
│ CONVERSA COM O HOMI                      │
│ [mensagens]  [campo de texto] [🎤 breve] │
└──────────────────────────────────────────┘
```

## O que já existe e será reaproveitado (sem alteração)
- `src/components/corretor/rotina/RoletaTurnoCard.tsx` — credenciamento (item 4), usado como está.
- `src/components/corretor/rotina/MeuFocoHoje.tsx` e `ProximaVisitaCard.tsx` — podem aparecer como blocos auxiliares; a lógica de prioridade deles serve de referência.
- `src/hooks/useRoletaPerformanceStatus.ts` — visitas da semana e status de credenciamento (fonte já alinhada a `roleta_apto_janela` / `roleta_visitas_realizadas_periodo`).
- `src/hooks/useCorretorDailyStats.ts` (onde vive a motivação diária usada pelo dashboard) — frase do dia.
- Saudação por horário em BRT: mesma lógica do CorretorDashboard (será extraída só se for trivial; senão replicada em 5 linhas).
- Mascote: componentes de marca do HOMI já usados no header / HomiWorkspace (tokens homi-*).
- Conversa: edge function `homi-assistant` / `homi-chat` já existentes (usadas no HomiWorkspace).

## O que precisa ser criado
Arquivos (todos novos, cada um < 300 linhas):
- `src/pages/HomiHoje.tsx` — página, só monta as seções.
- `src/components/homi-hoje/HomiSaudacao.tsx`
- `src/components/homi-hoje/HomiBriefingCards.tsx` — 6 cartões; clique leva à tela existente (/tarefas, agenda de visitas, pipeline filtrado).
- `src/components/homi-hoje/PorOndeComecar.tsx` — 5 leads + motivo; clique abre o Lead Detail (diretriz "Tudo no Lead").
- `src/components/homi-hoje/HomiConversaEmbutida.tsx` — campo de texto; botão de áudio desabilitado ("em breve").
- `src/hooks/useHomiBriefingCorretor.ts` — busca os números do briefing.
- `src/lib/homiPrioridade.ts` — regra pura que ordena os leads urgentes e gera o motivo (com teste em `src/test/homiPrioridade.test.ts`).
- Rota em `src/App.tsx`: `/homi-hoje`, só papel corretor (e admin para conferir), sem item no menu durante o protótipo (acesso por link).

## Dados do briefing (fase com dados reais)
Recomendação: uma única função no banco, `rpc_homi_briefing_corretor()` (SECURITY DEFINER, usa `auth.uid()` → profiles.id, nunca recebe corretor por parâmetro), devolvendo os 6 números + top 5. Uma chamada, regra no servidor, mesmo número no computador e no celular. Cálculos (tudo em BRT, `is_teste` filtrado):
- Tarefas de hoje: `pipeline_tarefas` pendentes do corretor com vencimento hoje (+ atrasadas separadas).
- Visitas para realizar: `visitas` do corretor com data hoje e status marcada/confirmada.
- Visitas para registrar: `visitas` marcadas com horário já passado sem resultado (mesma régua do VisitaPendenteBloqueio).
- Leads novos: `pipeline_leads` do corretor em Novo Lead / Sem Contato, não arquivados.
- Desatualizados: leads ativos do corretor sem ação humana há mais de 7 dias (reutilizar `_pipeline_ultima_acao_humana`, a mesma régua do filtro "Dias sem ação" — não criar régua nova).
- Roleta: lido de `useRoletaPerformanceStatus` no front (não duplicar no RPC): "faltam X visitas" = 2 − visitas válidas.
- Top 5 "Por onde começar", ordem sugerida: visita sem registro → visita hoje → novo lead sem contato (SLA) → tarefa atrasada → lead em Aquecimento/Atendimento mais parado. Motivo em texto curto.

Alternativa sem migration (para a fase 2a): 4–5 consultas diretas com o cliente padrão, que já respeitam o RLS do corretor. Mais simples, porém mais chamadas e risco de divergir da régua do servidor. Proposta: começar assim e só criar o RPC se a validação aprovar o conceito.

## Conversa com o HOMI
- Reutilizar `homi-assistant` (ou `homi-chat`), enviando junto um "contexto do dia" montado no front a partir do briefing e do top 5 (nomes e etapas, sem telefone/e-mail).
- O HOMI só responde e sugere; não altera lead, etapa, tarefa nem Roleta pelo chat no protótipo.
- Uso registrado em `homi_ia_uso` como já acontece nas funções existentes.
- Observação: `homi-briefing` atual é só para admin/CEO — não será reutilizada para o corretor.

## Riscos e pontos de atenção
- Permissão: cada corretor vê só os próprios leads. RLS cobre consultas diretas; no RPC, identidade vem de `auth.uid()`. Atenção ao mapeamento profiles.id ≠ auth.users.id (corretor_id usa profiles.id em parte das tabelas).
- Parcerias: decidir se lead em parceria conta para os dois (sugestão: sim, como na carteira).
- Performance: home é aberta muitas vezes; usar React Query com cache curto (1–2 min) e uma chamada agregada; evitar o limite de 1000 linhas (contar no servidor).
- Dados desatualizados: mostrar "atualizado às HH:MM" e botão atualizar; não usar realtime no protótipo.
- IA: custo por mensagem e risco de inventar dados — prompt restrito ao contexto enviado, sem números fora dele.
- Não duplicar regras: Roleta e "visita sem registro" vêm das fontes únicas já existentes.
- Bloqueios existentes (VisitaPendenteBloqueio, aviso de reengajamento) continuam aparecendo por cima também nesta tela.

## Fases
1. Protótipo visual com dados mockados: rota /homi-hoje, todas as seções, chat com respostas fixas. Validar com Lucas no computador e no celular. Sem banco, sem IA.
2. Dados reais: (a) consultas diretas + RoletaTurnoCard real; (b) se aprovado, RPC `rpc_homi_briefing_corretor` (1 migration, dentro do horário permitido) + teste da regra de prioridade.
3. Conversa real com o HOMI usando contexto do dia, só leitura.
4. (Futuro) Áudio, e decisão de virar ou não a home padrão do corretor — decisão separada.

## Detalhes técnicos
- Nenhum arquivo existente é modificado além de uma linha de rota em `src/App.tsx`.
- Fase 1 e 2a: só código, sem migration. Fase 2b: 1 migration (função). Fase 3: possivelmente ajuste de prompt em edge function existente, sem tabela nova.
- Regra registrada no AGENTS.md ao construir: briefing do corretor lê fontes únicas existentes (roleta, visitas pendentes, última ação humana).
