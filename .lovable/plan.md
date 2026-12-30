# Campanha Summer Uhome 2027

Nada foi construído. Li o pacote (8 telas, 24 cards, 2 sons, `conteudo.json`, `quiz.json`) e comparei com o Natal e com o banco. As telas de `telas/` são o desenho a seguir, sem redesenho.

## O que encontrei no CRM real

- O Natal se liga a 15 arquivos existentes por imports pequenos. O Summer segue o mesmo caminho, ao lado, sem editar `src/natal/`.
- **Comissão recebida: não existe dado confiável hoje.** O lugar certo seria `negocios_recebimentos` (parcela recebida) e `financeiro_repasses` (repasse pago ao corretor), mas há 0 parcelas recebidas (52 pendentes, 11 canceladas) e 0 repasses. Além disso, essas tabelas só são lidas por admin e diretora. Portanto a tela usa apenas **"Conquistado, liberado quando a comissão entrar"**; "Liberado" não aparece.
- A proteção do conector de agentes é uma lista fechada de três consultas. Tabela ou função nova já nasce bloqueada para o token de leitura, sem mexer na proteção.
- A TV (`/placar-do-dia`) abre sem login; o placar do Natal é liberado para visitante e só traz totais. O do Summer segue igual.
- Academia: as perguntas (com a resposta certa) são lidas por qualquer usuário logado e a nota é calculada no navegador. **Não serve para premiação**; o quiz do Summer terá tabelas próprias.
- Produtos: 6 dos 8 já estão ativos. "Grand Park Moinhos" existe, inativo, no segmento S1 - Moradia. "High Garden Petrópolis" não existe; os outros High Garden estão em S3 - Alto Padrão.
- As 150 linhas de venda de 2026 têm equipe; "Outras vendas" fica pronto, mas deve aparecer vazio.

## Arquivos novos

```text
src/summer/
  AGENTS.md            regra: tudo do Summer aqui, removível
  config.ts            datas, metas, degraus, META_EQUIPE (lugar único), isSummer(), prévia, efeitos
  useSummer.ts         ativo / efeitos / movimento (reduzir movimento)
  summer.css           cores e faixa listrada
  SolDaMeta.tsx        sol do horizonte ao topo em 800 ms
  TemaSummer.tsx       faixa do topo, símbolo ao lado do logo, PreviaSummer (lê ?summer=previa)
  CarregandoSummer.tsx, loginSummer.ts, EfeitosSummerToggle.tsx
  missao.ts, useMissaoSummer.ts, MissaoSummerCard.tsx, MetaSummerDialog.tsx
  CorridaSummerEquipe.tsx, MissaoSummerEmpresa.tsx
  PlacarSummer.tsx     peças da TV (sol, guarda-sóis por equipe, sons)
  ComemoracaoVendaSummer.tsx, mural.ts, useMuralSummer.ts
  central/  CampanhaSummerPage.tsx, menuSummer.tsx, AbaVisaoGeral, AbaMural, AbaQuiz,
            AbaProdutos, AbaCards, AbaMensagens, AbaPremios, AbaPremiosEquipe,
            useQuizSummer.ts, usePremiosEquipe.ts, conteudo.json
  cards/*.asset.json (24) e sons (2)   imagens e sons hospedados fora do repositório
  *.test.ts            datas, prévia, degraus, mural, ranking
public/summer/         símbolos, guarda-sóis, chapéu, colar, Homi de verão, kit
docs/campanhas/summer-2027.md   contexto, prêmios e como remover
docs/summer-validacao.sql       cenários do quiz e permissões (com desfazer no fim)
```

`quiz.json` **não entra no site**: ele traz o gabarito. As perguntas vão direto para o banco.

## Arquivos existentes tocados (só imports pequenos)

| Arquivo | Motivo |
|---|---|
| `src/App.tsx` | tela de carregamento de verão |
| `src/components/AppLayout.tsx` | faixa do topo, comemoração de venda, leitura da prévia |
| `src/components/layout/Sidebar.tsx`, `mobile/MobileMaisMenu.tsx` | item "Campanha Summer 2027" e símbolo ao lado do logo |
| `src/config/pageRegistry.ts` | rota `/campanha-summer` (sem RH) |
| `src/components/ui/GreetingBar.tsx`, `src/pages/CorretorDashboard.tsx` | Homi de verão e "Minha Missão Summer" |
| `src/pages/GerenteCockpit.tsx` | Corrida Summer da equipe |
| `src/pages/DiretoraDashboard.tsx`, `src/components/ceo/dashboard/DesktopHeader.tsx` | Missão Summer da Uhome |
| `src/components/auth/AuthBrandPanel.tsx` | só a decoração do painel do login |
| `src/pages/PlacarDoDia.tsx` | visual e sons do Placar Summer |
| `src/pages/Configuracoes.tsx` | botão de efeitos do Summer |

