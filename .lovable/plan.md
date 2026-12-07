# Pós-visita — registro por feedback escrito

## Por que trava hoje (conferido no código)
A tela de pendência abre por cima de tudo e a lista de "Objeção principal" abre **atrás** dela. O corretor toca, nada aparece, e o Salvar nunca libera. Além disso, os botões (Gostou, Vai pensar…) e Quente/Morno/Frio não refletem a realidade: ninguém usa como feedback e a temperatura fica velha.

## O novo registro da visita (sem IA)
Três passos, sempre nessa ordem:

```text
1. Como foi a visita?   [ texto escrito / ditado ]  (obrigatório)
2. Situação:  [Quer avançar] [Vai pensar] [Quer ver outras opções] [Sem interesse]
3. Próximo passo:  opções que mudam conforme a situação  → destino claro
```

### As 4 situações e seus próximos passos
| Situação | Próximos passos (escolhe 1) | Para onde o lead vai |
|---|---|---|
| **Quer avançar** | Montar proposta · Juntar documentos · Tarefa de retorno | **Proposta**, **Documentação** ou **Pós-Visita** com tarefa |
| **Vai pensar** | Retornar em [Amanhã/2 dias/1 sem/data] · Mandar material/simulação · Nova visita (ex.: com cônjuge) | **Pós-Visita** + tarefa com data (ou Visita marcada) |
| **Quer ver outras opções** | Perfil da busca: tipo, bairro/zona, quartos, faixa de valor + observação | **Atendimento** com etiqueta "Quer ver mais imóveis" + **tarefa de busca** com o perfil |
| **Sem interesse / não gostou** | Follow-up futuro (data) · Voltar para Atendimento com outras opções · Descartar | Pós-Visita com tarefa futura, **Atendimento**, ou **Descarte** (fluxo atual) |

Fora da tabela, só **Reagendar** (Visita marcada, nova data) e **Não compareceu** (Aquecimento + follow-up), que já existem.

### Regras
- Obrigatório: texto + situação + próximo passo (e data, quando o passo pede). Nada de lista escondida — tudo por botão.
- Tudo vai para o **histórico do cliente**: "Visita realizada · Vai pensar · Retornar 10/12 · ‘gostou da planta, decide com a esposa’".
- O **próximo passo vira tarefa** com data quando não for mudança direta de etapa.
- "Quer avançar → Proposta/Documentação" usa o caminho oficial de negócio que já existe (mesmas regras de documentos/proposta).
- Temperatura manual (Quente/Morno/Frio) sai desta tela; a situação + data passa a ser o termômetro. Passou do prazo sem contato → "desatualizado".
- A situação registrada na visita fica guardada como **foto da visita** (não muda), para os relatórios.

## Fases (padrão Lucas)
1. Mockup celular 390px + computador para aprovação.
2. **Fase 1 (urgente)**: destravar o registro atual (tirar a lista escondida que impede salvar).
3. **Fase 2**: nova tela com texto + 4 situações + próximos passos e destinos da tabela.
4. **Fase 3**: tarefa de busca com perfil + etiqueta "Quer ver mais imóveis" no Atendimento; etiqueta de situação e filtro no Pós-Visita; aviso de desatualizado.
5. **Fase 5**: Termômetro de visitas e virada Pós-Visita → Negócio nos painéis de gestão.

## Por que isso importa: termômetro de qualidade das visitas
O resultado da visita é o melhor parâmetro da empresa. Com as 4 situações gravadas de forma padronizada, dá para ler 200 visitas de uma vez:

```text
Termômetro de visitas · Dezembro         (filtro: equipe, corretor, produto)
Visitas realizadas: 200
 Quer avançar       52  ██████████▍     → 31 em Documentação/Proposta (60%)
 Vai pensar         84  ████████████████▊ → 15 avançaram (18%)
 Quer ver outras    38  ███████▌        → 11 nova visita
 Sem interesse      26  █████▏          → 4 voltaram depois
Pós-Visita → Negócio: 42 (21%)  ·  parados há +7 dias: 31
```

- **Qualidade da visita**: % de visitas que saem como "Quer avançar" ou "Vai pensar", por corretor, equipe e produto.
- **Virada em negócio**: de cada situação, quantos avançaram para Documentação → Proposta → Contrato → Ganho, e em quantos dias.
- **Pós-Visita parado**: clientes sem novo contato além do prazo, para o gerente cobrar.
- Situação registrada na visita fica **guardada como foto da visita** (não muda depois), e a situação atual do cliente evolui à parte — assim o relatório não se perde quando o corretor atualiza.

Esse painel entra como **Fase 5**, dentro dos painéis de gestão já existentes (CEO, diretora, gerente), com a mesma regra de visitas da empresa.

## Validação obrigatória antes de entregar (cada fase)
Só declaro pronto depois de testar com um **cliente de teste** (marcado como teste: fora da Roleta e dos relatórios), no computador e no celular 390px:
1. Cliente de teste com visita no passado → abre a tela de pendência e salva sem travar.
2. Quer avançar → Proposta; → Documentação; → tarefa de retorno.
3. Vai pensar → Pós-Visita + tarefa na data; nova visita → Visita marcada.
4. Quer ver outras opções → Atendimento com etiqueta + tarefa de busca com o perfil.
5. Sem interesse → follow-up futuro; → Atendimento; → Descarte.
6. Reagendar e Não compareceu como hoje.
7. Sem texto/situação/próximo passo → aviso claro do que falta.
8. Histórico mostra tudo; gerente filtra por situação; Termômetro conta certo.
9. Contagem de visitas da Roleta inalterada; cliente de teste apagado no fim; relatório item a item (ok/falhou).

## Decisões para o Lucas
- Os nomes das 4 situações e os próximos passos da tabela estão certos?
- "Quer ver outras opções" volta para Atendimento mesmo depois da visita (a visita continua contando)?
- Prazo para ficar "desatualizado" (ex.: 5 dias?).

## Detalhes técnicos
- Causa do travamento: `VisitaResultadoDialog.tsx` em modo bloqueio usa `z-[200]`; `SelectContent` em `ui/select.tsx` é `z-50`.
- Registro segue único: `src/lib/registrarResultadoVisita.ts` + `routeLeadAfterVisita`; tarefa via fluxo existente de `pipeline_tarefas`. Diálogo (314 linhas) dividido em `src/components/visitas/resultado/`.
- Situação/etiquetas nas subetapas existentes (`flag_status`, `leadHelpers.ts`); mudança para Proposta/Documentação via `registrar_jornada_negocio`; descarte pelo fluxo atual; tarefa de busca em `pipeline_tarefas` com perfil no texto (e `lead_property_profiles` se aprovado). Se faltar campo, 1 migration dentro do limite diário. Sem IA.
- Fase 5: guardar a situação da visita em `visitas` (resultado padronizado, imutável) e calcular conversão com `pipeline_historico` + `v_negocios_pipeline`, filtrando `is_teste`; leitura em função de servidor com escopo por papel.
- Atualizar `__tests__/VisitaResultadoPosVisita.test.tsx`. Registro pelo arraste no Pipeline (não passa por este fluxo) fica para unificação posterior.
