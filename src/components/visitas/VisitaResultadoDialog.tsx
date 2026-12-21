import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SITUACOES, NOME_ETAPA, hojeMaisBRT, situacaoDe, textoPerfil, type SituacaoVisita, type PerfilBusca } from "@/components/visitas/resultado/situacoes";
import { PassosVisita } from "./resultado/PassosVisita";
import { DestinoVisita } from "./resultado/DestinoVisita";
import type { DescartePreparado, JornadaPreparada } from "./resultado/contrato";
import { isTaskDateTooFar } from "@/lib/taskScheduling";
import { DataBRVisita } from "./resultado/DataBRVisita";
import { Loader2, ClipboardCheck } from "lucide-react";
import { useClienteEncerrado } from "./resultado/useClienteEncerrado";

export type ResultadoVisita =
  | "gostou_quer_proposta"
  | "gostou_vai_pensar"
  | "nao_gostou"
  | "nao_compareceu"
  | "reagendar"
  | "quer_ver_outro"
  | "continuar_visitando";

export const RESULTADO_OPTIONS: { value: ResultadoVisita; label: string; emoji: string; desc: string }[] = [
  { value: "gostou_quer_proposta", label: "Quer proposta", emoji: "🔥", desc: "→ Pós-Visita (alinhar c/ gerente)" },
  { value: "continuar_visitando", label: "Continuar visitando", emoji: "🏠", desc: "→ Pós-Visita" },
  { value: "quer_ver_outro", label: "Ver outras opções", emoji: "🔎", desc: "→ Pós-Visita" },
  { value: "gostou_vai_pensar", label: "Vai pensar", emoji: "🤔", desc: "→ Pós-Visita" },
  { value: "nao_gostou", label: "Não gostou", emoji: "👎", desc: "→ Pós-Visita (descarte sugerido)" },
  { value: "reagendar", label: "Reagendar", emoji: "🔄", desc: "→ Visita marcada" },
  { value: "nao_compareceu", label: "Não compareceu (No Show)", emoji: "🚫", desc: "→ Aquecimento + follow-up" },
];

export const RESULTADO_LABELS: Record<string, string> = Object.fromEntries(
  RESULTADO_OPTIONS.map(o => [o.value, `${o.emoji} ${o.label}`])
);

export interface FeedbackCompleto {
  resultado: ResultadoVisita;
  observacoes?: string;
  objecao?: string;
  temperatura?: string;
  proxima_acao?: string;
  data_proxima_acao?: string;
  nova_data?: string;
  nova_hora?: string;
  situacao?: SituacaoVisita;
  passo?: string;
  tarefa?: string | null;
  destino_tipo?: string;
  perfil_busca?: string;
  descarte_sugerido?: boolean;
  passo_id?: string;
  jornada?: JornadaPreparada;
  descarte?: DescartePreparado;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (resultado: ResultadoVisita, observacoes?: string, feedback?: Omit<FeedbackCompleto, "resultado" | "observacoes">) => Promise<void>;
  nomeCliente: string;
  /** Resultado já selecionado ao abrir (ex.: No Show). */
  defaultResultado?: ResultadoVisita | null;
  /** Modo bloqueio: não fecha por X, Esc ou clique fora. */
  blocking?: boolean;
  /** Texto extra no topo (ex.: "Visita de hoje 15:00 · 1 de 3"). */
  subtitulo?: string;
  /** Data/hora marcadas (YYYY-MM-DD / HH:mm) — bloqueia resultado antes do horário. */
  dataVisita?: string | null;
  horaVisita?: string | null;
  leadId?: string | null;
  /** Empreendimento visitado: sugerido quando o cliente já comprou e abre nova compra. */
  empreendimentoVisita?: string | null;
}

const MIN_OBS = 10;

/** True se a visita (BRT) ainda não chegou no horário marcado. */
export function visitaAindaNaoAconteceu(data?: string | null, hora?: string | null): boolean {
  if (!data) return false;
  const marcada = new Date(`${data}T${(hora || "00:00").slice(0, 5)}:00-03:00`).getTime();
  return marcada > Date.now();
}

