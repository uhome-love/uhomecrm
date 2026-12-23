# Origem do interesse obrigatória antes da distribuição

## Objetivo e decisões

Preservar toda entrada legítima, identificar sua origem e seu interesse e impedir que um novo lead sem interesse identificado seja entregue pela Roleta.

Lucas decidiu: quando não for possível descobrir o interesse, o lead fica na Fila CEO; o CEO define o produto e distribui manualmente.

Como a pergunta de alcance foi pulada, este plano adota a proteção para novas entradas de todos os canais, não apenas WhatsApp. Não fará limpeza em massa de clientes antigos nem removerá responsáveis de leads em atendimento.

Origem e interesse são informações diferentes: “WhatsApp / Reengajamento” identifica o canal; “Open Arvoredo” identifica o produto. Registrar ambos com a evidência disponível, sem inventar uma campanha ou um anúncio.

## O que foi conferido

- Fernanda, lead `38bec937-18a7-4b3b-9759-69f465bb80a9`, está aceita por um corretor, com origem “Reengajamento (Nutrição)” e sem campanha, empreendimento ou canônico.
- O caminho de remetente desconhecido no WhatsApp cria o lead com interesse possivelmente nulo e chama a distribuição depois da tentativa de completar os dados.
- A descoberta atual consulta a referência da mensagem e disparos pelo telefone; o caminho também consulta a Base Única.
- O motor de distribuição tem caminhos de segmento geral para entradas sem campanha reconhecida; não basta preencher um aviso na tela.
- A Fila CEO usa `aceite_status='pendente_distribuicao'`. Sua apresentação possui fallback “Avulso” e permite incluir não identificados.
- A investigação anterior encontrou o botão “Sim! Gostaria de ir amanha” apenas no convite `openarvoredo_convite`, mas não encontrou o envio para Fernanda. Isso é evidência indireta de Open Arvoredo, não prova do anúncio ou da entrega original.

## Fase 0 — desenho e aprovação antes de alterar o CRM

Preparar um mockup isolado, no computador e no celular, e apresentar ao Lucas. A aprovação deste plano não substitui a aprovação visual; nenhuma mudança no aplicativo será feita antes dela.

Proposta de apresentação:

```text
Fila CEO
┌────────────────────────────────────────────┐
│ Cliente de exemplo                         │
│ Origem: WhatsApp                            │
│ ⚠ Interesse não identificado               │
│ Resposta preservada no histórico            │
│                                            │
│ Produto: [ Selecionar empreendimento ▾ ]    │
│ [Confirmar interesse]                       │
│ [Distribuir] indisponível até confirmar      │
└────────────────────────────────────────────┘
```

O selo de pendência será distinto de um interesse declarado de região/tipo de imóvel. Não transformar “Avulso” ou o nome do canal em interesse fictício.

## Fase 1 — identificação confiável no WhatsApp

1. Resolver o interesse antes de solicitar distribuição: referência exata da mensagem, envio correspondente, resposta estruturada exclusiva de um template e cadastro anterior compatível.
2. Usar o texto de botão como evidência apenas quando o mapeamento for exclusivo e verificável. Botões genéricos como “Sim, quero informações” não identificam produto.
3. Com disparos de produtos diferentes e sem referência suficiente, deixar pendente; nunca escolher o último produto arbitrariamente.
4. Preservar a resposta original e registrar método/evidência da identificação no histórico. Não afirmar que houve um envio registrado quando não há.
5. Gravar o interesse e a campanha coerentes com o produto identificado, resolvendo o canônico quando aplicável. Interesse declarado de região ou tipo de imóvel permanece legítimo, mesmo sem canônico.
6. Preservar opt-out, negativas e regras atuais para mensagens neutras; não criar leads novos por “Olá” ou por uma recusa.

## Fase 2 — proteção central para todas as entradas

