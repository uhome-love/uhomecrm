import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { DESTINOS_OUTRAS, NOME_ETAPA, hojeMaisBRT, type PerfilBusca, type SituacaoConfig, type PassoVisita } from "./situacoes";
import { maxTaskDateBRT } from "@/lib/taskScheduling";
import { DataBRVisita } from "./DataBRVisita";

const chip = (on: boolean) => `h-auto min-h-10 rounded-full border px-3 py-2 text-xs font-medium ${on ? "border-primary bg-primary/10 text-primary" : "border-border bg-background"}`;
const inputCls = "h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-base sm:text-sm";
interface Props {
  sit: SituacaoConfig; passo?: PassoVisita; onPasso: (id: string) => void;
  perfil: PerfilBusca; onPerfil: (p: PerfilBusca) => void;
  destino: string; onDestino: (d: string) => void;
  data: string; onData: (d: string) => void;
  novaData: string; novaHora: string; onNovaData: (d: string) => void; onNovaHora: (h: string) => void;
}
export function PassosVisita({ sit, passo, onPasso, perfil, onPerfil, destino, onDestino, data, onData, novaData, novaHora, onNovaData, onNovaHora }: Props) {
  return <section className="space-y-3 min-w-0">
    <Label className="text-sm font-semibold">3 · Próximo passo</Label>
    {sit.passos.length > 1 && <div className="grid grid-cols-2 gap-2">{sit.passos.map(p => <Button key={p.id} variant="outline" onClick={() => onPasso(p.id)} className={`h-auto min-h-14 flex-col items-start whitespace-normal rounded-lg p-3 text-left ${passo?.id === p.id ? "border-primary bg-primary/10 text-primary ring-1 ring-primary/40" : ""}`}>
      <span className="text-sm font-semibold">{p.emoji} {p.label}</span><span className="text-[11px] text-muted-foreground">{NOME_ETAPA[p.destino ?? ""]}{p.tarefa ? " + tarefa" : ""}</span>
    </Button>)}</div>}
    {sit.value === "outras_opcoes" && <div className="space-y-2">
      <p className="text-xs font-medium">Perfil da busca</p>
      <div className="grid grid-cols-2 gap-2">{([{ key: "tipo", placeholder: "Tipo (apto, casa…)" }, { key: "zona", placeholder: "Bairro / zona" }, { key: "quartos", placeholder: "Quartos" }, { key: "valor", placeholder: "Valor até" }] as const).map(f => <input key={f.key} aria-label={f.placeholder} className={inputCls} placeholder={f.placeholder} value={perfil[f.key] ?? ""} onChange={e => onPerfil({ ...perfil, [f.key]: e.target.value })} />)}</div>
      <p className="pt-1 text-xs font-medium">Mandar para a etapa:</p><div className="flex flex-wrap gap-2">{DESTINOS_OUTRAS.map(d => <Button key={d.tipo} variant="outline" className={chip(destino === d.tipo)} onClick={() => onDestino(d.tipo)}>{d.label}</Button>)}</div>
    </div>}
    {passo?.tarefa && <div>
      <p className="text-xs font-medium">Quando?</p><div className="mt-1.5 flex flex-wrap items-center gap-2">{[{ label: "Amanhã", dias: 1 }, { label: "Em 2 dias", dias: 2 }, { label: "1 semana", dias: 7 }].map(q => <Button key={q.label} variant="outline" className={chip(data === hojeMaisBRT(q.dias))} onClick={() => onData(hojeMaisBRT(q.dias))}>{q.label}</Button>)}
      <DataBRVisita label="Data do próximo passo" min={hojeMaisBRT(0)} max={maxTaskDateBRT(destino)} value={data} onChange={onData} /></div>
    </div>}
    {destino === "visita" && <div className="grid grid-cols-2 gap-2"><div><Label>Nova data</Label><DataBRVisita label="Nova data" min={hojeMaisBRT(0)} value={novaData} onChange={onNovaData} /></div><div><Label>Novo horário</Label><input type="time" aria-label="Novo horário" value={novaHora} onChange={e => onNovaHora(e.target.value)} className={inputCls} /></div></div>}
  </section>;
}