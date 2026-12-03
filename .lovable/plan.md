# Disparo "opendezembro_visita" (Open Arvoredo) no Reengajamento

## O que encontrei
- O modelo no Meta se chama `opendezembro_visita`, com imagem no cabeçalho, nome do cliente em {{1}} e dois botões: "Sim, quero conhecer os decorados!" e "Nao tenho interesse".
- Nas capturas, o modelo ainda está em "Editar modelo / Enviar para análise". Ele só pode ser disparado depois que o Meta aprovar.
- O CRM descobre o produto pelo nome do modelo. Hoje ele só reconhece "openarvoredo" ou "open_arvoredo". O nome `opendezembro_visita` não traz o produto, então a resposta SIM chegaria **sem o produto Open Arvoredo** e a Fila CEO falharia. Este é o principal ajuste.
- O Motor de Reengajamento hoje dispara `casasdescoradas_casatua`. A imagem do cabeçalho vem de uma configuração própria.

## O que será feito (em fases)
1. **Imagem**: enviar a imagem anexada para o armazenamento de arquivos e usar o link dela como imagem do cabeçalho deste modelo.
2. **Produto do modelo**: ensinar o CRM que `opendezembro_visita` = Open Arvoredo. A mudança vale nos dois lugares que leem o nome do modelo: a resposta do WhatsApp e a tela/histórico. Também incluir um teste automático para essa regra.
3. **Cadastro no Reengajamento**: deixar o modelo selecionável no disparador, com idioma pt_BR, a variável nome e a imagem. O modelo atual (Casa Tua) continua como está.
4. **Base de leads**: conferir a prévia do público do disparador para o Open (a higiene da Base Única, a supressão/opt-out e a retirada de quem já está ativo sem resposta) e atualizar a base se ela estiver desatualizada.
5. **Rotas da resposta SIM** (regras já existentes, só conferidas):
   - Lead ativo com corretor: fica com ele, aviso em pop-up na tela do dono para contato imediato e histórico do disparo.
   - Lead estagnado, descartado ou inativado: vai para a Fila CEO como Novo Lead com produto Open Arvoredo e histórico completo, **sem avisar o corretor antigo**.
   - Lead da base sem dono ativo: entra na Fila CEO com produto Open Arvoredo.
   - "Nao tenho interesse": segue a regra atual, inativando e registrando no histórico.
   - Conferir que o pop-up de aviso ao dono aparece na tela (e não só no sino).
6. **Validação ponta a ponta**: simular a resposta do botão nos três casos com leads de teste da central, que depois são apagados, conferindo produto, etapa, Fila CEO, histórico e pop-up, também no celular. Nenhum disparo real é feito sem a sua ordem.

## Detalhes técnicos
- `supabase/functions/whatsapp-webhook/index.ts` → `empreendimentoFromTemplate`: acrescentar `opendezembro` → "Open Arvoredo". Espelhar em `src/lib/reengajamentoEmpreendimento.ts` e incluir um teste em `src/test`. Depois, publicar o whatsapp-webhook.
- Imagem: `lovable-assets` ou o bucket público, com o URL gravado em `reengajamento_config.meta_header_image_url_2` / `meta_template_name_2`, ou na configuração da campanha da Central (a que o fluxo atual usa para multi-modelo), sem migration.
- Conferir `reactivateDiscardedToRoleta` e `lead_estagnado_vai_fila_ceo` (o `empreendimento_canonico_id` e a `campanha` precisam ser atualizados juntos) e a notificação ao dono com o tipo que abre o pop-up.
- Sem mudança de tabelas e sem mudar as regras da Roleta.

## Depende de você
- Enviar o modelo para análise no Meta e aguardar a aprovação.