1. Mapear criação, reativação e atribuição em WhatsApp, Meta, site, portais, importações e cadastro manual antes de modificar cada caminho.
2. Aplicar uma regra única no servidor: nova entrada destinada à distribuição sem interesse válido fica na Fila CEO, com motivo explícito de interesse pendente.
3. Impedir tanto distribuição automática quanto despacho forçado pela Roleta enquanto faltar interesse. O CEO poderá preencher primeiro e despachar pela ação manual existente.
4. Preservar o lead e a mensagem; não rejeitar a captura nem apagar dados. Gravar a pendência sem multiplicar avisos ou histórico em tentativas repetidas.
5. Manter clientes já atribuídos com seus responsáveis; uma resposta sem contexto não apaga interesse anterior nem retira o cliente do corretor. Clientes encerrados seguem suas regras de reentrada existentes.
6. Não mudar credenciamento, alocação, turnos, gates ou rateios da Roleta. Não criar rotina de redistribuição automática.

## Fase 3 — Fila CEO e caso Fernanda

- Mostrar “Interesse não identificado” e o canal conhecido, sem mascarar o problema como “Avulso”.
- Permitir ao CEO confirmar o interesse na apresentação aprovada, pela autorização existente; só depois liberar distribuição.
- Revalidar o caso Fernanda. Se a exclusividade do botão continuar comprovada, corrigir apenas seu interesse para Open Arvoredo, campanha coerente e canônico correspondente, com anotação de identificação pelo botão.
- Preservar o corretor, a etapa, o aceite e as atividades da Fernanda. Não redistribuir nem transferir para Fila CEO o lead que já está aceito.
- Se a evidência for ambígua, não gravar Open Arvoredo como certeza; mostrar a hipótese e manter a correção pendente de confirmação.
- Não fazer backfill em massa de outros leads antigos.

## Fase 4 — validação ponta a ponta

Adicionar testes pequenos para:

- Botão exclusivo identifica o produto; botão genérico não identifica.
- Referência exata prevalece sobre disparos de outro produto; ambiguidade fica pendente.
- Nova entrada sem interesse fica na Fila CEO e não recebe corretor pela Roleta, inclusive com pedido forçado.
- Interesse legítimo de região/tipo de imóvel não é confundido com ausência de interesse.
- CEO confirma produto e consegue distribuir pelas regras existentes.
- Negativa/opt-out não vira lead novo; entrada repetida não duplica lead nem aviso.
- Resposta de cliente ativo preserva responsável e interesse anterior.
- Capturas válidas com interesse identificado continuam funcionando nos canais mapeados.

Conferir o diff, os testes, os registros do servidor e o preview no computador e em 390px. Usar leads de teste para salvar e distribuir; nas fichas reais, apenas leitura e Cancelar. Confirmar no banco que a correção específica de Fernanda preservou responsável, etapa e histórico. Somente declarar concluído após as verificações; publicação separada.

## Detalhes técnicos

- Reutilizar `pipeline_leads`, `pipeline_atividades`, `distribuicao_historico` e a autorização existente. Não criar tabela nova sem necessidade comprovada.
- Revisar `whatsapp-webhook`, os resolvers compartilhados, `distribuir_lead_atomico`, `distribute-lead` e `FilaCeoDispatchModal`, incluindo seus caminhos alternativos de atribuição.
- A identificação deve devolver evidência e estado resolvido/pendente; uma falha de consulta não pode ser tratada como prova de um produto.
- A proteção deve ser autoritativa no servidor, não apenas um botão desabilitado. Se houver atribuição direta fora do motor, adequar o caminho equivalente sem interferir em transferências legítimas de carteiras existentes.
- Separar alterações de esquema/funções de correções de dados. Respeitar limite de migrations e realizar uma fase por vez.

## Fora do escopo

Limpeza histórica em massa, mudança de dono da Fernanda, envios de mensagens, IA para adivinhar interesse, alteração da distribuição de produtos identificados ou das regras comerciais atuais.
