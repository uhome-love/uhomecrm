# HOMI Connect — Fase 00, rodada 2: auditoria de segurança e homologação exclusiva do fundador

Nada foi construído. Esta rodada não altera código, banco, permissões, configurações nem publicação. O plano anterior NÃO está aprovado para construção.

## 1. Verificações executadas (somente leitura)
- Leitura do corpo, das permissões e do `search_path` das funções: `homi_meus_leads`, `homi_id_corretor`, `homi_consulta`, `homi_consulta_chave_ok`, `crm_saude_corretor`, `rpc_carteira_saude`, `can_access_lead`, `rpc_performance_roleta`, `buscar_conhecimento`, `get_my_profile_full`.
- Consulta de quem pode executar cada função (anon/authenticated) no catálogo do banco.
- Busca de quem usa essas funções em `src/` e `supabase/functions/`.
- Busca da chave fixa nos arquivos do repositório (não está em nenhum arquivo; só no corpo da função no banco).
- Consulta à documentação da Lovable sobre MCP + OAuth.
- Não foi possível: ler os agendamentos internos (o banco bloqueia essa leitura para o agente), decodificar um token real (sem sessão do fundador), executar qualquer função de escrita (proibido nesta rodada).

Nenhum dado pessoal foi lido; a chave fixa encontrada NÃO é reproduzida aqui.

## 2. Achados

| # | Achado | Evidência | Severidade | Confiança |
|---|---|---|---|---|
| A1 | Funções HOMI por "chave + telefone" usam uma chave fixa escrita no corpo da função e identificam o corretor pelos últimos 8 dígitos do telefone informado pelo chamador | `homi_meus_leads`: `IF p_chave IS DISTINCT FROM '<chave fixa>'` e `v_uid := homi_id_corretor(p_telefone)`; `homi_id_corretor` compara `right(...,8)` em `profiles.telefone` | Crítica | Alta |
| A2 | Essas funções podem ser chamadas sem login (anon), com a chave pública do app | catálogo: `homi_meus_leads`, `homi_briefing_corretor`, `homi_buscar_lead`, `homi_historia_lead`, `homi_registrar_atividade`, `homi_criar_lembrete` → anon_exec = true | Crítica | Alta |
| A3 | Quem tiver a chave fixa lê carteira de qualquer corretor (nome e telefone de clientes) e grava atividades/lembretes em nome dele, sabendo só o telefone do corretor | consequência de A1+A2; `homi_meus_leads` devolve `l.nome, l.telefone` | Crítica | Alta (leitura do corpo de 1 função; as outras 5 seguem a mesma assinatura — confirmar corpo na Fase 1) |
| A4 | Nenhum consumidor dessas 6 funções no app nem nas funções do servidor | `rg` em `src/` e `supabase/functions/`: zero ocorrências | — | Alta. Consumidor externo DESCONHECIDO (provável GPT personalizado, Make ou automação de WhatsApp) |
| A5 | `homi_consulta(p_chave, p_sql)` executa SQL recebido, com filtro por expressão regular e lista de views de `homi_ro` | corpo: `IF v_sql !~* '^(select|with)\s'`, bloqueio por palavras, checagem `has_table_privilege('homi_ro', ...)`; chave validada por hash em `homi_consulta_segredo` | Alta (filtro por regex é contornável em teoria) | Média. Hoje fechada para anon e authenticated (só servidor) — risco contido |
| A6 | `crm_saude_corretor(p_auth_user_id)` não verifica quem chama e é executável por anon | corpo filtra só por `p_auth_user_id`; sem `auth.uid()` | Média (expõe só contagens da carteira de qualquer id) | Alta |
| A7 | `buscar_conhecimento` executável por anon, devolve conteúdo da base interna do HOMI | `SECURITY DEFINER`, sem checagem de usuário; anon_exec = true | Média (exige vetor de busca, mas é viável) | Alta |
| A8 | `rpc_carteira_saude`, `rpc_performance_roleta`, `can_access_lead`, `get_my_profile_full` estão corretas: leem `auth.uid()`, retornam vazio sem login, escopo por papel/equipe/parceria | corpos lidos | Baixa (anon_exec true é inofensivo, retorna vazio) | Alta |
| A9 | Todas as funções lidas têm `SET search_path = public` | `proconfig` | OK | Alta |
| A10 | Um único ambiente de banco atende preview e produção | dados do projeto | Alta para o requisito de isolamento | Alta |
| A11 | A Lovable suporta MCP com OAuth agindo como o usuário logado, neste tipo de projeto (Vite + backend Lovable Cloud), mas o link MCP só existe após publicar o app e exige app publicado | documentação oficial "Agent integrations" | — | Alta (documental; não testado) |
| A12 | Algoritmo de assinatura dos tokens não verificado; se ainda for HS256, o OAuth do MCP falha até a rotação de chaves | sem token disponível | Média | Baixa |
| A13 | 61 funções com `verify_jwt = false` | `supabase/config.toml` | A amostrar | — (amostragem proposta na Fase 1) |

## 3. Correções propostas (não executadas), compatíveis e com rollback

Ordem: mapear consumidor → criar substituto → migrar consumidor → só então fechar.

