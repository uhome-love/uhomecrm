# Pós-visita — registro por feedback escrito

## Por que trava hoje (conferido no código)
A tela de pendência abre por cima de tudo e a lista de "Objeção principal" abre **atrás** dela. O corretor toca, nada aparece, e o Salvar nunca libera. Além disso, os botões (Gostou, Vai pensar…) e Quente/Morno/Frio não refletem a realidade: ninguém usa como feedback e a temperatura fica velha.

## A ideia: o corretor escreve, o CRM organiza
```text
┌ Como foi a visita do João? ─────────────────┐
│ [ texto livre ou ditado no microfone ]       │
│ "Gostou da planta, achou a entrada alta,     │
│  vai decidir com a esposa no fim de semana"  │
├ HOMI entendeu (corretor confirma/edita) ─────┤
│ Interesse: alto · Trava: entrada · Decide    │
│ com: esposa · Próximo passo: ligar sábado    │
├ Próximo passo ──────────────────────────────┤
│ [Ligar] [WhatsApp] [Proposta] [Nova visita]  │
│ Quando: [Amanhã] [2 dias] [1 semana] [data]  │
└──────────── Salvar → Pós-Visita ────────────┘
```

1. **Feedback escrito é o único obrigatório** (mínimo de algumas palavras; pode ditar). Só ficam 2 atalhos fora do texto: "Não compareceu" e "Reagendar", porque mudam a agenda.
2. **HOMI lê o texto e sugere a situação** (interesse, principal trava, quem decide, próximo passo). O corretor só confirma ou corrige tocando. Sem lista escondida, sem campo obrigatório que trava.
3. **Próximo passo vira tarefa com data** — é isso que o gerente cobra.
4. **Temperatura deixa de ser escolhida na mão**: passa a ser "situação atual" com data ("Interesse alto · há 2 dias"). Se passar o prazo sem novo contato, mostra "desatualizado — pedir novo feedback" em vez de continuar "Quente".
5. **Acompanhamento contínuo no Pós-Visita**: na ficha do lead, um cartão "Situação do cliente" com o último feedback; cada contato novo (tarefa concluída) pode atualizar a situação com uma frase. Gerente vê a linha do tempo dos feedbacks.

Para onde o lead vai: visita realizada → **Pós-Visita**; Reagendar → Visita marcada; Não compareceu → Aquecimento + follow-up. Roleta, contagem de visitas e distribuição não mudam.

## Fases (padrão Lucas)
1. Mockup celular 390px + computador para aprovação.
2. **Fase 1 (urgente)**: destravar o registro atual — tirar a lista escondida e a exigência que impede salvar. Validar com lead de teste.
3. **Fase 2**: nova tela por feedback escrito + próximo passo como tarefa (sem IA ainda; o corretor marca a trava/quem decide por toque, opcional).
4. **Fase 3**: HOMI sugere a situação a partir do texto (custo de IA só ao salvar).
5. **Fase 4**: "situação atual" com validade substituindo a temperatura fixa + cartão no Pós-Visita.

## Decisões para o Lucas
- Prazo para a situação ficar "desatualizada" (ex.: 5 dias?).
- A temperatura atual some de vez ou fica só como leitura calculada?

## Detalhes técnicos
- Causa do travamento: `VisitaResultadoDialog.tsx` em modo bloqueio usa `z-[200]`; `SelectContent` em `ui/select.tsx` é `z-50`.
- Registro segue único: `src/lib/registrarResultadoVisita.ts` + `routeLeadAfterVisita`; tarefa via fluxo existente de `pipeline_tarefas`. Diálogo (314 linhas) dividido em `src/components/visitas/resultado/`.
- Fase 3: edge function nova chamando o AI Gateway, retorno estruturado, log em `homi_ia_uso`.
- Fase 4: campos de situação + data no lead exigem migration (planejada à parte, dentro do limite diário).
- Atualizar `__tests__/VisitaResultadoPosVisita.test.tsx`. Registro pelo arraste no Pipeline (não passa por este fluxo) fica para unificação posterior.