Não mudam: `src/natal/`, `rpc_metricas`, `metricasSSOT` (só leitura dele), `rpc_placar_do_dia`, roleta, pipeline, permissões, login, conector e a proteção de 23/12.

## Como cada regra será atendida

- **Datas:** `isSummer()` com `todayBRT()`, de 2027-01-04 a 2027-02-28. Fora disso nada aparece.
- **Prévia:** `?summer=previa` liga só se o usuário logado for admin, e vale só naquele aparelho; `?summer=off` desliga. Para qualquer outro papel o aparelho é limpo a cada carregamento. A tela de login (sem usuário) segue o aparelho, e é só decoração. Antes de 04/01 os números aparecem zerados.
- **Efeitos:** botão próprio em Configurações e respeito a "reduzir movimento"; sons seguem o botão de som da TV.
- **VGV do corretor e das equipes:** mesma fonte das métricas atuais, só leitura, no período da campanha. Gerente não disputa os degraus de corretor.
- **Prévia do mural e comemoração:** sem valores, sem nome de cliente.
- **Quiz:** perguntas e respostas só no banco. Abrir o quiz marca o início no servidor e devolve as perguntas sem gabarito, com opções embaralhadas. Enviar calcula nota e tempo no servidor e só então mostra o gabarito. Uma linha por pessoa por semana. Semanas 7 e 8: as 10 perguntas são sorteadas uma vez, na liberação, e ficam iguais para todos. Quem tem papel de gerente, diretora ou admin responde, mas fica fora do ranking. Quem abre e não envia até o encerramento fica sem nota.

## Banco: uma migration, só acrescentando

