# View 360 (MGF): cadastro do empreendimento e modelo de reengajamento `view360_novidade`

## O que já foi conferido
- O View 360 não existe no CRM: a MGF só tem Isla e Flow, os dois inativos. Nenhum apelido ou chave da Roleta cita "View".
- O modelo `view360_novidade` (Marketing, Português BR) tem imagem no topo, o nome do cliente como variável e os botões "Sim, quero informaçoes" e "Nao, obrigado". Ele ainda está em "Enviar para análise" no Meta.
- O CRM reconhece o produto de um modelo pelo nome em três lugares: a tela de disparo, a leitura das respostas no WhatsApp e as três rotinas que mandam o lead para a Fila CEO (pipeline, Base Única, Oferta Ativa). Hoje nenhum deles conhece "view360".
- Atenção: as rotinas da Fila CEO testam se o nome contém "flow" para o produto Flow. Como "view360_novidade" não contém "flow", não há conflito, mas a regra do View 360 entra antes das outras por segurança.

## O que vai ser feito
1. **Cadastrar o empreendimento** "View 360", construtora MGF, ativo, no segmento que você escolher (pergunta aberta). Também a chave "View 360" na Roleta, ativa, com o mesmo segmento. Nenhum corretor é alocado e nada muda na Roleta.
2. **Imagem do disparo**: subir a arte anexada para as imagens de reengajamento e ligar ao modelo `view360_novidade` na tela de disparo.
3. **Produto do modelo**: ensinar o CRM que modelo com "view360"/"view 360" significa View 360, na tela, na leitura das respostas do WhatsApp e nas três rotinas da Fila CEO, com o mesmo padrão do Open e do Lake Baikal.
4. **Respostas**: confirmar com teste automático que "Sim, quero informaçoes" vale SIM e "Nao, obrigado" vale NÃO (o "Não" é checado antes do "Sim").
5. **Regras de destino** (as atuais, sem mudança):
   - lead ativo com dono continua com o corretor, que recebe o aviso na tela;
   - lead estagnado, descartado ou arquivado vai para a Fila CEO com produto View 360, sem avisar o antigo dono;
   - lead da Base Única sem dono ativo vai para a Fila CEO com produto View 360;
   - o histórico do disparo e a anotação no lead ficam atualizados;
   - Pipeline ativo só dispara até Aquecimento.

## Validação antes de entregar
- Testes automáticos dos rótulos dos botões e do reconhecimento do produto.
- Simulação dos três cenários (dono ativo, estagnado/descartado e Base Única) dentro de uma transação desfeita no fim, sem alterar lead real.
- Conferir no Meta se o modelo foi aprovado, sem disparar.
- Conferir a tela de disparo no computador e no celular (390px).

## Detalhes técnicos
- Dados: insert em `empreendimentos_canonicos` e `roleta_campanhas`.
- Migration única (0131): acrescenta o ramo `v_is_view360` em `reativar_lead_para_fila_ceo`, `reativar_base_lead_para_fila_ceo` e `reativar_oferta_ativa_para_fila_ceo`, gravando `empreendimento`, `campanha` e `empreendimento_canonico_id` do View 360. Hoje já houve 1 migration; esta seria a 2ª e última do dia, dentro do horário.
- Código: `src/lib/reengajamentoEmpreendimento.ts`, `supabase/functions/whatsapp-webhook/index.ts` (`empreendimentoFromTemplate` + `TEMPLATE_HEADER_IMAGES`), `src/components/central-nutricao/DisparoCustomizadoCard.tsx` (URL da arte em `campaign-images/reengajamento/view360-novidade.png`); testes em `src/test/`.
- Publicar `whatsapp-webhook`; a arte na tela depende de publicar o app.

## Fora deste plano
- Leads do Meta (formulários/campanhas View 360) e regra de Roleta/Fila CEO obrigatória para o produto: só se você pedir.
