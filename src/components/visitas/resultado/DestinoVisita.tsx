import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { JornadaNegocioForm } from "@/components/pipeline/negocio/JornadaNegocioForm";
import { Button } from "@/components/ui/button";
import { DISCARD_REASONS_REENGAJAVEL, DISCARD_REASONS_DEFINITIVO } from "@/lib/discardReasons";
import type { DescartePreparado, JornadaPreparada } from "./contrato";

interface Props {
  destino?: string;
  leadId?: string | null;
  jornada?: JornadaPreparada;
  onJornada: (dados?: JornadaPreparada) => void;
  descarte: DescartePreparado;
  onDescarte: (dados: DescartePreparado) => void;
  /** Cliente em Ganho abrindo outra compra: formulário vazio, venda anterior intacta. */
  novaCompra?: boolean;
  empreendimentoSugerido?: string | null;
}
export function DestinoVisita({ destino, leadId, jornada, onJornada, descarte, onDescarte, novaCompra, empreendimentoSugerido }: Props) {
  const negocio = destino === "proposta" || destino === "documentacao";
  const stages = useQuery({ queryKey: ["visita-etapa-jornada", destino], enabled: negocio,
    queryFn: async () => {
      const r = await supabase.from("pipeline_stages").select("id").eq("pipeline_tipo", "leads").eq("tipo", destino ?? "").eq("ativo", true).single();
      if (r.error) throw r.error;
      return r.data;
    } });
  if (negocio) {
    if (!leadId) return <p role="alert" className="text-sm text-destructive">Vincule a visita ao cliente antes de iniciar um negócio.</p>;
    if (stages.isPending) return <p className="text-sm text-muted-foreground">Carregando próximo passo…</p>;
    if (stages.error || !stages.data) return <p role="alert" className="text-sm text-destructive">Não foi possível carregar a etapa.<Button variant="outline" onClick={() => void stages.refetch()}>Tentar novamente</Button></p>;
    if (jornada) return <div className="space-y-2"><p className="text-sm text-primary">✓ {novaCompra ? "Dados da nova compra conferidos" : "Dados do negócio conferidos"}{jornada.unidade ? ` · Unidade ${jornada.unidade}` : ""}</p><Button variant="outline" size="sm" onClick={() => onJornada(undefined)}>Revisar dados</Button></div>;
    return <JornadaNegocioForm key={destino} leadId={leadId} etapaId={stages.data.id} tipo={destino ?? ""} novaCompra={novaCompra} empreendimentoSugerido={empreendimentoSugerido} onSaved={() => {}} onCancel={() => onJornada(undefined)} onPrepare={onJornada} />;
  }
  if (destino !== "descarte") return null;
  const motivos = descarte.tipo === "definitivo" ? DISCARD_REASONS_DEFINITIVO : DISCARD_REASONS_REENGAJAVEL;
  return <section className="space-y-3">
    <p className="text-sm font-medium">Destino do cliente</p>
    <div className="grid grid-cols-2 gap-2">{([{ tipo: "reengajavel", label: "Descarte temporário" }, { tipo: "definitivo", label: "Inativar definitivamente" }] as const).map(d => <Button key={d.tipo} variant={descarte.tipo === d.tipo ? "default" : "outline"} className="h-auto min-h-11 whitespace-normal" onClick={() => onDescarte({ tipo: d.tipo, motivo: "" })}>{d.label}</Button>)}</div>
    <p className="text-xs text-muted-foreground">{descarte.tipo === "definitivo" ? "O cliente será arquivado e não receberá novas prospecções." : "O cliente sai da carteira e poderá ser reengajado futuramente."}</p>
    <p className="text-sm font-medium">Motivo</p>
    <div className="flex flex-wrap gap-2">{motivos.map(m => <Button key={m.code} variant={descarte.motivo === m.code ? "default" : "outline"} size="sm" className="h-auto min-h-10 whitespace-normal text-left" onClick={() => onDescarte({ ...descarte, motivo: m.code })}>{m.emoji} {m.label}</Button>)}</div>
  </section>;
}