```sql
-- 1) Metas (espelho de campanha_natal_metas)
create table public.campanha_summer_metas (
  user_id uuid primary key, meta_vgv numeric not null default 1000000,
  meta_visitas_semana integer not null default 3, updated_at timestamptz not null default now());
alter table public.campanha_summer_metas enable row level security;
create policy "summer metas: dono le" on public.campanha_summer_metas for select to authenticated using (auth.uid() = user_id);
create policy "summer metas: gestor le equipe" on public.campanha_summer_metas for select to authenticated
  using (exists (select 1 from team_members tm where tm.gerente_id = auth.uid() and tm.user_id = campanha_summer_metas.user_id and tm.status = 'ativo'));
create policy "summer metas: direcao le tudo" on public.campanha_summer_metas for select to authenticated
  using (has_role(auth.uid(),'admin') or has_role(auth.uid(),'diretor'));
create policy "summer metas: dono insere" on public.campanha_summer_metas for insert to authenticated with check (auth.uid() = user_id);
create policy "summer metas: dono altera" on public.campanha_summer_metas for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 2) Quiz
create table public.summer_quiz_semanas (
  semana int primary key, tema text not null, inicio date not null,
  sortear_de int[], sortear_qtd int,
  status text not null default 'fechado' check (status in ('fechado','aberto','encerrado')),
  premio text, perguntas_ids uuid[] not null default '{}',
  aberto_em timestamptz, aberto_por uuid, encerrado_em timestamptz, encerrado_por uuid);
create table public.summer_quiz_perguntas (
  id uuid primary key default gen_random_uuid(), semana_origem int not null references public.summer_quiz_semanas(semana),
  ordem int not null, pergunta text not null, opcoes jsonb not null, correta text not null);
create table public.summer_quiz_respostas (
  id uuid primary key default gen_random_uuid(), semana int not null references public.summer_quiz_semanas(semana),
  user_id uuid not null, iniciado_em timestamptz not null default now(), enviado_em timestamptz,
  respostas jsonb, acertos int, total int, tempo_ms int, unique (semana, user_id));
create index on public.summer_quiz_perguntas (semana_origem);
alter table public.summer_quiz_semanas enable row level security;
alter table public.summer_quiz_perguntas enable row level security;
alter table public.summer_quiz_respostas enable row level security;
create policy summer_quiz_semanas_ler on public.summer_quiz_semanas for select to authenticated using (true);
create policy summer_quiz_perguntas_direcao on public.summer_quiz_perguntas for select to authenticated
  using ((select has_role((select auth.uid()),'admin')) or (select has_role((select auth.uid()),'diretor')));
create policy summer_quiz_respostas_dono on public.summer_quiz_respostas for select to authenticated using (user_id = (select auth.uid()));
-- sem política de escrita: tudo passa pelas funções abaixo

-- 3) Prêmios da equipe
create table public.summer_premios_equipe (
  id uuid primary key default gen_random_uuid(), gerente_id uuid not null,
  titulo text not null, descricao text, criterio text,
  status text not null default 'ativo' check (status in ('ativo','encerrado')),
  encerrado_em timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index on public.summer_premios_equipe (gerente_id, created_at desc);
alter table public.summer_premios_equipe enable row level security;
create policy summer_premios_ler on public.summer_premios_equipe for select to authenticated using (
  gerente_id = (select auth.uid())
  or gerente_id in (select tm.gerente_id from team_members tm where tm.user_id = (select auth.uid()) and tm.status = 'ativo')
  or (select has_role((select auth.uid()),'admin')) or (select has_role((select auth.uid()),'diretor')));
create policy summer_premios_criar on public.summer_premios_equipe for insert to authenticated
  with check (gerente_id = (select auth.uid()) and (select has_role((select auth.uid()),'gestor')));
create policy summer_premios_editar on public.summer_premios_equipe for update to authenticated
  using (gerente_id = (select auth.uid()) and (select has_role((select auth.uid()),'gestor')))
  with check (gerente_id = (select auth.uid()));
-- sem DELETE: prêmio é encerrado, não apagado

-- 4) Funções (todas SECURITY DEFINER, search_path = public, sem telefone nem nome de cliente)
-- rpc_placar_summer() -> jsonb  [anon + authenticated, como rpc_placar_natal]
--   vgv_campanha, equipes [{gerente_id, equipe, vgv, vendas}], outras {vgv, vendas}, top_semana (3 nomes curtos)
--   fonte: v_fato_venda e v_fato_visita, 2027-01-04 até min(hoje BRT, 2027-02-28)
-- summer_mural_vendas() -> tabela  [authenticated]  cópia de natal_mural_vendas com as datas do Summer
--   e a coluna gerente_id (cor do guarda-sol); limite 300
-- summer_quiz_estado() -> jsonb  semanas, status, prêmio e o meu resultado
-- summer_quiz_liberar(p_semana, p_premio) / summer_quiz_premio(p_semana, p_premio) / summer_quiz_encerrar(p_semana)
--   só gestor, diretor ou admin; liberar sorteia e grava perguntas_ids (semanas 7 e 8) uma única vez
-- summer_quiz_abrir(p_semana) -> jsonb  exige status 'aberto'; cria a linha (início no servidor) se não existir;
--   devolve perguntas sem "correta", opções em ordem embaralhada por pessoa; recusa se já enviou
-- summer_quiz_enviar(p_semana, p_respostas jsonb) -> jsonb  exige 'aberto' e linha sem envio; trava a linha,
--   calcula acertos e tempo (now() - iniciado_em), grava e devolve nota + gabarito
-- summer_quiz_ranking(p_semana) -> tabela  nome curto, foto, acertos, total, tempo;
--   ordem: acertos desc, tempo asc; exclui quem tem papel gestor, diretor ou admin
-- revoke execute ... from public, anon (exceto o placar); grant execute ... to authenticated

-- 5) Conteúdo inicial: 8 semanas e 30 perguntas de quiz.json

-- 6) Produtos
update public.empreendimentos_canonicos set ativo = true, updated_at = now()
 where id = 'f0652eb8-57cb-47d1-8a7d-49fb669228bd';              -- Grand Park Moinhos (segue em S1 - Moradia)
insert into public.empreendimentos_canonicos (nome, construtora, segmento_id, ativo, origem)
 select 'High Garden Petrópolis','Melnick','5311aaaa-0000-4000-8000-000000000005', true, 'cadastro'  -- S3 - Alto Padrão
 where not exists (select 1 from public.empreendimentos_canonicos where nome = 'High Garden Petrópolis');
-- apelidos (campanha, formulario, empreendimento_texto), só os que ainda não existem:
--   "High Garden Petrópolis", "High Garden Petropolis", "HighGardenPetropolis", "Grand Park Moinhos", "GrandParkMoinhos"
```

