# Pós-visita — registro por feedback escrito

## Por que trava hoje (conferido no código)
A tela de pendência abre por cima de tudo e a lista de "Objeção principal" abre **atrás** dela. O corretor toca, nada aparece, e o Salvar nunca libera. Além disso, os botões (Gostou, Vai pensar…) e Quente/Morno/Frio não refletem a realidade: ninguém usa como feedback e a temperatura fica velha.

## A ideia: feedback escrito + situação do pós-visita (sem IA)
```text
┌ Como foi a visita do João? ─────────────────┐
│ Situação agora (escolha 1):                  │
│ [Quer proposta] [Decidindo] [Travado em algo]│
│ [Quer ver outros] [Esfriou]                  │
│ Se "Travado em": [Entrada] [Preço] [Financ.] │
│   [Localização] [Planta] [Outra pessoa]      │
│ Feedback: [ texto livre / ditado ]           │
│ Próximo passo: [Ligar][WhatsApp][Proposta]   │
│   [Nova visita]  Quando: [Amanhã][2d][1 sem] │
└──────────── Salvar → Pós-Visita ────────────┘
```

**As 5 situações do Pós-Visita** (substituem os botões atuais e a temperatura manual):
1. **Quer proposta** — pronto para Documentação/Proposta.
2. **Decidindo** — gostou, vai pensar ou conversar em casa.
3. **Travado em…** — tem uma trava clara (entrada, preço, financiamento, localização, planta, depende de outra pessoa). É a antiga "objeção", agora só aparece aqui e por toque.
4. **Quer ver outras opções** — mesmo cliente, outro imóvel.
5. **Esfriou** — sumiu ou perdeu interesse; descarte sugerido.

Fora disso, só "Reagendar" e "Não compareceu" (mudam a agenda).

**Regras:**
- Obrigatório: situação + feedback escrito + próximo passo com data. Nada escondido, nada que trave.
- O próximo passo vira **tarefa**; ao concluir a tarefa, o corretor pode trocar a situação com um toque — assim ela não fica velha.
- A situação mostra a idade: "Decidindo · há 2 dias". Passou do prazo sem contato → "desatualizado".
- No Pipeline, o cartão em Pós-Visita mostra a situação como etiqueta; o gerente filtra por situação (ex.: todos "Travado em entrada").
- Custo zero de IA.

Para onde o lead vai: realizada → Pós-Visita (Quer proposta pode sugerir avançar); Reagendar → Visita marcada; Não compareceu → Aquecimento + follow-up. Roleta, contagem de visitas e distribuição não mudam.

## Fases (padrão Lucas)
1. Mockup celular 390px + computador para aprovação.
2. **Fase 1 (urgente)**: destravar o registro atual (tirar a lista escondida que impede salvar). Validar com lead de teste.
3. **Fase 2**: nova tela com as 5 situações + feedback + próximo passo como tarefa.
4. **Fase 3**: situação como etiqueta e filtro no Pós-Visita; troca da situação ao concluir tarefa; aviso de desatualizado.
5. **Fase 5**: Termômetro de visitas e virada Pós-Visita → Negócio nos painéis de gestão.

## Por que isso importa: termômetro de qualidade das visitas
O resultado da visita é o melhor parâmetro da empresa. Com as 5 situações gravadas de forma padronizada, dá para ler 200 visitas de uma vez:

```text
Termômetro de visitas · Dezembro         (filtro: equipe, corretor, produto)
Visitas realizadas: 200
 Quer proposta      38  ███████▌        → 21 viraram Documentação (55%)
 Decidindo          64  ████████████▊   → 12 avançaram (19%)
 Travado em…        52  ██████████▍     → Entrada 24 · Preço 15 · Financ. 8 · outros 5
 Quer ver outros    26  █████▏          → 9 nova visita
 Esfriou            20  ████
Pós-Visita → Negócio: 42 (21%)  ·  parados há +7 dias: 31
```

- **Qualidade da visita**: % de visitas que saem como "Quer proposta" ou "Decidindo", por corretor, equipe e produto.
- **Principais travas**: quais objeções mais aparecem por produto (ex.: Open trava em entrada) — informação para marketing e diretoria.
- **Virada em negócio**: de cada situação, quantos avançaram para Documentação → Proposta → Contrato → Ganho, e em quantos dias.
- **Pós-Visita parado**: clientes sem novo contato além do prazo, para o gerente cobrar.
- Situação registrada na visita fica **guardada como foto da visita** (não muda depois), e a situação atual do cliente evolui à parte — assim o relatório não se perde quando o corretor atualiza.

Esse painel entra como **Fase 5**, dentro dos painéis de gestão já existentes (CEO, diretora, gerente), com a mesma regra de visitas da empresa.

## Validação obrigatória antes de entregar (cada fase)
Só declaro pronto depois de testar tudo com um **cliente de teste** (marcado como teste: não entra na Roleta nem em relatórios), no computador e no celular 390px:
1. Criar cliente de teste com visita marcada no passado (gera a tela travada de pendência).
2. Registrar cada uma das 5 situações e conferir: salva sem travar, lead vai para Pós-Visita, etiqueta certa, feedback no histórico, tarefa criada com a data.
3. "Travado em…": escolher cada trava e conferir no histórico.
4. Reagendar → volta para Visita marcada com nova data; Não compareceu → Aquecimento + follow-up.
5. Tentar salvar sem feedback/sem próximo passo → aviso claro do que falta.
6. Concluir a tarefa e trocar a situação → etiqueta e data atualizam.
7. Gerente: filtrar Pós-Visita por situação e ver o cliente.
8. Conferir que a contagem de visitas da Roleta continua igual.
9. Apagar o cliente de teste no fim e te entregar o relatório de cada item (ok/falhou).

## Decisões para o Lucas
- Os nomes das 5 situações estão bons?
- Prazo para ficar "desatualizado" (ex.: 5 dias?).

## Detalhes técnicos
- Causa do travamento: `VisitaResultadoDialog.tsx` em modo bloqueio usa `z-[200]`; `SelectContent` em `ui/select.tsx` é `z-50`.
- Registro segue único: `src/lib/registrarResultadoVisita.ts` + `routeLeadAfterVisita`; tarefa via fluxo existente de `pipeline_tarefas`. Diálogo (314 linhas) dividido em `src/components/visitas/resultado/`.
- Situação gravada nas subetapas existentes de Pós-Visita (`flag_status`, centralizadas em `leadHelpers.ts`) + data; se faltar campo de data, 1 migration dentro do limite diário. Sem IA.
- Fase 5: guardar a situação da visita em `visitas` (resultado padronizado, imutável) e calcular conversão com `pipeline_historico` + `v_negocios_pipeline`, filtrando `is_teste`; leitura em função de servidor com escopo por papel.
- Atualizar `__tests__/VisitaResultadoPosVisita.test.tsx`. Registro pelo arraste no Pipeline (não passa por este fluxo) fica para unificação posterior.
