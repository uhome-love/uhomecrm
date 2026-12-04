# Corrigir "Não quero, obrigado" classificado como SIM (Lake Baikal)

## O que foi confirmado
- Léo Fazzolari (11:50) e Sandra Maria Lima (11:20) clicaram no botão "Nao quero, obrigado" do modelo `lakebaikal_20offnatal` e ficaram gravados como SIM. Está errado.
- Causa: a regra do botão olha primeiro se o texto contém "sim" ou "quero". "Nao **quero**, obrigado" tem "quero", então virou SIM antes de checar o "Não". O Open ("Nao tenho interesse") não tinha esse problema.
- Efeito: os dois foram tratados como interessados e a Thalia recebeu aviso para contatar.

## O que será feito
1. Regra do botão: checar "Não" primeiro. Qualquer botão que começa com "Não/Nao" vira NÃO, mesmo que tenha "quero". Vale para todos os modelos.
2. Teste automático com os textos dos botões reais: "Nao quero, obrigado", "Não quero, obrigado", "Nao tenho interesse" → NÃO; "Sim, quero saber mais e conhecer", "Sim, quero conhecer os decorados!" → SIM.
3. Corrigir os dois registros de hoje só para NÃO na resposta do disparo. Os dois continuam com a Thalia, na mesma etapa, sem inativar e sem mexer em mais nada.
4. Procurar outros casos parecidos desde o lançamento do Lake Baikal e corrigir do mesmo jeito (só a marcação da resposta).
5. Publicar a função do WhatsApp e conferir na tela "Respostas recebidas", no computador e no celular.

## Detalhes técnicos
- `supabase/functions/whatsapp-webhook/index.ts`, bloco `metaDispatch`: testar `/^\s*n[aã]o\b/i` no title/id antes do teste de "sim|quero"; usar SIM só com `/^\s*sim\b/` ou id com sim/yes.
- Extrair para `_shared` uma função pura de classificação + teste.
- Ajuste de dados via SQL em `reengajamento_meta_disparos.button_response` dos ids 72238237… e f5b318b5….
