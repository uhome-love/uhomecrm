# Resposta SIM do Rodrigo Dahmer — o que aconteceu e o ajuste

## O que foi conferido no banco
- RODRIGO DAHMER (51 99152-0236) já é um lead ativo da Thalia de Oliveira, etapa Atendimento, aceito, produto Open Arvoredo.
- Às 14:42 ele respondeu SIM e o sistema avisou a Thalia ("🔥 RODRIGO DAHMER respondeu SIM ao disparo").
- Pela regra combinada (lead ativo com dono fica com o dono e o corretor é avisado), ele NÃO deveria ir para a Fila CEO. O lead foi tratado corretamente.

## Onde está o erro
A tela "Respostas recebidas (Hoje)" mostra o texto fixo "Reativado da Base Única → Fila do CEO" sempre que o contato da Base tem lead vinculado, sem olhar se o lead foi para a Fila CEO ou ficou com o corretor. A mensagem é enganosa.

## Ajuste proposto (só na tela, sem mudar regra)
Na coluna "Ação efetiva", mostrar o destino real lido do lead:
- Lead com corretor e aceito → "✅ Mantido com <corretor> — corretor avisado"
- Lead na Fila CEO (sem corretor / motivo_pendencia Fila CEO) → "✅ Reativado → Fila do CEO"
- Outros casos → mantém o texto atual.

## Validação
- Conferir na tela, computador e celular 390px, que o Rodrigo aparece como "Mantido com Thalia de Oliveira".
- Nenhum lead real é alterado.

## Detalhes técnicos
- Arquivo: src/components/central-nutricao/RespostasRecebidasHoje.tsx (bloco de `acao`, ~linhas 150–161).
- Buscar `corretor_id`, `aceite_status`, `motivo_pendencia` do lead vinculado (base.pipeline_lead_id / foneMatch.id) e nome do corretor em profiles.
