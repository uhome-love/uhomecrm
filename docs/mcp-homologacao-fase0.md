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
- Tela de consentimento e retorno do login (aguardam aprovação do desenho).
- Gerente com equipe real e diretor (não se altera equipe real para teste).
- Conexão a partir do Muse, Claude e GPT.
- Leitura em tempo real (canal de atualizações ao vivo) com token de agente.

## Como a trava funciona
- `conector_pre_request` roda antes de cada pedido de dados: token com `client_id` só passa em `/rpc/mcp_quem_sou_eu`, `/rpc/mcp_meu_dia`, `/rpc/mcp_buscar_lead`, com conexão ativa e transação somente leitura.
- `_shared/oauthGuard.ts`: `requireAuth`, `requireRealUser` e as funções com autenticação própria recusam token de conector.
- Arquivos: política restritiva em `storage.objects`.
