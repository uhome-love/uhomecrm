# Auditoria técnica e plano — Conector MCP UhomeSales

Somente planejamento. Não autoriza código, migrations, ativação OAuth, alterações de dados, envio ou publicação. Substitui o plano anterior por ser uma solicitação diferente; a pendência de interesse/Fila CEO continua sem execução. Nenhuma mudança em roadmap.md neste modo.

## 1. Parecer e correções da especificação

Viável no stack atual, condicionado à homologação de identidade, autorização e interoperabilidade. Não exige IA própria nem migração de framework.

Confirmado em 23/12/2026 por código, catálogo e policies reais:
- React 18 + Vite 5 + React Router 6; cliente Cloud existente. Sem dependência MCP, plugin MCP ou consentimento MCP nos caminhos pesquisados.
- OAuth server DESLIGADO, sem authorization_path ou DCR. Login atual em /auth redireciona a / e não preserva consentimento. Login/sessão existente não é autorização OAuth para agentes.
- Profiles ativos: 1 admin, 23 corretores, 4 gerentes, 1 RH. user_roles já contém diretor; existe 1 perfil ativo com esse papel. “Não existe diretor” só vale para o texto cargo, não para autorização.
- user_roles será autoridade de papel; profiles.cargo apenas apresentação. profiles.ativo é legível e deverá ser validado em toda chamada.
- crm.read/crm.write NÃO são escopos comerciais nativos garantidos pelo provedor. Usar identidade OAuth e capacidades internas do conector; não apresentar aqueles nomes como grants já existentes.
- Não criar tabelas próprias de clientes OAuth, tokens ou refresh. O provedor gerenciado possui essa responsabilidade.
- Retirar fallback de token pessoal/sessão copiada. Cliente sem OAuth compatível fica pendente; nunca tornar dados públicos como alternativa.
- properties tem 25.133 ativos, estoque_status nulo em todos os grupos consultados e synced_at entre 25 e 28/03/2026. Base ativa não comprova estoque/preço vigente em dezembro.

## 2. Arquitetura e identidade

```text
Muse / Claude / GPT
  → HTTPS Streamable HTTP + OAuth individual
  → MCP gerado pelo SDK na edge function
  → identidade + perfil ativo + papel + concessão + escopo
  → cliente Cloud com token do usuário
  → consultas autorizadas e transações comerciais existentes
```

Autorar ferramentas em src/lib/mcp, uma por arquivo, registradas em index.ts, com @lovable.dev/mcp-js e mcpPlugin do stack Classic. O SDK gera supabase/functions/mcp/index.ts: não editar a função gerada nem implantá-la separadamente. Ativação do MCP acontece por publicação, só com autorização futura.

MCP é adaptador, não segundo motor comercial. Não importar hooks de React para servidor. Reutilizar RPCs de jornada/visita e extrair apenas seletores puros necessários, sem copiar regras de etapa, saúde ou Roleta.

Identidade por chamada: sub verificado → profiles.user_id → profileId distinto → user_roles → equipe ativa. Não receber user_id/papel/gerente como autoridade do cliente. IDs de filtro enviados pelo agente só podem reduzir o escopo autorizado.

Escopo recomendado:
- Corretor: dono do lead; parcerias apenas se Lucas aprovar inclusão coerente com CRM.
- Gerente: próprios leads + corretores ativos de team_members sob sua gestão; resolver hierarquia com resolve_managed_brokers, sem aceitar gerente externo.
- Admin/CEO: consolidado, minimizado; não significa acesso irrestrito a qualquer campo financeiro via conector.
- Diretor: preservar papel existente e validar escopo aprovado; não promover gerente sênior implicitamente a admin.
- RH e demais papéis: negar ferramentas comerciais por padrão.

pipeline_leads/visitas usam authId; negocios usa profileId. Há compatibilidades históricas de visitas que devem ser preservadas nos seletores. has_role, can_access_lead e is_lead_in_my_team ajudam, mas algumas policies são mais amplas que a especificação.

