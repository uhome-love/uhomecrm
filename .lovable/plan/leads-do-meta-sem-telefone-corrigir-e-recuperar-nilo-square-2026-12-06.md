# Leads do Meta sem telefone: corrigir e recuperar (Nilo Square)

## O que aconteceu (conferido)
- Christiane Gonzaga chegou às 22h15 pelo formulário "Uhome - Nilo Square - Pronto para morar" e foi ignorada com "Missing phone" (telefone faltando).
- O formulário mandou o telefone, mas num campo que o CRM não procura. Hoje o CRM só lê: phone, phone_number, telefone, Telefone, cel, celular, whatsapp.
- Nos registros que ainda existem, ela é o único caso. Esses registros só cobrem os últimos dias.

## Fase 0: cadastrar a Christiane agora (primeiro passo)
- Reenviar o lead dela pelo caminho normal de entrada do Meta, com os dados completos: nome Christiane Gonzaga, telefone 51 99687-2870, e-mail christiane.gonzaga@gmail.com, campanha "Nilo Square - Pronto para morar | Lead", formulário "Uhome - Nilo Square - Pronto para morar", plataforma Instagram, ID do lead no Meta 1508502347849422, e as respostas do formulário (procura um apartamento; prefere contato durante a semana).
- O caminho normal garante produto Nilo Square, Fila CEO, nenhum corretor e nenhuma Roleta, sem inserir nada à mão.
- Depois conferir no banco: um lead só, produto Nilo Square, na Fila CEO, sem corretor, com as respostas no histórico.

## Fase 1: descobrir o nome do campo
- Quando faltar telefone, gravar nos registros só os NOMES dos campos recebidos (sem os valores).
- Paralelamente, consultar o lead dela no Meta (ID 1508502347849422) só para leitura e ver o nome exato do campo do telefone.

## Fase 2: corrigir a leitura do telefone (`receive-meta-lead`)
- Acrescentar o nome do campo encontrado à lista acima.
- Rede de segurança: se ainda não achar telefone, procurar em qualquer campo cujo nome tenha "phone", "telefone", "celular" ou "whatsapp".
- Lead que continuar sem telefone passa a gravar um aviso em ops_events (nome, formulário, ID do lead no Meta), em vez de sumir sem registro.
- Nada muda em Roleta, Fila CEO, distribuição ou outras regras. O Nilo continua indo para a Fila CEO.
- Teste automático da leitura do telefone com o formato "p:+55...", e depois publicar só essa função.

## Fase 3: recuperar a Christiane e procurar outros casos
- Buscar no Meta (só leitura) todos os leads dos formulários do Nilo e dos formulários de Natal dos últimos 30 dias.
- Comparar com o CRM pelo ID do Meta e pelo telefone, e te mostrar a lista dos que faltam ANTES de inserir qualquer um.
- Com a tua aprovação, reenviar cada lead que falta pelo caminho normal de entrada, para que siga as regras de hoje (Nilo → Fila CEO; os outros produtos seguem a regra deles, e quem já tiver dono fica com ele).

## Validação
- Teste automático e build.
- Conferir no banco que a Christiane entrou com produto Nilo Square, na Fila CEO e sem corretor.
- Nenhum lead de teste ou lead real alterado; só os que faltam são inseridos, depois da tua aprovação.

## Pendência
- O acesso ao Meta pode falhar (um 401 já apareceu antes). Se falhar, a Fase 3 depende de exportares do Gerenciador de Anúncios os leads desses formulários.