**Segmento sugerido (confirmar antes de gravar):** High Garden Petrópolis em **S3 - Alto Padrão**, igual aos outros High Garden; Grand Park Moinhos continua em **S1 - Moradia**, como já está cadastrado.

**Quem pode o quê**

| | Corretor | Gerente | Diretora / Admin | RH |
|---|---|---|---|---|
| Minha meta | a própria | a própria; lê a da equipe | lê todas | não usa |
| Quiz: responder | sim, 1 vez | sim, fora do ranking | sim, fora do ranking | não vê a página |
| Quiz: liberar, prêmio, encerrar | não | sim | sim | não |
| Resposta certa antes do envio | não | não | só direto no banco | não |
| Prêmios da equipe | vê os da própria equipe | cria, edita e encerra os seus | veem todos | não |
| Placar e mural | vê, sem valores no mural | vê | vê | não |

## Ordem de entrega

1. **Fase 1 (pronta para 04/01):** migration + tema, missão, corrida, placar da TV e comemoração.
2. **Fase 2:** página `/campanha-summer` com as 8 abas (o quiz aparece como "em breve" até a fase 3).
3. **Fase 3:** quiz, antes do primeiro treino da semana 1.

## Riscos

- **Prazo:** faltam 4 dias para 04/01. Se a fase 2 não fechar a tempo, a campanha abre com a fase 1 e a página entra em seguida.
- **Publicação leva junto o conector de agentes** (trabalho de 23 e 24/12): ele entraria no ar sem a tela "Conectar agente", que ainda espera sua aprovação. Sem a tela ninguém conclui uma conexão, mas é decisão sua publicar assim. Pela marca da versão no ar (21/12, 13h58), a segunda compra do mesmo cliente e o ranking sem gerentes já estão publicados.
- **Ativar os dois produtos** faz com que apareçam nas listas de produto e que leads deles passem a ser distribuídos pela Roleta do segmento. É o pedido, mas muda a distribuição.
- **Apelidos do Meta:** o pacote não traz os nomes dos formulários. Cadastro as variações do nome; lead de formulário com nome diferente chegaria sem produto e ficaria na Fila CEO.
- `PlacarDoDia.tsx` é grande e já tem trechos do Natal dentro; o Summer entra do mesmo jeito, sem mexer na consulta do placar.
- Cards e sons ficam hospedados fora do repositório (9 MB), e não em `public/summer/`, para não pesar o projeto. Continuam removíveis com a pasta.
- Três testes antigos do projeto já falham por apontarem para arquivos que não existem mais; não fazem parte desta entrega.

## Como testar

Sempre com usuários de teste e prévia de admin; nenhuma venda ou lead real é alterado.

- **Fase 1** — Corretor: card da missão, sol em 0%, 62% e 100%, degraus, "Minha meta", versão recolhida em 390 px. Gerente: corrida da equipe em % da meta. Diretora e admin: missão da Uhome com as três equipes e "Outras vendas". TV: placar sem login, guarda-sóis por cor, sons com o botão de som. Datas: 03/01, 04/01, 28/02 e 01/03 em teste automático; corretor e gerente tentando `?summer=previa` sem efeito; efeitos desligados e "reduzir movimento".
- **Fase 2** — Cada papel abre a página (RH não vê o item nem a rota). Mural com 0, 36 e 37 vendas simuladas. Baixar card e abrir WhatsApp, copiar mensagem, aviso de sexta. Gerente cria, edita e encerra prêmio; corretor de outra equipe não vê; gerente não edita prêmio de outro.
- **Fase 3** — Roteiro no banco, desfeito no fim: liberar, abrir, enviar, segunda tentativa recusada, envio após encerrar recusado, empate decidido pelo tempo, gerente fora do ranking, semanas 7 e 8 iguais para dois usuários. Na tela: conferir que as perguntas chegam sem a resposta certa. Token de leitura do conector: tentativa de gravar meta, prêmio e resposta do quiz recusada.
- Em todas: computador e celular de 390 px, build e testes do projeto.

## Dúvidas (nenhuma trava o início)

1. Segmentos: confirma High Garden Petrópolis em S3 - Alto Padrão e Grand Park Moinhos em S1 - Moradia?
2. Tem os nomes dos formulários e campanhas do Meta desses dois produtos? Sem eles, cadastro só as variações do nome.
3. Na hora de publicar: pode ir junto o conector de agentes, ainda sem a tela de conexão?
4. A divisão 7,5 / 7,0 / 5,5 mi por equipe segue como provisória até o seu ok.