## 3. RLS: ajuda, obstáculos e bloqueios

| Evidência atual | Consequência para MCP |
|---|---|
| Leads: dono, gestor por equipe, admin/diretor e parceria | RLS reutilizável, acrescida de escopo comercial mais restrito |
| Visitas: corretor também lê visitas de colegas da equipe | Filtrar dono explicitamente no MCP; RLS sozinha não cumpre “só seus” |
| Anotações: gestor tem policy ampla de ALL | Não consultar/gravar sem conferir acesso ao lead |
| Atividades/tarefas: INSERT pode exigir só created_by | Não autoriza qualquer lead; conferir vínculo e responsável |
| properties: autenticados leem inclusive inativos | ativo=true obrigatório, lista explícita de campos; excluir jetimob_raw/comissão |
| profiles: privilégios por coluna | SELECT * falha; nome/id/ativo são legíveis, email/CPF/telefone protegidos |
| notifications, homi_alerts e memórias pessoais | Leitura do próprio destinatário/usuário; gerente não recebe alertas privados do time |
| audit_log: gestor pode ler log amplo; INSERT exige user_id | Não expor tabela; auditar no servidor e limitar consultas do conector |
| v_corretor_equipe e v_lead_timeline: security_invoker=true | Bons candidatos, ainda exigem recorte e minimização |
| v_kpi_*, v_corretor_roleta_status e v_midia_lead_jornada sem security_invoker=true | Não presumir isolamento; examinar cada definição antes de expor |

rpc_carteira_saude fixa escopo não-admin; rpc_performance_roleta autoriza gestor/admin/diretor. rpc_metricas aceita filtros opcionais e não tem checagem explícita auth.uid na definição: não usar como contrato de segurança sozinho. Views homi_* pesquisadas não concedem SELECT a authenticated: não ampliar grants para facilitar MCP.

Gate crítico: token OAuth com papel authenticated pode alcançar Data API/RPCs fora do catálogo MCP. “Servidor só publica leitura” NÃO prova token somente leitura. Na fase 0, verificar claims e acesso direto; se necessário, restringir tokens de clientes OAuth nas policies/transações relevantes por client_id/capacidade, sem alterar sessões normais. Não liberar piloto enquanto capacidades concedidas puderem ser contornadas.

## 4. OAuth, descoberta e interoperabilidade

Fase 0 deverá ativar OAuth gerenciado, sem construir emissor/token/refresh próprios. Validar authorization code + PKCE, state, resource/audience, issuer descoberto, expiração e claim client_id; SDK mantém rejeição de tokens de sessão copiados. Verificar assinatura real/JWKS antes de planejar rotação; não foi inspecionado token neste trabalho.

Criar consentimento em /.lovable/oauth/consent, usando o cliente atual e helpers de OAuth. Preservar URL completa ao passar por /auth e por qualquer signup/login habilitado, com next validado no mesmo domínio. Testar aprovação, negativa, autorização expirada, troca de conta e reconexão. A URL de autenticação configurada hoje é a publicada padrão; compatibilidade do domínio principal precisa de homologação.

Descoberta e transporte ficam com SDK/provedor. Domínio da tela CRM não obriga emissor OAuth a usar o mesmo domínio. Não prometer endpoint MCP customizado sem verificar suporte.

Mesmo endpoint e catálogo por usuário para três clientes, com configuração de cliente/callback própria. Claude e ChatGPT documentam MCP remoto/OAuth; Muse tem documentação de conectores, mas instalação customizada e agendamentos precisam ser comprovados na conta do Lucas. DCR é caminho inicial; registro prévio por plataforma somente se suportado pelo provedor/cliente. Sem OAuth compatível: pausar essa plataforma.

