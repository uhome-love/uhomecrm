import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Check, ChevronDown } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useSummer } from "./useSummer";
import { useMetaSummer, useMissaoSummer, useSalvarMetaSummer } from "./useMissaoSummer";
import { MetaSummerDialog } from "./MetaSummerDialog";
import { BarraSummer, SolDaMeta } from "./SolDaMeta";
import { brlCurto, degraus, pctDe } from "./missao";
import { META_UHOME, SUMMER_FIM, TEXTO_CONQUISTADO, diasAteFim } from "./config";
import "./summer.css";

/** "Minha Missão Summer": sol da meta, visitas da semana e degraus de prêmio. No celular começa recolhida em uma linha. */
export function MissaoSummerCard({ userId, recolhivel = false }: { userId?: string; recolhivel?: boolean }) {
  const { ativo, efeitos } = useSummer();
  const celular = useIsMobile();
  const [expandido, setExpandido] = useState<boolean | null>(null);
  const { data: meta } = useMetaSummer(ativo ? userId : undefined);
  const { data } = useMissaoSummer(ativo ? userId : undefined);
  const salvar = useSalvarMetaSummer(userId);
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    const abrir = () => setAberto(true);
    window.addEventListener("summer:abrir-meta", abrir);
    return () => window.removeEventListener("summer:abrir-meta", abrir);
  }, []);

  if (!ativo || !meta || !data) return null;
  const aberta = expandido ?? !(recolhivel && celular);
  const vgv = data.campanha.vgv_assinado;
  const metaVgv = meta.meta_vgv;
  const pct = pctDe(vgv, metaVgv);
  const encerrada = data.hoje > SUMMER_FIM;
  const dias = diasAteFim(data.hoje);
  const metaSem = meta.meta_visitas_semana;
  const anel = Math.min(1, data.semanaRealizadas / Math.max(1, metaSem));
  const d = degraus(vgv);
  const c = data.campanha;
  const numeros: [string, string | number][] = [
    ["Leads", c.leads_recebidos], ["Agendadas", c.visitas_agendadas], ["Realizadas", c.visitas_realizadas],
    ["Negócios", data.negocios], [c.vendas === 1 ? "Venda" : "Vendas", c.vendas.toLocaleString("pt-BR", { maximumFractionDigits: 1 })],
  ];
  const linhaCurta = `${data.semanaRealizadas} de ${metaSem} visitas · ${d.proximo ? `faltam ${brlCurto(d.falta)} para ${d.proximo.curto}` : "todos os prêmios conquistados"}`;

  return (
    <section className={`relative overflow-hidden rounded-2xl border bg-card ${efeitos ? "summer-borda" : ""}`} aria-label="Minha Missão Summer">
      {efeitos && <div aria-hidden className="summer-faixa" />}
      <div className="p-4 md:p-5">
        {!aberta ? (
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <img src="/summer/simbolo_cor.svg" alt="" aria-hidden className="h-9 w-auto shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm"><b className="summer-titulo text-base font-extrabold text-foreground">{brlCurto(vgv)}</b> <span className="text-muted-foreground">de {brlCurto(metaVgv)}</span></p>
                <div className="mt-1"><BarraSummer pct={pct} fina /></div>
              </div>
              {!encerrada && <span className="summer-chip shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold">{dias} dias</span>}
            </div>
            <p className="text-xs font-semibold text-muted-foreground">{linhaCurta}</p>
            <div className="grid grid-cols-2 gap-2">
              {!encerrada && <Button size="sm" variant="outline" onClick={() => setAberto(true)}>Minha meta</Button>}
              <Button variant="ghost" size="sm" className={encerrada ? "col-span-2" : ""} onClick={() => setExpandido(true)}>
                Ver detalhes <ChevronDown className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : (
          <>
            <header className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img src="/summer/simbolo_cor.svg" alt="" aria-hidden className="h-11 w-auto" />
                <div>
                  <h2 className="summer-titulo text-lg font-extrabold text-foreground">Minha Missão Summer</h2>
                  <p className="text-xs text-muted-foreground">01/01 a 28/02 · atualiza a cada visita e venda</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {!encerrada && <span className="summer-chip rounded-full px-3 py-1 text-xs font-bold">☀️ Faltam {dias} dias</span>}
                {!encerrada && <Button size="sm" variant="outline" onClick={() => setAberto(true)}>Minha meta</Button>}
                <Button asChild size="sm" variant="ghost"><Link to="/campanha-summer">Ver campanha</Link></Button>
                {recolhivel && (
                  <Button variant="ghost" size="sm" onClick={() => setExpandido(false)}>
                    Recolher <ChevronDown className="ml-1 h-4 w-4 rotate-180" />
                  </Button>
                )}
              </div>
            </header>

            <div className="mt-4 grid gap-3 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.5fr)]">
              <SolDaMeta pct={pct} className="h-44 md:h-full md:min-h-[190px]" />
              <div className="grid gap-3">
                <div className="rounded-xl bg-muted/50 p-4">
                  <p className="text-xs font-semibold text-muted-foreground">VGV na campanha</p>
                  <p className="summer-titulo mt-0.5 text-3xl font-extrabold text-foreground">
                    {brlCurto(vgv)} <span className="text-sm font-medium text-muted-foreground">de {brlCurto(metaVgv)}</span>
                  </p>
                  {encerrada && <p className="mt-1 text-xs text-muted-foreground">Campanha encerrada em 28/02.</p>}
                </div>
                <div className="flex items-center gap-4 rounded-xl bg-muted/50 p-4">
                  <svg viewBox="0 0 36 36" className="h-16 w-16 shrink-0 -rotate-90" aria-hidden>
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="#DCE6FF" strokeWidth="3.6" />
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="#12B5A6" strokeWidth="3.6" strokeLinecap="round" strokeDasharray={`${anel * 100} 100`} />
                  </svg>
                  <div>
                    <p className="summer-titulo text-xl font-extrabold text-foreground">{data.semanaRealizadas} de {metaSem} visitas</p>
                    <p className="text-xs text-muted-foreground">nesta semana</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 grid gap-2 md:grid-cols-3">
              {d.lista.map((g) => (
                <div key={g.vgv} className={`rounded-xl p-3 ${g.conquistado ? "summer-ceu" : "bg-muted/50"}`}>
                  <p className="summer-titulo flex items-center gap-1.5 text-sm font-extrabold">
                    {g.conquistado && <Check className="h-4 w-4" aria-hidden />}{brlCurto(g.vgv)}
                  </p>
                  <p className={`text-xs ${g.conquistado ? "" : "text-muted-foreground"}`}>{g.curto}</p>
                  {g.conquistado && <p className="mt-1 text-[11px] font-semibold">{TEXTO_CONQUISTADO}</p>}
                </div>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-5 gap-2">
              {numeros.map(([rot, v]) => (
                <div key={rot} className="rounded-xl border bg-background p-2 text-center">
                  <p className="summer-titulo text-lg font-extrabold text-foreground">{v}</p>
                  <p className="text-[10.5px] leading-tight text-muted-foreground">{rot}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {data.equipeMeta && (
                <div>
                  <div className="mb-1 flex justify-between text-xs"><span>Equipe {data.equipeNome} · meta {brlCurto(data.equipeMeta)}</span><b>{brlCurto(data.equipeVgv)}</b></div>
                  <BarraSummer pct={pctDe(data.equipeVgv, data.equipeMeta)} fina />
                </div>
              )}
              <div>
                <div className="mb-1 flex justify-between text-xs"><span>Uhome · meta {brlCurto(META_UHOME)}</span><b>{brlCurto(data.uhomeVgv)}</b></div>
                <BarraSummer pct={pctDe(data.uhomeVgv, META_UHOME)} fina />
              </div>
            </div>
          </>
        )}
      </div>
      <MetaSummerDialog open={aberto} onOpenChange={setAberto} metaInicial={metaVgv} visitasInicial={metaSem} onSalvar={salvar} />
    </section>
  );
}
