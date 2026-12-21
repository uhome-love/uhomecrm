# Segunda compra do mesmo cliente (visita, venda e intermediação)

## O que encontrei no CRM (somente leitura)

Cliente: Márcio Quintana (Network Pedro), corretor Pedro Jorge.

- Está na etapa Ganho com a venda Skyglass, unidade 820, R$ 371.000,00, assinada em 20/12/2026, com intermediação vinculada. Essa venda está correta e não será tocada.
- Existe uma segunda visita marcada para 21/12 às 13h, empreendimento Connect JW, ainda sem resultado.
- O erro da foto acontece porque a tela de registro de visita trata quem está em Ganho como "cliente encerrado": ela só fecha a visita. Ao escolher um caminho que abre negócio (documentação ou proposta), a tela pede "conferir os dados do negócio", mas o formulário se recusa a abrir porque já existe venda assinada. Fica sem saída.
- No servidor a recusa é a mesma: a gravação do negócio devolve "Venda já assinada" para qualquer cliente que esteja em Ganho.
- O banco já aceita mais de uma venda por cliente (foi assim com as duas compras do Alexandre Marques) e mais de uma intermediação por cliente, uma por venda. O que falta é o caminho nas telas e a liberação controlada no servidor.

## Como vai funcionar

Regra única: cliente em Ganho pode iniciar uma **nova compra**. A venda anterior fica intacta em Vendas, no VGV e no Financeiro. A nova compra segue o caminho normal (Documentação, Proposta, Contrato, Ganho) com sua própria intermediação e seu próprio comprovante.

### 1. Registro da visita de quem já comprou

```text
Registro da visita
Cliente: Márcio Quintana
[i] Este cliente já comprou: Skyglass · un. 820
1 · Como foi a visita?  [texto]
2 · Situação            [Quer proposta] [Vai pensar] [Outras opções] ...
3 · Próximo passo       [Enviar documentação] [Montar proposta]
    Nova compra
    Empreendimento [Connect João Wallig]  Unidade [ ]  Valor [ ]
    [Confirmar dados do próximo passo]
✅ Abre nova compra em Documentação · venda Skyglass mantida
[Salvar registro]
```

- Quando o resultado abre negócio (documentação ou proposta), o formulário aparece vazio, já com o empreendimento da visita sugerido, e o cliente vai para a etapa escolhida como nova compra.
- Nos demais resultados (vai pensar, não gostou, não compareceu) continua como hoje: só fecha a visita e o cliente permanece em Ganho.
- Reagendar passa a ser permitido para cliente em Ganho (hoje o servidor recusa).

### 2. Botão "Registrar nova compra" na ficha do cliente

Na aba Negócio de um cliente em Ganho, abaixo da venda assinada:

```text
Compras deste cliente
  Skyglass · un. 820 · R$ 371.000,00 · 20/12/2026   Ganho
[+ Registrar nova compra]
```

Serve para a compra que acontece sem visita. Abre o mesmo formulário de negócio e pede a etapa inicial (Documentação, Proposta ou Contrato).

### 3. Durante a nova compra

- O cartão do cliente sai de Ganho e aparece na etapa da nova compra, com um selo "2ª compra".
- A ficha mostra a lista "Compras deste cliente" com a venda anterior e a negociação em andamento.
- No Contrato, gera-se uma **nova intermediação** só para essa compra. A intermediação da venda anterior não aparece como opção e não pode ser reaproveitada.
- Para virar Ganho valem todas as exigências atuais: empreendimento oficial, unidade, valor final, data de assinatura, intermediação e comprovante do ato.
- Ao assinar, o cliente volta para Ganho e passa a ter duas vendas em Vendas, no VGV, no ranking e no Financeiro (parcelas a receber da segunda intermediação geradas automaticamente, como hoje).

### 4. Se a segunda compra não fechar

Cliente que já comprou não pode ser descartado (regra atual, mantida). Entra a ação "Encerrar esta negociação": pede o motivo, marca a negociação como perdida e devolve o cliente para Ganho com a venda anterior.

### 5. Travas que protegem contra duplicidade

- Não aceita nova compra com o mesmo empreendimento e a mesma unidade de uma venda ativa do cliente.
- Só uma nova compra em andamento por vez por cliente.
- Nova compra só nasce por ação explícita (visita ou botão); nenhum processo automático tira cliente de Ganho.
- Corretor da nova compra é o mesmo da ficha; não passa por Roleta nem distribuição.

## Caso do Márcio hoje

Depois de construído, Pedro registra o resultado da visita de 21/12 escolhendo o caminho de negócio, informa Connect João Wallig, unidade e valor, gera a intermediação e confirma a venda com o comprovante. Nenhum dado dele será alterado por mim.

Observação: às 15h a visita sem resultado bloqueia a tela do Pedro. Se o ajuste não estiver no ar até lá, ele pode registrar a visita com "Vai pensar" (fecha a visita sem abrir negócio) e depois usar o botão "Registrar nova compra" na ficha.

## Fases

1. Servidor: liberar nova compra para cliente em Ganho, travas de duplicidade, reagendamento e "Encerrar esta negociação".
2. Registro da visita: aviso "já comprou", formulário de nova compra, resumo correto.
3. Ficha do cliente: lista de compras, botão "Registrar nova compra", selo no cartão, intermediação separada por compra.
4. Validação ponta a ponta com cliente de teste, no computador e no celular (390px): visita, nova compra, intermediação, Ganho, duas vendas em Vendas e no Financeiro, encerramento de negociação. Sempre cancelando ou usando teste, sem tocar em clientes reais.

## Detalhes técnicos

- `registrar_jornada_negocio`: aceitar `novaCompra=true` em `p_dados` quando o lead está em etapa `venda` com negócio ganho ativo; limpar `pipeline_leads.negocio_id`, criar novo `negocios` (origem `nova_compra`), mover etapa; recusar mesma unidade/empreendimento de venda ativa e segunda negociação aberta. Sem a flag, comportamento atual.
- `registrar_resultado_visita`: para lead em `venda` (não arquivado), quando `destino_tipo` é `documentacao`/`proposta` e há `jornada`, chamar a jornada com `novaCompra`; permitir `reagendar`; demais casos mantêm o ramo "encerrado".
- Nova função `encerrar_nova_negociacao(p_lead_id, p_motivo)`: negócio em andamento vira `perdido`, lead volta à etapa `venda` com `negocio_id` da última venda ganha ativa; registra histórico e atividade.
- Conferir e ajustar `trg_proteger_lead_ganho`, `trg_clear_negocio_on_stage_regress`, `sync_negocio_on_lead_change`, `confirmar_venda`, `consolidar_lead_ganho` e `intermediacao_salvar` para o caso de dois negócios do mesmo lead (já usam o negócio corrente do lead; validar com teste em bloco com ROLLBACK).
- Frontend: `useClienteEncerrado` passa a devolver também "já comprou"; `VisitaResultadoDialog`, `DestinoVisita`, `JornadaNegocioForm` (modo nova compra, sem pré-preencher com a venda ganha), `useJornadaNegocio`, `ContratoIntermediacao` (filtrar pela negociação corrente), aba Negócio do `PipelineLeadDetail`, `CardMinimal` (selo).
- Uma migration só, fora do pico se possível (regra de 2 por dia em horário comercial).
- Testes: regra de nova compra (duplicidade, uma por vez, venda anterior intacta) junto aos testes existentes.
- Memória: registrar a regra "cliente em Ganho pode ter nova compra; venda anterior preservada; uma intermediação por venda".

## Ideias opcionais

- Indicador "clientes com mais de uma compra" no painel de Vendas.
