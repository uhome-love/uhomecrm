import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PeriodSelector } from "@/components/ui/PeriodSelector";
import { CampoDataBR } from "@/components/filtros/CampoDataBR";
import { supabase } from "@/integrations/supabase/client";
import { useTermometroVisitas } from "@/hooks/useTermometroVisitas";
import { usePerformanceRoleta } from "@/hooks/usePerformanceRoleta";
import { datasDoPeriodo, periodoAtivo } from "@/lib/periodoPadraoDatas";
import { todayBRT } from "@/lib/brtTime";
import { SITUACOES } from "./resultado/situacoes";

const pct = (n: number, total: number) => total ? `${Math.round(100 * n / total)}%` : "—";
export default function TermometroVisitas() {
  const hoje = todayBRT();
  const [periodo, setPeriodo] = useState(() => datasDoPeriodo("mes", hoje));
  const [gerente, setGerente] = useState("");
  const [corretor, setCorretor] = useState("");
  const [produto, setProduto] = useState("");
  const [personalizado, setPersonalizado] = useState(false);
  const pessoas = usePerformanceRoleta();
  const equipes = useMemo(() => Array.from(new Map((pessoas.data ?? []).filter(p => p.gerente_id).map(p => [p.gerente_id ?? "", p.equipe])).entries()), [pessoas.data]);
  const corretores = (pessoas.data ?? []).filter(p => !gerente || p.gerente_id === gerente);
  const produtos = useQuery({ queryKey: ["termometro-produtos"], queryFn: async () => {
    const r = await supabase.from("empreendimentos_canonicos").select("id,nome").eq("ativo", true).order("nome");
    if (r.error) throw r.error;
    return r.data;
  } });
  const leitura = useTermometroVisitas(periodo.inicio, periodo.fim, gerente, corretor, produto);
  const d = leitura.data;
  return <section className="space-y-5 py-5 min-w-0">
    <header><h2 className="text-lg font-semibold">Qualidade das visitas</h2><p className="text-sm text-muted-foreground">Resultado registrado na visita · evolução posterior do cliente</p></header>
    <div className="flex flex-wrap gap-3">
      <PeriodSelector value={personalizado ? "personalizado" : periodoAtivo(periodo.inicio, periodo.fim, hoje)} onChange={p => { setPersonalizado(p === "personalizado"); if (p !== "personalizado") setPeriodo(datasDoPeriodo(p, hoje)); }} />
      <Button variant="outline" size="icon" aria-label="Atualizar termômetro" title="Atualizar termômetro" onClick={() => void leitura.refetch()}><RefreshCw className="size-4" /></Button>
    </div>
    {personalizado && <div className="grid grid-cols-2 gap-3"><CampoDataBR id="termometro-inicio" label="De" value={periodo.inicio} onChange={inicio => setPeriodo(p => ({ ...p, inicio }))} /><CampoDataBR id="termometro-fim" label="Até" value={periodo.fim} onChange={fim => setPeriodo(p => ({ ...p, fim }))} /></div>}
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      <Select value={gerente || "todos"} onValueChange={v => { setGerente(v === "todos" ? "" : v); setCorretor(""); }}><SelectTrigger aria-label="Equipe do termômetro"><SelectValue placeholder="Todas as equipes" /></SelectTrigger><SelectContent><SelectItem value="todos">Todas as equipes autorizadas</SelectItem>{equipes.map(([id, nome]) => <SelectItem key={id} value={id}>{nome}</SelectItem>)}</SelectContent></Select>
      <Select value={corretor || "todos"} onValueChange={v => setCorretor(v === "todos" ? "" : v)}><SelectTrigger aria-label="Corretor do termômetro"><SelectValue placeholder="Todos os corretores" /></SelectTrigger><SelectContent><SelectItem value="todos">Todos os corretores autorizados</SelectItem>{corretores.map(p => <SelectItem key={p.user_id} value={p.user_id}>{p.nome}</SelectItem>)}</SelectContent></Select>
      <Select value={produto || "todos"} onValueChange={v => setProduto(v === "todos" ? "" : v)}><SelectTrigger aria-label="Produto do termômetro"><SelectValue placeholder="Todos os produtos" /></SelectTrigger><SelectContent><SelectItem value="todos">Todos os produtos</SelectItem>{produtos.data?.map(p => <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>)}</SelectContent></Select>
    </div>
    {periodo.inicio > periodo.fim && <p role="alert" className="text-sm text-destructive">A data inicial deve vir antes da final.</p>}
    {(pessoas.error || produtos.error) && <p role="alert" className="text-sm text-destructive">Alguns filtros não carregaram.<Button variant="ghost" onClick={() => { void pessoas.refetch(); void produtos.refetch(); }}>Tentar novamente</Button></p>}
    {leitura.isPending && <p className="text-sm text-muted-foreground">Carregando resultados…</p>}
    {leitura.error && <p role="alert" className="text-sm text-destructive">Não foi possível carregar os resultados.<Button variant="ghost" onClick={() => void leitura.refetch()}>Tentar novamente</Button></p>}
    {d && <>
      <div className="grid grid-cols-2 gap-4 border-y border-border py-4 sm:grid-cols-4">{[{ label: "Visitas realizadas", valor: d.realizadas }, { label: "Sem situação registrada", valor: d.sem_registro }, { label: "Clientes que avançaram", valor: `${d.avancaram}/${d.clientes_avaliados} · ${pct(d.avancaram, d.clientes_avaliados)}` }, { label: "Pós-visita desatualizado", valor: d.desatualizados }].map(k => <div key={k.label} className="min-w-0"><p className="text-xs text-muted-foreground">{k.label}</p><p className="mt-1 break-words text-xl font-semibold text-primary">{k.valor}</p></div>)}</div>
      <div className="space-y-3">{SITUACOES.map(s => {
        const linha = d.situacoes.find(x => x.situacao === s.value);
        return <div key={s.value} className="grid grid-cols-[1fr_auto] gap-3 border-b border-border pb-3"><div className="min-w-0"><p className="text-sm font-medium">{s.emoji} {s.label}</p><p className="text-xs text-muted-foreground">{linha?.avancaram ?? 0} de {linha?.clientes ?? 0} clientes avançaram · {pct(linha?.avancaram ?? 0, linha?.clientes ?? 0)}{linha?.dias_ate_negocio != null ? ` · ${linha.dias_ate_negocio} dias em média` : ""}{s.value === "outras_opcoes" ? ` · ${linha?.novas_visitas ?? 0} com nova visita` : ""}</p></div><strong className="text-primary">{linha?.visitas ?? 0}</strong></div>;
      })}</div>
      {d.realizadas === 0 && <p className="text-sm text-muted-foreground">Nenhuma visita realizada neste período.</p>}
      <p className="text-xs text-muted-foreground">Visitas antigas sem situação ficam separadas. Conversão considera uma avaliação por cliente no período e avanço registrado depois dela. Situações desatualizadas mostram a carteira atual, sem alterar as regras da Roleta.</p>
      <div className="grid gap-5 sm:grid-cols-2">{[{ titulo: "Por empreendimento", linhas: d.por_produto }, { titulo: "Por corretor", linhas: d.por_corretor }].map(bloco => <section key={bloco.titulo}><h3 className="mb-2 text-sm font-semibold">{bloco.titulo}</h3><div className="space-y-2">{bloco.linhas.map((x, i) => <div key={`${x.nome}-${i}`} className="flex justify-between gap-3 border-b border-border pb-2 text-sm"><span className="min-w-0 break-words">{x.nome}</span><span className="shrink-0 text-muted-foreground">{x.visitas} visitas · {x.quer_avancar} avançar</span></div>)}</div></section>)}</div>
    </>}
  </section>;
}