Desconexão: usar concessões/revogação gerenciadas, mais bloqueio interno por usuário/client_id se necessário. Não armazenar tokens em tabela. “Imediata” significa negar próxima chamada e revalidar antes de transações; não apaga dados que já chegaram ao agente. Cache não pode prolongar autorização.

## 5. Fase 1: ferramentas, fontes e varredura

| Ferramenta | Reutilizar / adequar |
|---|---|
| quem_sou_eu | profiles por colunas + user_roles + team_members; nunca devolver get_my_profile_full inteiro |
| meu_dia | seletores de useFilaDoDia/Homi: tarefas, visitas e leads; preservar semântica da Agenda |
| leads_sem_contato | pipeline_leads + etapa/ciclo atual; reentrada e atribuição não são cadastro antigo |
| leads_parados | saúde canônica/ação futura; não criar corte arbitrário de X dias como mesma régua |
| minhas_visitas | visitas do usuário/equipe e período BRT; separar agendamento, presença e feedback |
| status_roleta | roleta_performance_status e regras canônicas; v_corretor_roleta_status é view antiga com cálculos por corretor |
| buscar_lead | lead autorizado + v_lead_timeline curta; completar atividades, que essa view não reúne |
| resumo_funil | v_negocios_pipeline e fatos atuais; v_kpi_negocios ainda deriva fases legadas |
| alertas_novos | notifications/homi_alerts próprios; cursor (created_at,id), leitura sem marcar lida |
| materiais_produto | fichas/material/documentos autorizados; só condições comprovadamente vigentes |
| varredura_proativa | composição priorizada das fontes acima; não despejo de tabelas |

Novas consultas delimitadas/capacidades podem ser necessárias para consolidar varredura e identidade. Não criar novas views antes de medir e verificar reutilização. Cada resposta: gerado_em, BRT, escopo, fonte, limite/cursor, cobertura e estado desconhecido quando uma fonte falhar.

Prioridade inicial determinística e explicável: visita próxima/resultado pendente, SLA de novo lead, tarefa/ação vencida, negócio parado; valor e temperatura como desempate. Não alegar probabilidade de venda sem modelo validado. Agente externo prepara texto, não MCP invoca outra IA.

Varredura é leitura sob demanda. Agendamento é do cliente externo: não prometer Muse/Claude/GPT executando cron automaticamente. Começar briefing manual; homologar uma rotina no Muse depois. Sem novidade, silêncio; dedup por entidade+estado/prazo, cursores isolados por usuário/concessão, reconciliação periódica. Não criar scheduler CRM nem push para agentes no MVP.

Performance: estimativas do catálogo indicam ~105 mil atividades, 87 mil tarefas e 64 mil notificações. Evitar N+1, scans de timeline/mídia globais e cálculo Roleta para todos em cada chamada. Consultas em lote, limites 20–50, janelas curtas, cursor estável e planos medidos antes de adicionar índices. Metas de homologação, não medidas atuais: ferramentas simples p95 ≤2s e varredura ≤5s. Cache separado por usuário, concessão e escopo.

## 6. Imóveis e opções para lead

buscar_imoveis: filtro ativo, situação compatível e dados atualizados; poucos campos comerciais e links aprovados. opcoes_para_lead: conferir lead antes de ler perfil_interesse/lead_property_profiles/matches; cruzar property ativa e versão atual. Score explica critérios, não garante adequação ou financiamento.

lead-property-match usa lead_property_profiles, não perfil_interesse; código consultado usa cliente privilegiado, grava matches e não contém validação do chamador. Não chamar como ferramenta de leitura, nem copiar sua autorização. Implantação/acessibilidade real não foi testada. Risco a investigar separadamente antes de reutilização.

empreendimento_fichas tem updated_at, mas não validade explícita. Até haver fonte vigente comprovada: retornar opção com “preço/estoque a confirmar”, sem promessa e sem peça com preço antigo. Renovação da sincronização/fichas é bloqueio da oferta comercial confiável, não motivo para inventar estoque.

