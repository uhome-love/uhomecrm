# Respostas do formulário do Meta: conferência e correção

## Conferência feita (últimos 7 dias, todos os formulários do Meta)
- Open Bosque, Open Arvoredo, Orygem, Casa Tua, Alfa, Monjardin: todas as perguntas chegam (dia da visita, renda, tamanho da casa, imóvel no negócio).
- Nilo Square (2 leads: Everton e Christiane): chega só "Tens um imóvel para colocar no negócio?". A segunda pergunta, respondida "durante a semana", some.
- Causa: o CRM descarta qualquer pergunta cujo nome contenha "telefone", "celular", "whatsapp" ou "e-mail", achando que é dado de contato. A pergunta do Nilo deve ser algo como "melhor dia para contato por WhatsApp/telefone?". É o mesmo erro de hoje no telefone.
- De quebra: "Nome completo" aparece como se fosse uma pergunta (Nilo e Monjardin).

## Correção (`_shared/formRespostas.ts`, usado só para as respostas do formulário)
- Ignorar só os campos de contato com nome exato (full_name, email, phone_number etc.), e não mais qualquer pergunta que contenha essas palavras.
- Acrescentar "nome completo" aos campos ignorados.
- Teste automático: a pergunta com "WhatsApp" aparece, "Nome completo" não aparece, e telefone e e-mail continuam fora.
- Publicar as funções que usam esse arquivo (receive-meta-lead e as demais que o importam), sem mudar mais nada.

## Completar os 2 leads do Nilo
- Buscar no Meta, só leitura, as respostas originais do Everton e da Christiane.
- Atualizar só o campo de respostas do formulário desses 2 leads com a pergunta que faltou, e tirar o "Nome completo". Sem mudar etapa, corretor, Fila CEO ou qualquer outro campo, e sem criar aviso.

## Validação
- Teste automático e build.
- Conferir no banco que os 2 leads do Nilo mostram as 2 perguntas.
- O próximo lead do Nilo deve chegar com as 2 perguntas.
