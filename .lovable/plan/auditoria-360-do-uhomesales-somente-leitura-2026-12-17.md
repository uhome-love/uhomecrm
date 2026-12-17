# Auditoria 360° do UhomeSales (somente leitura)

## O que será entregue

Um pacote de documentação `UHOME_SALES_MASTER_ECOSYSTEM_AUDIT_2026.zip`, salvo nos seus Arquivos (fora do CRM), com os 31 documentos (00 a 30) e as 11 pastas pedidas no roteiro enviado (diagramas, dicionário de dados, indicadores, dados agregados, relatórios, documentação técnica e comercial, integrações, IA, Homi, Lia).

Nada no CRM é alterado: nenhuma tela, regra, tabela, função, automação, disparo ou publicação.

## Regras que vou seguir durante a auditoria

- Somente leitura do código, da documentação existente, das memórias do projeto e de consultas agregadas ao banco.
- Sem segredos, tokens, senhas ou chaves em nenhum documento (só os nomes das integrações).
- Sem dados pessoais de clientes: nada de nome, telefone, e-mail ou CPF de lead. Os dados comerciais saem em totais (por mês, equipe, corretor, origem, produto).
- Sem ler o texto de conversas privadas (WhatsApp, Lia, Homi); só contagens e estrutura.
- Sem testes ativos de segurança; só leitura do resultado da verificação de segurança já existente.
- Cada descoberta recebe uma das 9 classificações do roteiro (confirmada no código, no banco, na documentação, em dados agregados, histórico possivelmente desatualizado, parcialmente implementada, externa ao projeto, hipótese, não verificável).
- Cada documento registra data, versão e commit analisado.
- O que não for acessível vai para `28_LIMITACOES.md` e a auditoria continua.

## Etapas

Cada etapa termina com os documentos salvos e o checklist atualizado, para não perder progresso. Ao fim de cada uma eu aviso o que ficou pronto e sigo para a próxima.

```text
ETAPA A  Arquitetura, inventário, banco, perfis, regras comerciais
         -> 00, 02, 03, 04, 05, 06 + /diagramas, /dicionario-de-dados, /documentacao-tecnica
ETAPA B  Indicadores, funil, origem das vendas, resultados 2026, safras, Missão 2027
         -> 07, 08, 09, 10, 11, 12 + /indicadores, /dados-agregados
ETAPA C  Marketing e tracking, Homi, Lia, reengajamento, memória e IA
         -> 13, 14, 15, 16, 23 + /integracoes, /ia, /homi, /lia
ETAPA D  Reuniões executivas, agenda e tarefas, financeiro, RH e Academia, site, automações
         -> 17, 18, 19, 20, 21, 22 + /relatorios, /documentacao-comercial
ETAPA E  Qualidade, portabilidade, maturidade, roadmap, limitações, fontes, decisões do CEO,
         resumo executivo e montagem do ZIP
         -> 01, 24, 25, 26, 27, 28, 29, 30 + ZIP final
```

## Pontos que já aviso desde agora

- Resultados de 2026: uso o número já auditado nesta conversa (137 vendas, R$ 75.245.023,29) e deixo explícito que 15 vendas de agosto a outubro ainda estão com valor estimado, e que há R$ 0,01 de diferença num rateio.
- Histórico de desenvolvimento: o que existe é o histórico de versões do código e as memórias do projeto; decisões tomadas fora do CRM não aparecem e serão marcadas como "não verificável".
- Site Uhome, Meta, Google, Make, Jetimob e demais serviços de fora: documento só o lado que o CRM enxerga (o que envia e o que recebe); o lado deles entra como "externa ao projeto".
- "Em produção" x "existe no código": só classifico como em uso o que tiver movimento recente nos dados agregados; o resto fica como "existe no código, uso não confirmado".
- Missão 2027 e Roadmap: são propostas baseadas nos dados; entram como interpretação, e as escolhas ficam em `30_DECISOES_PENDENTES_DO_CEO.md`.
- É um trabalho longo. Se o limite de execução chegar antes do fim, deixo o progresso salvo e a frase exata para continuar.

## Fechamento

Ao final, envio no chat: resumo executivo sem linguagem técnica, principais descobertas, limitações, oportunidades comerciais, funcionalidades pouco aproveitadas, riscos operacionais, lista dos documentos gerados, o que não foi possível acessar e o ZIP para baixar.

## Detalhes técnicos

- Saída em `/mnt/documents/UHOME_SALES_MASTER_ECOSYSTEM_AUDIT_2026/` + ZIP; rascunhos e extrações em `/tmp/auditoria`. Nenhum arquivo dentro do repositório além do checklist de progresso em `roadmap.md`.
- Código: varredura estática de `src/` (rotas em `App.tsx`, páginas, guards de papel, menus), `supabase/functions/` (inventário de edge functions, `_shared`, `config.toml`), `drizzle/migrations`, `docs/`, memórias em `/mnt/project/memory`.
- Banco (só SELECT): `information_schema` e `pg_catalog` para tabelas, colunas, FKs, índices, enums, views, funções, triggers e policies; `cron.job` para rotinas agendadas; contagens e somas agregadas com corte BRT, excluindo `is_teste`. Indicadores de venda a partir de `v_fato_venda`, etapas a partir de `v_negocios_pipeline`, equipe pela época do fato (`fn_equipe_na_data`).
- Dicionários em JSON gerados direto do catálogo do banco; agregados em CSV e uma planilha XLSX consolidada; diagramas em Mermaid.
- Prompts de Homi/Lia: só os textos autorais presentes no código/config, sanitizados (sem chaves, sem dados de clientes); conteúdo de `ia_mensagens`, `lia_conversas`, `homi_conversations` e `lead_messages` não é lido.
- Segurança: leitura do último resultado da verificação existente e das policies no catálogo; nenhum teste ativo.
- Varreduras grandes (inventário de páginas, edge functions) rodam em tarefas de apoio somente leitura para não estourar contexto.
