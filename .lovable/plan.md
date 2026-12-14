# Roleta: semana presencial sem visitas (14 a 18/12) e recesso home office

## O que muda
- De hoje, 14/12, até sexta 18/12 (horário de Brasília): para se credenciar não precisa mais ter 2 visitas realizadas. Basta CRM atualizado em 80% ou mais.
- Nessa semana continua presencial: presença na empresa, limite de descartes, aprovação do gerente e a regra da noturna (visita no dia) ficam como estão hoje.
- Recesso home office: continua o que já está pronto (só CRM 80%, todas as janelas, aprovação automática, sem fechamento semanal). Só muda o último dia, se você confirmar: de 03/01 para 02/01.
- Volta das visitas: a semana de 04/01 a 10/01 segue sem cobrar as 2 visitas, como já combinado.
- A partir de 19/12 a regra das visitas na semana presencial desliga sozinha; nada precisa ser desligado à mão.

## Quem precisa agora
- Antes de aplicar, listo quem hoje está barrado só pelas visitas e tem CRM 80% ou mais (esses passam a entrar) e quem está abaixo de 80% (continua de fora).

## Testes (sem credenciar ninguém de verdade)
- Simular os dias 13/12, 14/12, 18/12, 19/12, 02/01, 03/01 e 04/01 para um corretor com 80% sem visitas e outro abaixo de 80%.
- Simular um credenciamento completo dentro de uma transação desfeita e confirmar que nada ficou gravado.
- Conferir que o fechamento semanal de 14/12 continua normal.

## Detalhes técnicos
- Duas chaves novas e independentes em roleta_config: visitas_liberadas_inicio = 2026-12-14 e visitas_liberadas_fim = 2026-12-18.
- Função nova roleta_visitas_liberadas(data), no mesmo molde de roleta_home_office_retomada (erro ou chave vazia = false, ou seja, regra normal).
- Em roleta_apto_janela e no credenciamento, a condição da meta de visitas passa a ser: gate ativo E não retomada E não liberada. Nada mais nas funções muda; distribuição, descartes e presenças intactos.
- Ajuste de data: home_office_fim = 2027-01-02 (só se confirmado).
- Uma migration aditiva, com SQL de volta pronto (apagar as duas chaves, devolver a condição antiga, voltar o fim para 03/01).
- Atualizar a memória do recesso com as novas datas.