## 7. Fase 3: escrita interna

Começar nota/follow-up confirmado + criar tarefa; depois próxima ação/conclusão; mover etapa/visita/negócio só após homologação específica.

Transação única: validar usuário ativo/concessão/escopo → reservar idempotência → bloquear entidade → comparar versão esperada → chamar regra comercial → audit_log → guardar resultado → commit. Mesma chave+mesma intenção devolve resultado; mesma chave+payload diferente recusa. Concorrência na reserva exige unicidade (usuário,cliente,ferramenta,chave), não “ler antes e inserir depois”.

Audit_log tem request_id, mas a unicidade encontrada é específica de lia_recuperacao, não genérica. Planejar registro mínimo de execução idempotente sem tokens, após buscar estrutura reutilizável; auditoria e execução na mesma transação. Log com IDs/antes/depois minimizados, não transcrição de conversas, CPF ou credenciais.

RegistrarAtividadeModal hoje encadeia várias escritas; não copiar como transação atômica. Jornada/resultado de visita já têm RPCs com locks e validação; reaproveitar. homi_registrar_atividade usa chave estática e identidade por telefone: incompatível com OAuth individual, não reutilizar sua autorização.

Concluir tarefa exige tipo de contato e observação ≥10 letras. Visita futura não pode ser realizada; Ganho/nova compra e documentos seguem regras atuais. Confirmação humana precisa estar vinculada ao payload/versão: boolean aprovado informado pelo modelo não prova aprovação. Sem UI/receipt confiável do cliente, usar confirmação na tela CRM.

## 8. Entregas, esforço e homologação

Estimativas de engenharia, não prazo contratual; incluem testes, excluem esperas do provedor e aprovações.

| Fase | Viabilidade / entrega | Esforço |
|---|---|---|
| 0 | Condicional: OAuth, consentimento, identidade, revogação e isolamento direto/MCP | 4–7 dias úteis |
| 1 | Leitura e varredura com fontes canônicas, piloto Lucas | 4–7 dias |
| 2 | Kit, teste instalação e 3–5 pessoas | 2–4 dias + piloto 2–4 semanas |
| 3 | Escrita confirmada, atômica e idempotente | 6–10 dias |
| 4 | Envio aprovado por canal oficial, opt-out e dedup | 5–8 dias |

Menor MVP: quem_sou_eu, meu_dia e buscar_lead, com resposta de pendências priorizadas. Lucas testa admin e corretor de teste; depois acrescentar alertas/varredura completa. Busca com preço vigente, finanças, escrita e envios ficam fora do primeiro MVP. Cada entrega aprovada antes da próxima; mockups de consentimento/conexões/confirmar ações precedem código.

Homologação: usuários A/B/gerente/admin, leads is_teste; tentativas de ID alheio, troca de cargo/equipe, inativação, token expirado/revogado e Data API direta. Operacional exclui testes; ambiente de homologação permite só testes, definido no servidor. Conferir telas e dados em desktop/390px, sem salvar em lead real. Cenários monetários/visitas/parcerias não podem sofrer regressão.

## 9. Decisões e limitações

Lucas: parcerias entram no escopo do corretor? Diretor mantém consolidado ou só equipes delegadas? Quais pessoas do piloto, horários e primeiras escritas? Qual política de vigência e quem atualiza fichas? Muse é obrigatório para liberar MVP ou Claude/GPT podem validar transporte primeiro?

Não comprovado: OAuth real/PKCE/refresh/revogação por cliente, suporte da conta Muse, latência, implantação do handler de matching, segurança de todos os RPCs fora do catálogo e fluxo de aprovação externo. Não houve conexão de agente, envio de dado a terceiros, teste com token, escrita, migração, ativação ou publicação. Comercialização multi-imobiliária exige isolamento por empresa próprio; não está aprovada nem demonstrada neste CRM.
