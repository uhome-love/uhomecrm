# Correção das vendas de 2026 e ranking sem gerentes

## Objetivo
Deixar o VGV de 2026 igual ao que o Lucas confirmou, venda por venda, proteger as parcerias de venda assinada e tirar os gerentes do ranking de corretores. Sem mexer na estrutura do CRM.

## O que foi conferido hoje no CRM (só leitura)

| Venda | Como está hoje | Como fica |
|---|---|---|
| Rafaella Tomasi (Casa Tua, 30/04, Luiza) | valor final R$ 690.000,00; estimado R$ 604.500,00 | valor final R$ 604.500,00 |
| Jessé Toledo (Open Bosque, Larissa) | R$ 301.187,20 | sem mudança |
| José Lauro (Shift, 03/03) | parceria ativa Jéssica + Bruno Schuler (trocada em 11/12) | Jéssica + Gustavo Niz, 50/50 |
| Edson Lopes (Connect JW, 31/05) | parceria Rafaela Campos + Gustavo encerrada sozinha em 04/11; 100% Rafaela | parceria volta a valer, 50/50 |
| Alexandre Marques (Shift 1301, Cássio) | uma venda só, R$ 433.869,00, com data 18/09 | Shift volta para 19/05 |
| Alexandre Marques (AWA 1908) | existe só a intermediação de 17/09, R$ 379.100,00, sem venda | vira venda nova do Cássio, 18/09 |
| Leonardo Dorneles (Mood 1107, 18/09) | Gabriel Vieira, R$ 299.000,00 | sem mudança |
| Stuardo (Square Garden) | 100% Leo | sem mudança (não foi pedido) |

Os documentos de intermediação confirmam as duas parcerias: José Lauro tem Gustavo e Jéssica; Edson Lopes tem Rafaela e Gustavo.

Outras parcerias de vendas de 2026 com corretor desligado já estão preservadas (Leo Dorneles com Jéssica e com Flávio). A parceria Leo + Matheus da Fernanda Valiati continua encerrada, porque foi encerrada com autorização do Lucas em 29/10.

## Resultado esperado
- Vendas de 2026: de 136 para **137**.
- VGV de 2026: de R$ 74.951.423,29 para **R$ 75.245.023,29** (menos R$ 85.500,00 da Rafaella Tomasi, mais R$ 379.100,00 do AWA).
- Bruno Schuler perde R$ 201.712,75 que eram do Gustavo (José Lauro).
- Rafaela Campos passa R$ 224.460,00 para o Gustavo (Edson Lopes).
- Por equipe, pela equipe da época: José Lauro fica metade Gabrielle (Jéssica) e metade Bruno (Gustavo); Edson Lopes fica inteiro na equipe Bruno.
- Maio ganha a venda do Shift; setembro fica com a venda do AWA.

## Ranking de corretores sem gerentes
- Gabriel Vieira, Bruno Schuler e Junior Padilha saem do ranking de corretores.
- As vendas deles continuam contando no total da empresa e no total da equipe.
- Atenção: o Junior tem vendas de quando era corretor (2,5 vendas, R$ 1.237.826,68 na auditoria). Com a regra "todos os gerentes", elas também saem do ranking de corretores. Se quiser manter essas, me avise ao revisar o plano.
- Corretor desligado continua aparecendo no ranking com as vendas dele.

Antes e depois (exemplo, equipe Gabriel):

```text
ANTES                              DEPOIS
...                                ...
Adriana Kaiser    1.227.793,68     Adriana Kaiser    1.227.793,68
Gabriel Vieira    1.011.000,00     William Ferreira    879.200,00
William Ferreira    879.200,00     ...
Total da equipe: igual             Total da equipe: igual
```

Como a tela não ganha nada novo, só deixa de listar os gerentes, esse antes e depois é o desenho desta mudança.

## Proteção para o futuro
Parceria de um cliente com venda assinada não muda mais sozinha quando o corretor é desligado, a carteira é transferida ou o cliente volta ao funil. Só o CEO consegue alterar.

Limite conhecido: se o mesmo cliente comprar de novo, a parceria antiga continua valendo para a nova compra até o CEO ajustar.

