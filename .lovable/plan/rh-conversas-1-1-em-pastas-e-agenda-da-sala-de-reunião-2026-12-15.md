# RH: Conversas 1:1 em pastas e Agenda da Sala de Reunião

## O que encontrei (conferido no código e no banco)

**Conversas 1:1 (/rh/conversas)**
- A tela só tem "Nova Conversa". Não existe botão de editar nem de apagar. Por isso a Carol não consegue mexer depois de salvar.
- O banco já permite o RH editar. Apagar não é permitido para ninguém.
- É uma lista única, sem separar por pessoa nem por corretor e gerente.
- Hoje há 4 conversas, todas com corretores, todas criadas pela Carol.
- A lista de pessoas mostra também quem já saiu da empresa.

**Sala de Reunião (/rh/sala-reuniao)**
- Os botões de editar e apagar existem, mas nunca aparecem. Causa: o banco devolve o horário como "09:00:00" e a tela compara com "09:00". A reserva aparece só como "Ocupado", uma linha abaixo do horário certo, e sem botões.
- Pelo mesmo motivo, ao abrir a edição os horários viriam vazios.
- Não existe campo para dizer se a reunião aconteceu.
- Só dá para ver os 5 dias da semana atual. Não tem como ir para outra semana.
- O aviso de conflito só funciona quando a reserva é no dia que está aberto na tela.
- Há 7 reservas, todas da Carol. Hoje só quem criou (ou o admin) consegue alterar.

## Como vai ficar

### Conversas 1:1
```text
[ Corretores (26) ] [ Gerentes (5) ]        [buscar nome]   [+ Nova conversa]

Pastas (uma por pessoa)                     Pasta aberta: Fulano
+---------------------------+               Equipe X · 3 conversas · ultima ha 12 dias
| Fulano        3 conversas |               [+ Nova conversa nesta pasta]
| ultima: 28/09 · Feedback  |               ---------------------------------------
+---------------------------+               28/09  Feedback            [editar] [apagar]
| Ciclana       sem conversa|               Resumo...
+---------------------------+               Combinados: ...
                                            Proxima conversa: 15/01
```
- **Duas abas:** Corretores e Gerentes (gerentes e diretora). A pessoa cai na aba pelo cargo dela no CRM.
- **Uma pasta por pessoa:** mostra quantas conversas, a data e o tipo da última, e há quantos dias foi. Quem nunca teve conversa aparece como "sem conversa", para a Carol ver quem está faltando.
- **Dentro da pasta:** histórico do mais novo para o mais antigo, com filtro por tipo.
- **Editar:** data, tipo, resumo, combinados e data da próxima conversa. Fica marcado "editado em".
- **Apagar:** pede confirmação. A conversa some da tela, mas fica guardada no banco para poder recuperar.
- **Quem saiu da empresa:** some das pastas, exceto se tiver histórico. Nesse caso aparece num filtro "Desligados".
- **Acesso:** continua só RH e admin. Corretor e gerente não veem nada.
- **Celular:** lista de pastas em tela cheia; ao tocar, abre a pasta com botão de voltar.

### Sala de Reunião
```text
[<] Semana 14 a 18/12 [>] [Hoje]                         [+ Nova reserva]
 Seg 14     Ter 15     Qua 16     Qui 17     Sex 18
 2 reservas 1 reserva  livre      livre      3 reservas

Terca, 15/12
09:00  Carol · 1:1 com Fulano · 09:00 a 10:00   [Agendada v]  [editar] [apagar]
10:00  Disponivel (toque para reservar)
```
- **Correção do defeito:** a reserva volta a aparecer no horário certo, com editar e apagar.
- **Situação da reunião:** Agendada, Aconteceu, Não aconteceu ou Cancelada, mudada com um toque, com observação opcional. Cancelada libera o horário.
- **Disponibilidade:** cada dia da semana mostra quantas reservas tem ou "livre". Setas para trocar de semana e botão "Hoje".
- **Reservar pelo horário livre:** tocar em "Disponível" já abre a reserva naquele horário.
- **Conflito:** conferido no servidor para qualquer data, inclusive ao mudar a data de uma reserva.
- **Controle do RH:** o RH passa a poder editar e apagar qualquer reserva, não só as próprias.
- **Celular:** dias da semana em linha deslizável e botões grandes.

## Fases (uma por vez, cada uma validada antes da próxima)

0. **Desenho:** mockup das duas telas, computador e celular 390px, para o Lucas aprovar.
1. **Correções urgentes, sem mexer no banco:** defeito do horário na Sala; botão editar nas Conversas.
2. **Banco:** uma migration só, aditiva, fora do horário comercial ou dentro do limite de 2 por dia.
3. **Conversas:** abas, pastas, histórico, apagar, combinados e próxima conversa.
4. **Sala:** situação, semanas, disponibilidade, conflito.
5. **Validação ao vivo:** computador e celular, com registros de teste apagados no final.

## Detalhes técnicos

**Migration única (aditiva)**
- `rh_conversas`: `proximos_passos text`, `proxima_conversa date`, `updated_at timestamptz`, `updated_by uuid`, `excluida_em timestamptz`, `excluida_por uuid`. Índice `(colaborador_id, data_conversa desc)`. Apagar vira UPDATE de `excluida_em`, então não precisa de policy de DELETE.
- `sala_reuniao_reservas`: `status text not null default 'agendada'`, `observacao text`, `updated_at`. Policies de UPDATE e DELETE passam a aceitar também `has_role(rh)`. Trigger de validação que recusa sobreposição de horário no mesmo dia, ignorando canceladas.
- SQL de volta salvo em `docs/`.

**Arquivos**
- `src/pages/RhConversas.tsx` vira casca; novo `src/components/rh/conversas/` (abas, lista de pastas, pasta aberta, formulário) e `src/hooks/useRhConversas.ts`.
- `src/pages/RhSalaReuniao.tsx` vira casca; novo `src/components/rh/sala/` (semana, linha do tempo, formulário) e `src/hooks/useSalaReservas.ts`. Horários normalizados para `HH:mm` num único ponto.
- Aba da pessoa: `user_roles` (`gestor` e `diretor` vão para Gerentes; `corretor` para Corretores). Equipe por `team_members`.
- Datas com `CampoDataBR` e horário de Brasília.
- `RhDashboard.tsx`: os contadores passam a ignorar conversas apagadas e reservas canceladas.

**Não será tocado:** Pipeline, Roleta, leads, recrutamento, permissões de outras telas.

**Testes:** horário `HH:mm:ss` aparece no slot certo; sobreposição recusada; cancelada libera horário; pessoa cai na aba certa pelo cargo; conversa apagada não aparece.

## Ideias opcionais (só se o Lucas quiser)
- Ao registrar uma conversa 1:1, já reservar a sala no mesmo passo.
- Aviso para a Carol de quem está há mais de 30 dias sem conversa.
- Anexar arquivo (PDI, ata) na conversa.
