# Registro de resultado da visita — reorganização

## Causa do travamento (conferida no código)
Quando a visita fica pendente, a tela de registro abre "travada" por cima de tudo (camada 200). A lista de objeções abre numa camada mais baixa (50), então fica **escondida atrás** da própria tela: o corretor toca em "Selecione a objeção…", nada aparece, e o botão Salvar nunca libera porque a objeção é obrigatória. Por isso ninguém consegue concluir.

## Correção imediata (Fase 1, pequena)
- Trocar a lista suspensa de objeções por **botões tocáveis** na própria tela (igual temperatura). Sem lista escondida, funciona em qualquer camada, no celular e no computador.
- Mensagem de pendência mostra exatamente o que falta ("Falta: objeção"), em vez de um texto genérico.

## Nova organização em passos (Fase 2)
Uma tela em 3 passos curtos, com barra de progresso:

```text
[1 Como foi]  →  [2 Situação]  →  [3 Próximo passo]  →  Salvar
```

1. **Como foi a visita** — Gostou/quer proposta · Vai pensar · Ver outras opções · Não gostou · Reagendar · Não compareceu. Reagendar e Não compareceu pulam direto para data/observação.
2. **Situação real do cliente** (só para visita realizada)
   - Temperatura: Quente / Morno / Frio.
   - Objeção principal (botões): Preço, Entrada/financiamento, Localização, Planta/tamanho, Prazo de entrega, Decisão com outra pessoa, Comparando outros imóveis, Outra (abre campo de texto). Opcional para "Gostou/quer proposta".
   - Quem decide: só o cliente / com cônjuge/família / outro.
3. **Próximo passo**
   - Atalhos prontos: Enviar proposta · Ligar · Mandar material no WhatsApp · Nova visita · Simulação de financiamento · Outro.
   - Quando: atalhos "Amanhã", "Em 2 dias", "Em 1 semana" + data livre.
   - Observação (mínimo 10 letras, como hoje).
   - Ao salvar, o próximo passo vira **tarefa** com data, para o corretor e o gerente enxergarem.

Resumo final antes de salvar: "Vai para Pós-Visita · Morno · Objeção: Preço · Ligar em 09/12".

## Para onde o lead vai (mantém regras atuais)
- Realizada (exceto Gostou/quer proposta) → **Pós-Visita**, com o resumo no histórico.
- Gostou/quer proposta → segue a regra atual.
- Não gostou → Pós-Visita com descarte sugerido (como hoje).
- Reagendar → Visita marcada; Não compareceu → Aquecimento + follow-up.
Nada muda na Roleta, contagem de visitas ou distribuição.

## Para o gerente (Fase 3, opcional)
Na ficha do lead em Pós-Visita, um cartão "Situação da visita" com temperatura, objeção, quem decide e próximo passo/data.

## Ordem de trabalho (padrão Lucas)
1. Mockup visual (celular 390px e computador) para aprovação.
2. Aprovação deste plano.
3. Fase 1 → validar ao vivo com lead de teste (cancelando) → Fase 2 → Fase 3.

## Detalhes técnicos
- Arquivo: `src/components/visitas/VisitaResultadoDialog.tsx` (314 linhas; será dividido em passos em `src/components/visitas/resultado/`). Causa: `DialogContent` com `z-[200]` no modo bloqueio vs `SelectContent` `z-50` (`src/components/ui/select.tsx`).
- Registro continua único via `src/lib/registrarResultadoVisita.ts` + `routeLeadAfterVisita`; novos campos (`decisor`) entram em `FeedbackExtra` e no texto do histórico — sem migration na Fase 1/2. Tarefa do próximo passo usa o fluxo existente de `pipeline_tarefas`.
- Atualizar teste `__tests__/VisitaResultadoPosVisita.test.tsx` (objeção obrigatória, roteamento para Pós-Visita).
- Fora do escopo: o registro pelo arrastar no Pipeline (PipelineBoard) que hoje não passa por este fluxo — pode ser unificado depois, se aprovado.
