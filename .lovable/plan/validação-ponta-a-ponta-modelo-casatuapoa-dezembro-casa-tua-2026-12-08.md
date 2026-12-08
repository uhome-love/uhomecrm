# Validação ponta a ponta — modelo `Casatuapoa_dezembro` (Casa Tua Porto Alegre)

## O que já conferi
- O nome contém "casatua" e não contém "canoas", então o CRM já reconhece o modelo como **Casa Tua Porto Alegre** na resposta do WhatsApp.
- Ainda **não existe imagem cadastrada** para esse modelo no disparo (Open e Lake Baikal têm). Sem isso, o envio com imagem no cabeçalho falha no Meta.

## Passos
1. **Imagem do modelo**: subir a arte que você anexou para o armazenamento de campanhas e ligar ao nome `casatuapoa_dezembro` (nome em minúsculas, igual aos outros). Única alteração de código.
2. **Situação no Meta**: consultar se o modelo está "Aprovado", o idioma e os botões exatos de SIM e NÃO. Se não estiver aprovado, paro e aviso.
3. **Botões**: conferir com teste automático que os textos exatos dos dois botões são classificados certo (SIM como interesse, NÃO como recusa) — evita o erro que houve com o Lake Baikal.
4. **Público**: prévia do público na Central de Reengajamento confirmando que Pipeline ativo só inclui Novo Lead, Sem Contato, Atendimento e Aquecimento, e que saídas globais ficam fora. Só leitura.
5. **Roteamento da resposta SIM**, em simulação revertida (nada fica gravado), 3 casos:
   - lead ativo com dono → fica com o corretor e ele recebe o aviso na tela;
   - lead estagnado/descartado/arquivado → vai para a Fila CEO com produto Casa Tua Porto Alegre, sem avisar o antigo dono;
   - lead só da Base de Leads → entra na Fila CEO com produto Casa Tua Porto Alegre.
   Em todos: histórico do disparo e "Respostas recebidas" mostrando o destino real.
6. **Resposta NÃO**: simulação revertida confirmando que registra recusa e não reativa.
7. **Tela**: conferir no computador e no celular (390px) a seleção do modelo, a prévia com imagem e a tela de respostas.
8. **Envio real opcional**: só com seu ok, um disparo para o seu próprio número para ver a imagem chegando.

## Não muda
Regras de Roleta, distribuição, Fila CEO, etapas ou qualquer lead real. Nenhuma migration.

## Detalhes técnicos
- Imagem: entrada nova no mapa de imagens em `src/components/central-nutricao/DisparoCustomizadoCard.tsx`, arquivo em `campaign-images/reengajamento/casatuapoa-dezembro.png`.
- Produto: `empreendimentoFromTemplate` em `whatsapp-webhook` já resolve; front `reengajamentoEmpreendimento.ts` resolve "Casa Tua" (mesmo canônico) — confirmar na simulação.
- Classificação: `_shared/classificarRespostaReengajamento.ts` + teste com os textos dos botões.
- Requer publicar o app para a imagem aparecer no site.
