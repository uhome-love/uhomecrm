# Destravar registro de visita de cliente já descartado

## O que está acontecendo

- Cliente Miriam Dos Anjos (corretora Rafaela) foi descartado, mas a visita de 09/12 15:00 continuou "marcada".
- A tela de bloqueio exige registrar essa visita; ao 
- salvar, o servidor recusa com "Cliente encerrado", então a corretora fica presa.
- Hoje há 5 visitas nessa situação, de 5 corretores diferentes.

## Correção

1. Ao registrar resultado de visita de cliente descartado/arquivado/vendido, o servidor passa a aceitar o registro: grava o feedback e o resultado na visita e no histórico, **sem mudar a etapa do cliente, sem reabrir e sem criar tarefa**.
2. Na tela de registro, para esse caso, o aviso troca para "Cliente já encerrado — o registro só fecha a visita" e o botão salva normalmente (sem o texto "Vai para Aquecimento").
3. As 5 visitas presas são liberadas pelo próprio corretor ao salvar o feedback (nada é apagado ou alterado por nós).

## Validação

- Lead de teste descartado com visita vencida: tela trava, salvar fecha a visita, etapa continua Descarte, tela libera. Desktop e celular 390px. Teste apagado ao final.

## Detalhes técnicos

- Nova migration alterando `registrar_resultado_visita`: no ramo de lead encerrado, atualizar só `visitas` (status/resultado/pos_visita_registro) + `pipeline_historico`, e retornar `{ok, encerrado:true}`.
- `VisitaResultadoDialog`: usar a etapa do lead para mostrar o aviso de encerrado.
- Teste automático do caso encerrado.