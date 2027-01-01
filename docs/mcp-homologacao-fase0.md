# Conector MCP — homologação da Fase 0 + MVP de leitura (23/12/2026)

Feita com usuário de teste temporário e lead `is_teste`; todos os dados de teste foram removidos ao final.
O acesso de agente foi obtido pelo fluxo real (registro do cliente, autorização com PKCE, consentimento, troca do código).

## Token de agente (leitura)
| Tentativa | Resultado |
|---|---|
| Ler tabelas direto (leads, perfis) | recusado (403) |
| Alterar o próprio lead, criar atividade, apagar tarefa | recusado (403) |
| Funções internas do banco fora das três consultas | recusado (403) |
| 10 funções do CRM (notificação, agenda, oferta ativa, HOMI, distribuição, criar usuário, upload, documento, push, intermediação) | recusado (403) |
| Enviar arquivo | recusado; listagem volta vazia |
| Alterar dados da conta / encerrar sessões | recusado pelo serviço de login (403) |
| quem_sou_eu, meu_dia, buscar_lead | respondem só com o alcance de quem conectou |
| meu_dia de outro corretor | recusado ("fora do seu escopo") |
| Lead real de outro corretor, por identificador | "não encontrado" |
| Busca ampla por nome comum | zero resultados fora do alcance |

## Conta e revogação
- Usuário inativo: recusado na chamada seguinte.
- Conexão revogada: recusada na chamada seguinte; renovação do acesso também falha.
- Sessão normal do CRM do mesmo usuário: continua lendo e usando as funções normalmente.
- Sessão copiada do CRM apresentada ao servidor do conector: recusada (401).

## Alcance por cargo
- Corretor: só o próprio. Gerente: próprio + equipe ativa (testado com gerente sem equipe). Administrador: empresa (varredura em 1,1 s; busca em 1,8 s).
- Diretor segue a mesma regra do administrador (não testado com usuário próprio).

## Não homologado
- Servidor do conector no endereço publicado (só entra no ar com a publicação); foi exercitado em ambiente local com o token real.
- Gerente com equipe real e diretor (não se altera equipe real para teste).
- Conexão a partir do Muse, Claude e GPT.
- Leitura em tempo real (canal de atualizações ao vivo) com token de agente.

## Como a trava funciona
- `conector_pre_request` roda antes de cada pedido de dados: token com `client_id` só passa em `/rpc/mcp_quem_sou_eu`, `/rpc/mcp_meu_dia`, `/rpc/mcp_buscar_lead`, com conexão ativa e transação somente leitura.
- `_shared/oauthGuard.ts`: `requireAuth`, `requireRealUser` e as funções com autenticação própria recusam token de conector.
- Arquivos: política restritiva em `storage.objects`.

## Tela "Conectar agente" e retorno do login (01/01/2027)
Autorizada por Lucas em 01/01/2027. Homologada no preview, no navegador, com usuário de teste temporário (corretor, sem leads) e um agente de teste registrado pelo fluxo real.

| Passo | Resultado |
|---|---|
| Abrir o pedido de conexão sem estar logado | vai para o login do CRM guardando o pedido |
| Entrar com e-mail e senha | volta para a mesma tela, com o mesmo pedido |
| Textos, "Conectando como nome · cargo", alcance, botões | conferidos em 1280 px e 390 px (sem rolagem lateral) |
| Autorizar conexão | volta ao agente com o código; acesso emitido; quem_sou_eu, meu_dia e buscar_lead respondem 200 |
| Com o acesso emitido: ler tabela direto e gravar | 403 |
| Agentes conectados → Revogar | consulta seguinte 403; renovação recusada; lista vazia |
| Cancelar | volta ao agente com "acesso negado"; nada fica conectado |
| Pedido inválido ou vencido | aviso "Este pedido de conexão expirou", sem botão de autorizar |
| Trocar de conta | sai só deste aparelho; agente já conectado continua funcionando |

Observações:
- O serviço de autorização só aceita pedidos vindos dos endereços oficiais do CRM. No ambiente de teste a tela roda em endereço local, então o roteiro enviou o pedido real com a origem oficial; no endereço publicado isso não é necessário, mas só pode ser conferido depois de publicar.
- O "Sair" normal do CRM encerra todas as sessões da conta e, com isso, derruba os agentes conectados (verificado: 403). Não foi alterado; decisão de Lucas.
- "Agentes conectados" fica em `/conectar-agente` (sem atalho no menu).
- Não homologado: tela no endereço publicado, conexão a partir do Claude/GPT/Muse, perfil sem ferramentas (RH/backoffice) vendo o aviso, conta já autorizada voltando direto ao agente.

## Publicação e conferência no endereço oficial — 01/01/2027
Lucas autorizou publicar ("Pode seguir e fazer qualquer coisa, me chama"). Publicado em 01/01/2027; a publicação levou junto as mudanças pendentes (segunda compra do mesmo cliente, ranking sem gerentes, correções de vendas, ajustes do Summer).

Conferido em https://uhomesales.com com usuário de teste temporário (corretor, sem leads; papel removido e perfil inativado no fim), sem nenhum ajuste de origem:

| Passo | Resultado |
|---|---|
| Pedido de conexão sem login | abre o login guardando o pedido e volta para a mesma tela |
| Tela no computador e no celular 390 px | textos e botões aprovados, sem rolagem lateral |
| Autorizar conexão | volta ao agente com o código; acesso emitido |
| Servidor do conector publicado | apresenta "Uhome Sales CRM" com as 3 ferramentas; quem_sou_eu e meu_dia respondem; buscar_lead recusa parâmetro fora do contrato (a consulta em si respondeu 200) |
| Sem acesso | 401 com o caminho de autorização anunciado |
| Ler tabela direto e gravar com o acesso do agente | 403 |
| Revogar pela tela | ferramenta seguinte responde "Conexão do agente revogada ou encerrada"; renovação recusada |
| Cancelar, pedido inválido, Trocar de conta | iguais ao preview |

Ainda não conferido: conexão a partir do Muse/Claude/GPT (primeiro teste de Lucas), gerente com equipe real, diretor, perfil sem ferramentas vendo o aviso, busca de lead real pelo servidor publicado.
