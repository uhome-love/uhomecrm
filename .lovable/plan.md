# Credenciar 5 corretores na Roleta da manhã de hoje (14/12)

## Conferência feita
Já credenciados e aprovados hoje de manhã (nada a fazer): Rafaela Sandin, William Brizola, Thalia de Oliveira, Jéssica França, Géssica Santos, Eduardo Santos.

Faltam credenciar (todos com CRM em 80% ou mais e com empreendimentos no Foco):
- Equipe Junior: Adriana Kaiser, Douglas Costa, Marcos Aurelio Farias, Patricia Villanova
- Equipe Gabriel: Cássio Ferreira

## O que será feito
- Credenciar os 5 no turno da manhã de hoje, com os empreendimentos que já têm no Foco Corretores.
- Aprovar na hora, do mesmo jeito que a aprovação manual da tela de hoje: entram na fila da Roleta e ficam marcados na empresa, com presença registrada.
- Nada muda em leads, regras, distribuição ou outros turnos.

## Conferência final
- Os 5 aparecem como aprovados na manhã de hoje e na fila, um por empreendimento.

## Detalhes técnicos
- Para cada um: linha em roleta_credenciamentos (data de hoje BRT, janela manha, status aprovado, aprovado_em agora, segmentos da alocação), upsert_roleta_fila por segmento na ordem da alocação, corretor_disponibilidade na_roleta=true e status na_empresa. Presença pelo gatilho existente.
- Só dados, sem migration e sem código.
