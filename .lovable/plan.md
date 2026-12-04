# Nilo Square (Melnick) — teste com 100% dos leads na Fila do CEO

## O que muda (só dados, nada de regra)

Tudo é feito com UPDATE/INSERT de dados (sem migration, não conta no limite de 2/dia), num único bloco transacional:

1. `empreendimentos_canonicos` — UPDATE no id `35324b6b-a64a-4d68-b44c-af267249431c`: `ativo = true`, `segmento_id = 5311aaaa-0000-4000-8000-000000000005` (S3 Alto Padrão). Nenhum canônico novo.
2. `roleta_campanhas` — INSERT da chave "Nilo Square", ativa, segmento S3 Alto Padrão (só se ainda não existir).
3. `empreendimento_aliases` — 3 apelidos apontando para o canônico, via a função já usada pela tela de mapeamento (`vincular_alias_empreendimento`, que grava `alias_norm` com `normalize_alias`):
   - "Nilo Square - Pronto para morar | Lead" → tipo `campanha`
   - "Nilo Square - Pronto para morar | VM" → tipo `campanha`
   - "Uhome - Nilo Square - Pronto para morar" → tipo `formulario`
4. `roleta_config` chave `fila_ceo_obrigatoria_canonicos` — novo valor: `8654bd9d-6d44-43dc-b741-97a86fec8c9d,755ff327-525e-471f-a54e-980c431e7535,35324b6b-a64a-4d68-b44c-af267249431c` (mantém Lake Baikal e Golden Lake).
5. `corretor_alocacao` — não muda.

Conferência depois: SELECT nas 4 tabelas e `resolver_empreendimento_canonico('Nilo Square - Pronto para morar | Lead', null, null, null, null, null)` precisa devolver o id do Nilo. Nenhum lead de teste é criado.

## Depois, quando chegarem os dados

- Conjuntos: um INSERT em `empreendimento_aliases` por nome, tipo `conjunto`, mesma função de vínculo. Só dados.
- ID do formulário: aí sim muda código, 2 arquivos, uma linha em cada:
  - `supabase/functions/receive-meta-lead/index.ts` → `META_FORM_ID_MAP` (linha ~376): `"<form_id>": "Uhome - Nilo Square - Pronto para morar"`, e publicar a função `receive-meta-lead`.
  - `src/lib/metaFormIdMap.ts` → mesma linha.
  Com isso o nome do formulário cai no apelido tipo `formulario` acima.

Agora nenhum arquivo de código muda.

## Respostas

**Lead novo do Meta com campanha "Nilo Square - Pronto para morar | Lead" vai para a Fila do CEO?** Sim:
1. No INSERT em `pipeline_leads`, o gatilho `trg_pl_empreendimento_canonico` (`trg_pl_set_empreendimento_canonico`) chama `resolver_empreendimento_canonico`, que primeiro procura o apelido exato tipo `campanha` → devolve o Nilo Square.
2. `receive-meta-lead` chama `distributeLeadDirect` (`_shared/roleta-distribution.ts`) → RPC `distribuir_lead_atomico`.
3. Em `distribuir_lead_atomico`: primeiro checa se o canônico está ativo (por isso é preciso ativar; inativo deixaria o lead pendente com motivo "empreendimento_inativo"). Logo depois vem o bloco "Fila CEO obrigatória": se o canônico está em `fila_ceo_obrigatoria_canonicos`, grava `aceite_status='pendente_distribuicao'`, `motivo_pendencia='fila_ceo_obrigatoria'`, registra `distribuicao_historico` com ação `fila_ceo` e sai **antes** de qualquer escolha de corretor. Vale até com distribuição forçada.
- Ressalva: se a campanha chegar com nome diferente dos 3 apelidos (e não começar com eles), o canônico não é reconhecido e o lead segue pela Roleta normal do S3. Por isso o print da campanha real deve bater com os nomes.

**Lead que já existe com outro corretor e volta pelo Nilo?** (só informação, não muda nada) Em `receive-meta-lead` (bloco de dedup por telefone, linhas ~675–833):
- Ativo com corretor → **continua com o corretor dele**; o produto/campanha é atualizado para Nilo Square como novo interesse, ele recebe aviso "Lead reativado" + push. Não vai para a Fila do CEO e não passa por `distribuir_lead_atomico`.
- Descartado, arquivado ou estagnado → volta como Novo Lead na Fila do CEO, sem avisar o antigo dono (regra já existente).
- Existe sem corretor (pendente) → fica como está, pendente.

**Migration ou dados?** Só dados (UPDATE/INSERT). Nenhuma função, gatilho, tela, roleta, gate, outro canônico, chave ou corretor é alterado.