const chip = (on: boolean) =>
  `rounded-full border px-3.5 py-2 text-xs font-medium transition-colors ${on ? "border-primary bg-primary/10 text-primary ring-1 ring-primary/40" : "border-border bg-background"}`;
const card = (on: boolean) =>
  `rounded-xl border p-3 text-left transition-colors min-h-[56px] ${on ? "border-primary bg-primary/10 ring-2 ring-primary/30" : "border-border bg-background"}`;
const inputCls = "flex h-11 w-full rounded-lg border border-input bg-background px-3 text-sm";

export default function VisitaResultadoDialog({ open, onClose, onSubmit, nomeCliente, defaultResultado, blocking, subtitulo, dataVisita, horaVisita, leadId, empreendimentoVisita }: Props) {
  const visitaFutura = visitaAindaNaoAconteceu(dataVisita, horaVisita);
  const { encerrado, jaComprou, vendas } = useClienteEncerrado(open ? leadId : null);
  const [especial, setEspecial] = useState<"reagendar" | "nao_compareceu" | null>(null);
  const [situacao, setSituacao] = useState<SituacaoVisita | null>(null);
  const [passoId, setPassoId] = useState("");
  const [destinoOutras, setDestinoOutras] = useState("pos_visita");
  const [perfil, setPerfil] = useState<PerfilBusca>({ tipo: "", zona: "", quartos: "", valor: "" });
  const [jornada, setJornada] = useState<JornadaPreparada>();
  const [descarte, setDescarte] = useState<DescartePreparado>({ tipo: "reengajavel", motivo: "" });
  const [erro, setErro] = useState("");
  const [obs, setObs] = useState("");
  const [dataProxima, setDataProxima] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [novaData, setNovaData] = useState("");
  const [novaHora, setNovaHora] = useState("");
  const hojeBRT = hojeMaisBRT(0);

  useEffect(() => {
    if (!open) return;
    const sit = SITUACOES.find((x) => x.resultado === defaultResultado);
    setEspecial(defaultResultado === "reagendar" || defaultResultado === "nao_compareceu" ? defaultResultado : null);
    setSituacao(sit?.value ?? null);
    setPassoId(""); setDestinoOutras("pos_visita"); setPerfil({ tipo: "", zona: "", quartos: "", valor: "" });
    setObs(""); setDataProxima(""); setNovaData(""); setNovaHora(""); setSubmitting(false);
    setJornada(undefined); setDescarte({ tipo: "reengajavel", motivo: "" }); setErro("");
  }, [open, defaultResultado]);

  const sit = situacaoDe(situacao);
  const passo = sit?.passos.find((p) => p.id === passoId) || (sit?.passos.length === 1 ? sit.passos[0] : undefined);
  const destino = sit?.value === "outras_opcoes" ? destinoOutras : passo?.destino;
  const precisaData = !!passo?.tarefa;
  const resultado: ResultadoVisita | null = especial ?? sit?.resultado ?? null;

  const faltas: string[] = [];
  if (obs.trim().length < MIN_OBS) faltas.push(especial === "nao_compareceu" ? "o que aconteceu" : "como foi a visita");
  if (!especial) {
    if (!sit) faltas.push("a situação");
    else if (!passo) faltas.push("o próximo passo");
    else if (precisaData && !dataProxima) faltas.push("quando");
    if (precisaData && dataProxima && (dataProxima < hojeBRT || isTaskDateTooFar(dataProxima, destino))) faltas.push("uma data dentro do prazo permitido");
    if (sit?.value === "outras_opcoes" && !textoPerfil(perfil)) faltas.push("o perfil da busca");
    if ((destino === "proposta" || destino === "documentacao") && !jornada) faltas.push("conferir os dados do negócio");
    if (destino === "visita" && (!novaData || !novaHora)) faltas.push("nova data e horário");
    if (destino === "descarte" && !descarte.motivo) faltas.push("o motivo do descarte");
  }
  if (especial === "reagendar" && (!novaData || !novaHora)) faltas.push("nova data e horário");
  if ((especial === "reagendar" || destino === "visita") && novaData && novaHora && visitaAindaNaoAconteceu(novaData, novaHora) === false) faltas.push("um horário futuro");

  const escolherEspecial = (v: "reagendar" | "nao_compareceu") => { setEspecial(especial === v ? null : v); setSituacao(null); };
  const escolherSituacao = (v: SituacaoVisita) => { setSituacao(v); setEspecial(null); setPassoId(""); setJornada(undefined); setErro(""); };

  const handleSubmit = async () => {
    if (!resultado || faltas.length) return;
    setSubmitting(true);
    setErro("");
    try {
      const perfilTxt = sit?.value === "outras_opcoes" ? textoPerfil(perfil) : "";
      await onSubmit(resultado, obs.trim(), {
        situacao: sit?.value,
        passo: passo?.label,
        passo_id: passo?.id,
        jornada,
        descarte: destino === "descarte" ? descarte : undefined,
        tarefa: passo?.tarefa ?? null,
        destino_tipo: destino,
        perfil_busca: perfilTxt || undefined,
        descarte_sugerido: passo?.descarte || undefined,
        proxima_acao: passo?.tarefa || undefined,
        data_proxima_acao: precisaData ? dataProxima : undefined,
        nova_data: especial === "reagendar" || destino === "visita" ? novaData : undefined,
        nova_hora: especial === "reagendar" || destino === "visita" ? novaHora : undefined,
      });
      onClose();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível salvar. Revise os dados e tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (open && blocking) window.dispatchEvent(new Event("uhome:fechar-paineis"));
  }, [open, blocking]);

  const novaCompra = jaComprou && !especial && (destino === "proposta" || destino === "documentacao");
  const resumo = novaCompra && passo ? `Abre nova compra em ${NOME_ETAPA[destino || ""] || destino} · venda anterior mantida`
    : jaComprou && especial === "reagendar" ? `Visita reagendada${novaData ? ` para ${novaData.split("-").reverse().join("/")} ${novaHora}` : ""} · cliente segue em Ganho`
    : encerrado && especial !== "reagendar" && (especial || (sit && passo)) ? (jaComprou ? "Cliente já comprou — o registro só fecha a visita (segue em Ganho)" : "Cliente já encerrado — o registro só fecha a visita (etapa mantida)")
    : especial === "reagendar" ? `Vai para ${NOME_ETAPA.visita}${novaData ? ` em ${novaData.split("-").reverse().join("/")} ${novaHora}` : ""}`
    : especial === "nao_compareceu" ? "Vai para Aquecimento + follow-up"
    : sit && passo ? `Vai para ${destino === "descarte" && descarte.tipo === "definitivo" ? "Arquivo (inativação definitiva)" : NOME_ETAPA[destino || "pos_visita"] || destino} · ${sit.label}${passo.tarefa ? ` · Tarefa: ${passo.tarefa}${dataProxima ? ` em ${dataProxima.split("-").reverse().join("/")}` : ""}` : ""}`
    : null;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o && !blocking) onClose(); }}>
      <DialogContent
        className={`sm:max-w-lg max-h-[92dvh] overflow-y-auto pb-0 ${blocking ? "z-[200] [&>button:last-child]:hidden" : ""}`}
        overlayClassName={blocking ? "z-[200]" : undefined}
        onEscapeKeyDown={(e) => { if (blocking) e.preventDefault(); }}
        onPointerDownOutside={(e) => { if (blocking) e.preventDefault(); }}
        onInteractOutside={(e) => { if (blocking) e.preventDefault(); }}
      >
        <DialogHeader className="text-left">
          <DialogTitle className="flex items-center gap-2 text-base">
            <ClipboardCheck className="h-5 w-5 text-primary" />
            {blocking ? "Visita sem resultado registrado" : "Registro da visita"}
          </DialogTitle>
          {subtitulo && <p className="text-xs font-semibold text-destructive">{subtitulo}</p>}
          <DialogDescription className="text-xs">
            Cliente: <strong>{nomeCliente}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {jaComprou && <p className="rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs text-foreground">
            Este cliente já comprou{vendas.length ? `: ${vendas.join(" · ")}` : ""}. Se ele quer outra unidade, escolha <strong>Quer avançar</strong> para abrir uma nova compra. A venda anterior não muda.
          </p>}
          <section>
            <Label className="text-sm font-semibold">1 · {especial === "nao_compareceu" ? "O que aconteceu?" : "Como foi a visita?"}</Label>
            <Textarea value={obs} onChange={(e) => setObs(e.target.value)} rows={3} className="mt-2 text-base sm:text-sm"
              placeholder="O que rolou na visita? Ex: gostou da planta, achou a entrada alta, decide com a esposa" />
          </section>

          <section>
            <Label className="text-sm font-semibold">2 · Situação</Label>
            {visitaFutura ? (
              <p className="mt-2 text-xs font-medium text-destructive">
                A visita ainda não aconteceu ({dataVisita?.split("-").reverse().slice(0, 2).join("/")}{horaVisita ? ` às ${horaVisita.slice(0, 5)}` : ""}). Só dá para reagendar até lá.
              </p>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                {SITUACOES.map((x) => (
                  <Button key={x.value} variant="outline" type="button" disabled={submitting} onClick={() => escolherSituacao(x.value)} className={`h-auto flex-col items-start whitespace-normal ${card(situacao === x.value)}`}>
                    <span className="block text-sm font-semibold">{x.emoji} {x.label}</span>
                    <span className="block text-[11px] text-muted-foreground">{x.desc}</span>
                  </Button>
                ))}
              </div>
            )}
            <div className="mt-2 flex flex-wrap gap-2">
              <Button variant="outline" disabled={submitting} onClick={() => escolherEspecial("reagendar")} className={`h-auto ${chip(especial === "reagendar")}`}>🔄 Reagendar</Button>
              {!visitaFutura && <Button variant="outline" disabled={submitting} onClick={() => escolherEspecial("nao_compareceu")} className={`h-auto ${chip(especial === "nao_compareceu")}`}>🚫 Não compareceu</Button>}
            </div>
          </section>

          {sit && <fieldset disabled={submitting} className="space-y-4 min-w-0">
            <PassosVisita sit={sit} passo={passo} onPasso={id => { setPassoId(id); setJornada(undefined); }} perfil={perfil} onPerfil={setPerfil} destino={destino || destinoOutras} onDestino={setDestinoOutras} data={dataProxima} onData={setDataProxima} novaData={novaData} novaHora={novaHora} onNovaData={setNovaData} onNovaHora={setNovaHora} />
            {passo && <DestinoVisita destino={destino} leadId={leadId} novaCompra={novaCompra} empreendimentoSugerido={empreendimentoVisita} jornada={jornada} onJornada={setJornada} descarte={descarte} onDescarte={setDescarte} />}
          </fieldset>}

          {especial === "reagendar" && (
            <section className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">Nova data</Label>
                <DataBRVisita label="Nova data" min={hojeBRT} value={novaData} onChange={setNovaData} />
              </div>
              <div>
                <Label className="text-xs">Novo horário</Label>
                <input type="time" aria-label="Novo horário" value={novaHora} onChange={(e) => setNovaHora(e.target.value)} className={`mt-1 ${inputCls}`} />
              </div>
            </section>
          )}
        </div>

        <div className="sticky bottom-0 -mx-6 mt-2 space-y-2 border-t bg-background px-6 pb-[calc(1rem+var(--sab,0px))] pt-3">
          {erro && <p role="alert" className="text-sm text-destructive">{erro}</p>}
          {resumo && <p className="rounded-lg bg-primary/10 px-3 py-2 text-xs">✅ {resumo}</p>}
          {faltas.length > 0 && (resultado || obs) && <p className="text-xs font-medium text-destructive">Falta: {faltas.join(", ")}.</p>}
          <Button className="h-12 w-full gap-2 text-base" disabled={!resultado || faltas.length > 0 || submitting} onClick={handleSubmit}>
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Salvar registro
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