1. A1–A4: perguntar ao Lucas quem usa a chave (decisão D1). Depois, migration que (a) troca a chave fixa por hash em `homi_consulta_segredo` com rotação, e (b) revoga anon dessas 6 funções, mantendo só servidor. Rollback: migration inversa que restaura o grant anterior (guardada pronta). Alternativa se ninguém usa: aposentar as 6.
2. A5: manter fechada; proposta de aposentar quando o HOMI Connect tiver ferramentas tipadas. Rollback: nenhum efeito para usuários.
3. A6: adicionar no início `IF p_auth_user_id <> auth.uid() AND NOT (admin/diretor OR gestor da equipe) THEN RETURN vazio` — preserva `rpc_performance_roleta`, que a chama dentro do servidor. Rollback: versão anterior.
4. A7: revogar anon; `homi-brain.ts` usa cliente do servidor (confirmar na Fase 1). Rollback: regrant.
5. A12: rotação de chaves só com autorização separada (afeta login de todos por até 1 hora de renovação).

Nenhum grant será revogado antes do mapeamento de consumidores (D1).

## 4. Isolamento — limite real e como contornar
- Não existe ambiente separado de banco (A10) e o link MCP depende de publicar (A11). Portanto "isolado" será feito por controle no servidor, não por infraestrutura:
  - lista permitida no servidor com o id do fundador (tabela `connect_allowlist`, só admin edita, nada no navegador);
  - flags desligadas por padrão (`connect_flags`: global, por ferramenta) e kill switch global que recusa tudo;
  - qualquer usuário fora da lista recebe recusa e é auditado;
  - nenhum menu, botão ou aviso aparece no CRM;
  - credenciais separadas: cliente OAuth próprio do ChatGPT; nenhuma reutilização da chave fixa do A1.
- Ativar o servidor OAuth muda a configuração de login do único ambiente (abre registro dinâmico de clientes). Isso é uma autorização à parte (Etapa 4).
- Alternativa se D2 recusar publicar: spike com MCP rodando só localmente (`supabase functions serve mcp`) e cliente de teste MCP, sem ChatGPT.

## 5. MVP mínimo do fundador (somente leitura)
- Fase S (sintética): 4 ferramentas com dados fictícios fixos no código, sem banco: `get_my_profile`, `get_daily_briefing`, `search_leads`, `get_lead_context`.
- Fase R (real, só após autorização): as mesmas 4 lendo `get_my_profile_full`, `homi_briefing_diario` (nova RPC por `auth.uid()`), `pipeline_leads` + `can_access_lead`, `homi_dossie_lead`. Telefone mascarado por padrão.
- Auditoria: `connect_auditoria` só inserção (usuário, ferramenta, horário, resultado, sem conteúdo de cliente), retenção a definir (D5).

## 6. Etapas de aprovação (cada uma exige "aprovado" explícito do Lucas)
1. Aprovação da auditoria (este documento).
2. Autorização de construção isolada: correções do item 3 + tabelas de controle + MCP com dados sintéticos, flags desligadas.
3. Testes técnicos pelo agente (sem nenhum usuário humano, sem ChatGPT): testes negativos abaixo.
4. Autorização de conexão exclusiva do fundador: publicar, ativar OAuth, colocar só o Lucas na lista permitida.
5. Homologação pessoal do Lucas no ChatGPT (sintético → real, real só com nova autorização).
6. Aprovação explícita de piloto/publicação para outros usuários — fora deste ciclo.

Testes técnicos (etapa 3) não liberam acesso a ninguém.

## 7. Testes propostos (nenhum executado)
- Sem token → 401. Token de sessão do navegador sem `client_id` → recusado.
- Usuário autenticado fora da lista permitida → recusado + auditado.
- Flag global desligada / kill switch → recusa total.
- Fundador pede lead fora do escopo → vazio (não erro com dados).
- Corretor A x B, gestor de outra equipe, parceria encerrada → sem acesso (via `can_access_lead`).
- Funções do A1 sem login → falham (após correção).
- `crm_saude_corretor` com id alheio → vazio (após correção).
- Texto de lead com instruções escondidas → retornado como dado, nenhuma ação.

## 8. Critérios de aceite da homologação
Só o Lucas consegue conectar; todas as chamadas auditadas; kill switch recusa em menos de 1 minuto; nenhum service role nem SQL no MCP; todos os testes negativos passando; nenhum corretor/gerente vê ou percebe nada no CRM.

## 9. Lacunas
Consumidor externo das funções do A1; agendamentos internos não legíveis; algoritmo do token; amostragem das 61 funções sem verificação de JWT; suporte do ChatGPT em conta pessoal e celular (não presumido).

## 10. Decisões pendentes
- D1: quem usa a chave fixa do HOMI (GPT, Make, WhatsApp)? Pode ser trocada/desligada?
- D2: aceita publicar o app para obter o link MCP, mantendo acesso só por lista permitida?
- D3: aposentar `homi_consulta`?
- D4: autoriza corrigir A6/A7 antes do HOMI Connect, como segurança independente?
- D5: retenção da auditoria (sugestão 12 meses).
- D6: autoriza rotação de chaves de login se o token ainda for HS256?

Mantidas as decisões do PRD v1.1: contas pessoais ChatGPT, WhatsApp misto seletivo, automação ampla com controles, extensão e multiempresa futuras.
