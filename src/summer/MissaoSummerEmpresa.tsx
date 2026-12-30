import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useSummer } from "./useSummer";
import { useMissaoSummerEmpresa } from "./useEquipesSummer";
import { BarraSummer, SolDaMeta } from "./SolDaMeta";
import { brlCurto, miCurto, pctDe } from "./missao";
import { COR_HEX, META_UHOME, SUMMER_FIM, diasAteFim, guardaSol } from "./config";
import "./summer.css";

/** Quadro só de leitura: resumo da empresa na campanha Summer (admin e diretora). */
export function MissaoSummerEmpresa({ recolhivel = false }: { recolhivel?: boolean }) {
  const { ativo, efeitos } = useSummer();
  const [aberto, setAberto] = useState(!recolhivel);
  const { data } = useMissaoSummerEmpresa(ativo);
  if (!ativo || !data) return null;
  const t = data.totais;
  const vgv = t.vgv_assinado;
  const numeros: [string, string | number][] = [
    ["Leads recebidos", t.leads_recebidos], ["Visitas agendadas", t.visitas_agendadas], ["Visitas realizadas", t.visitas_realizadas],
    ["Negócios", data.negocios], ["Vendas", t.vendas.toLocaleString("pt-BR", { maximumFractionDigits: 1 })], ["VGV assinado", brlCurto(vgv)],
  ];
  const medalha = ["🥇", "🥈", "🥉"];

  return (
    <section className={`relative overflow-hidden rounded-2xl border bg-card ${efeitos ? "summer-borda" : ""}`} aria-label="Missão Summer da Uhome">
      {efeitos && <div aria-hidden className="summer-faixa" />}
      <div className="p-4 md:p-5">
        <header className="flex items-center justify-between gap-2 md:flex-wrap">
          <div className="flex min-w-0 items-center gap-2.5 md:gap-3">
            <img src="/summer/simbolo_cor.svg" alt="" aria-hidden className="h-8 w-auto shrink-0 md:h-10" />
            <div className="min-w-0">
              <h2 className="summer-titulo text-[14px] font-extrabold text-foreground md:text-base">Missão Summer da Uhome</h2>
              <p className="text-xs text-muted-foreground"><span className="hidden md:inline">Campanha de </span>04/01 a 28/02 · resumo da empresa</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {data.hoje <= SUMMER_FIM && <span className="summer-chip hidden rounded-full px-2.5 py-1 text-xs font-bold md:inline">☀️ Faltam {diasAteFim(data.hoje)} dias</span>}
            {recolhivel && (
              <button type="button" onClick={() => setAberto((v) => !v)} aria-expanded={aberto}
                className="flex items-center gap-1 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold hover:bg-muted md:py-1">
                {aberto ? "Recolher" : <><span className="hidden md:inline">Ver missão · </span>{brlCurto(vgv)}</>}
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${aberto ? "rotate-180" : ""}`} />
              </button>
            )}
          </div>
        </header>

        {aberto && (
          <>
            <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_1.7fr]">
              <div className="grid grid-cols-[1fr_1fr] gap-3">
                <SolDaMeta pct={pctDe(vgv, META_UHOME)} rotulo={`${miCurto(vgv)} mi`} marcas={[0, 5, 10, 15, 20]} className="h-48" />
                <div className="flex flex-col justify-center">
                  <p className="text-xs font-semibold uppercase text-muted-foreground">VGV na campanha</p>
                  <p className="summer-titulo mt-1 text-3xl font-extrabold text-foreground">{brlCurto(vgv)}</p>
                  <p className="text-xs text-muted-foreground">de {brlCurto(META_UHOME)} · faltam {brlCurto(Math.max(0, META_UHOME - vgv))}</p>
                  <p className="mt-2 text-xs"><b>{Math.floor(pctDe(vgv, META_UHOME))}%</b> da missão</p>
                  <p className="mt-2 text-[11px] text-muted-foreground">Bateu R$ 20 milhões: Churrasco Uhome.</p>
                </div>
              </div>
              <div className="rounded-xl bg-muted/40 p-4">
                <p className="text-xs font-semibold uppercase text-muted-foreground">Corrida das equipes · % da meta de cada uma</p>
                <div className="mt-3 space-y-3">
                  {data.equipes.map((e) => (
                    <div key={e.gerenteId}>
                      <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                        <span className="flex items-center gap-1.5"><img src={guardaSol(e.cor)} alt="" aria-hidden className="h-4 w-4" />Equipe {e.nome}</span>
                        <span><b>{brlCurto(e.vgv)}</b> <span className="text-xs text-muted-foreground">de {miCurto(e.meta)} · {Math.floor(pctDe(e.vgv, e.meta))}%</span></span>
                      </div>
                      <BarraSummer pct={pctDe(e.vgv, e.meta)} cor={COR_HEX[e.cor]} fina />
                    </div>
                  ))}
                  <div className="flex items-center justify-between border-t pt-2 text-sm">
                    <span className="text-muted-foreground">Outras vendas</span>
                    <span><b>{brlCurto(data.outras.vgv)}</b> <span className="text-xs text-muted-foreground">entram no total da Uhome</span></span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 md:grid-cols-6">
              {numeros.map(([rot, v]) => (
                <div key={rot} className="rounded-lg border bg-background p-2 text-center">
                  <p className="text-lg font-bold">{v}</p>
                  <p className="text-[10.5px] leading-tight text-muted-foreground">{rot}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <div className="rounded-xl border p-3">
                <p className="text-xs font-semibold uppercase text-muted-foreground">Metas dos corretores</p>
                <p className="mt-1 text-sm"><b>{data.definiram}</b> de {data.total} corretores com movimento já definiram · <b>{data.total - data.definiram}</b> ainda não</p>
                <p className="text-sm">Soma das metas: <b>{brlCurto(data.somaMetas)}</b></p>
                <p className="text-[11px] text-muted-foreground">Quem não definiu conta como R$ 1 mi.</p>
              </div>
              <div className="rounded-xl border p-3">
                <p className="text-xs font-semibold uppercase text-muted-foreground">Mais visitas na semana</p>
                {data.top3.length === 0 ? <p className="mt-1 text-sm text-muted-foreground">Ninguém com visita realizada nesta semana ainda.</p> : (
                  <ol className="mt-1 space-y-0.5 text-sm">
                    {data.top3.map((c, i) => <li key={c.id}>{medalha[i]} {c.nome} · <b>{c.n}</b></li>)}
                  </ol>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