## Fases
1. Correções de dados das 4 vendas e criação da venda do AWA, com registro no histórico do Financeiro (valor antigo e novo).
2. Proteção das parcerias de venda assinada.
3. Ranking de corretores sem gerentes, em todas as telas que mostram esse ranking.
4. Conferência final: total do ano, soma por corretor e por equipe fechando com o total, e as telas abertas no computador e no celular.

Cada fase é conferida antes da próxima. Nada é publicado sem o Lucas pedir.

## Detalhes técnicos

Fase 1 (dados, sem migration):
- `negocios` 158c5e43 (Tomasi): `vgv_final` = 604500.
- `negocios` 4eb3b379 (Shift): `data_assinatura` = 2026-05-19.
- `pipeline_parcerias` 450fb639 (José Lauro): `corretor_parceiro_id` volta para Gustavo Niz (d53e3aa3).
- `pipeline_parcerias` 89e2db01 (Edson Lopes): `status` = ativa, `encerrada_em` nulo, motivo com nota da correção.
- Nova linha em `negocios` para o AWA 1908 (Cássio, ganho, ativo, R$ 379.100,00, 2026-09-18), ligada à intermediação 023cc98d e ao mesmo cliente. Antes de inserir, conferir o que `validar_venda_completa`, `consolidar_lead_ganho` e `sync_lead_stage_on_venda` fazem nesse caso, para a venda do Shift não ser alterada.
- Cada alteração grava uma linha em `financeiro_historico` (append-only). As travas `venda_edicao_oficial_guard` e `guardar_venda_assinada` só bloqueiam edição feita por usuário logado, então a correção administrativa passa.
- Guardar um arquivo de volta em `docs/` com os valores anteriores.

Fase 2 (uma migration aditiva):
- Trigger BEFORE UPDATE/DELETE em `pipeline_parcerias`: se o lead tem venda ganha, ativa e assinada, e a parceria está ativa, a mudança de status ou de corretores é ignorada, exceto para admin logado ou correção administrativa marcada. Assim `reset_ciclo_reentrada` e `encerrar_parcerias_troca_corretor` seguem funcionando para os demais leads.
- Motivo de manter `status='ativa'` como fonte: é o que usam `v_fato_venda`, `v_kpi_negocios`, `_kpi_team_window_core`, `natal_mural_vendas` e o ranking antigo. Nenhuma dessas fontes precisa mudar.
- Teste em transação com ROLLBACK: troca de corretor e reentrada em lead com venda não mexem na parceria; em lead sem venda continuam encerrando.

Fase 3 (mesma migration + frontend):
- Função `ids_gerentes()` (SECURITY DEFINER, só leitura, devolve os usuários com papel gestor) como fonte única.
- Primeiro passo: listar todas as telas com ranking de corretores por venda/VGV. Já localizadas: `rankingVendas` em `src/lib/vendasRelatorio.ts` (Vendas Realizadas), `PerformanceHub` (via `useMetricasSSOT`), `useRankingsData.fetchNegocios` (Ranking de Equipe), `useCeoDashboard`, Placar de TV e placar de Natal (`rpc_placar_natal`).
- Um helper único no frontend filtra gerentes só na lista de corretores; totais de empresa e equipe usam as linhas completas.
- Teste automatizado: gerente fora do ranking, total da equipe igual, corretor desligado presente.

Fase 4:
- Consulta de reconciliação: soma de `vgv_rateado` por corretor = soma por equipe = total de 2026 = R$ 75.245.023,29, 137 vendas.
- Abrir Vendas Realizadas, Performance e Ranking no computador e em 390px.

## Riscos
- Segunda venda no mesmo cliente (AWA): gatilhos de venda podem tentar mover o cliente ou tocar a venda antiga. Por isso a checagem antes do insert e teste em transação.
- Mudar a data do Shift para maio altera relatórios de maio e de setembro já vistos.
- Migration em horário comercial: uma só, dentro da exceção já aprovada para Financeiro e Vendas.

## Ideias opcionais
- Guardar os participantes de cada venda no momento da assinatura, para que duas compras do mesmo cliente possam ter parcerias diferentes.
- Confirmar com contrato as 15 vendas de agosto a outubro sem valor final (R$ 7.006.137,92 pelo estimado).
