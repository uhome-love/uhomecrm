import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SITUACOES, DESTINOS_OUTRAS, NOME_ETAPA, hojeMaisBRT, situacaoDe, textoPerfil, type SituacaoVisita } from "@/components/visitas/resultado/situacoes";
import { Loader2, ClipboardCheck } from "lucide-react";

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
}

const MIN_OBS = 10;

/** True se a visita (BRT) ainda não chegou no horário marcado. */
export function visitaAindaNaoAconteceu(data?: string | null, hora?: string | null): boolean {
  if (!data) return false;
  const marcada = new Date(`${data}T${(hora || "00:00").slice(0, 5)}:00-03:00`).getTime();
  return marcada > Date.now();
}

const QUANDO = [{ label: "Amanhã", dias: 1 }, { label: "Em 2 dias", dias: 2 }, { label: "1 semana", dias: 7 }];
const chip = (on: boolean) =>
  `rounded-full border px-3.5 py-2 text-xs font-medium transition-colors ${on ? "border-primary bg-primary/10 text-primary ring-1 ring-primary/40" : "border-border bg-background"}`;
const card = (on: boolean) =>
  `rounded-xl border p-3 text-left transition-colors min-h-[56px] ${on ? "border-primary bg-primary/10 ring-2 ring-primary/30" : "border-border bg-background"}`;
const inputCls = "flex h-11 w-full rounded-lg border border-input bg-background px-3 text-sm";

export default function VisitaResultadoDialog({ open, onClose, onSubmit, nomeCliente, defaultResultado, blocking, subtitulo, dataVisita, horaVisita }: Props) {
  const visitaFutura = visitaAindaNaoAconteceu(dataVisita, horaVisita);
  const [especial, setEspecial] = useState<"reagendar" | "nao_compareceu" | null>(null);
  const [situacao, setSituacao] = useState<SituacaoVisita | null>(null);
  const [passoId, setPassoId] = useState("");
  const [destinoOutras, setDestinoOutras] = useState("pos_visita");
  const [perfil, setPerfil] = useState({ tipo: "", zona: "", quartos: "", valor: "" });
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
  }
  if (especial === "reagendar" && (!novaData || !novaHora)) faltas.push("nova data e horário");

  const escolherEspecial = (v: "reagendar" | "nao_compareceu") => { setEspecial(especial === v ? null : v); setSituacao(null); };
  const escolherSituacao = (v: SituacaoVisita) => { setSituacao(v); setEspecial(null); setPassoId(""); };

  const handleSubmit = async () => {
    if (!resultado || faltas.length) return;
    setSubmitting(true);
    try {
      const perfilTxt = sit?.value === "outras_opcoes" ? textoPerfil(perfil) : "";
      await onSubmit(resultado, obs.trim(), {
        situacao: sit?.value,
        passo: passo?.label,
        tarefa: passo?.tarefa ?? null,
        destino_tipo: destino,
        perfil_busca: perfilTxt || undefined,
        descarte_sugerido: passo?.descarte || undefined,
        proxima_acao: passo?.tarefa || undefined,
        data_proxima_acao: precisaData ? dataProxima : undefined,
        nova_data: especial === "reagendar" ? novaData : undefined,
        nova_hora: especial === "reagendar" ? novaHora : undefined,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (open && blocking) window.dispatchEvent(new Event("uhome:fechar-paineis"));
  }, [open, blocking]);

  const resumo = especial === "reagendar" ? `Vai para ${NOME_ETAPA.visita}${novaData ? ` em ${novaData.split("-").reverse().join("/")} ${novaHora}` : ""}`
    : especial === "nao_compareceu" ? "Vai para Aquecimento + follow-up"
    : sit && passo ? `Vai para ${NOME_ETAPA[destino || "pos_visita"] || destino} · ${sit.label}${passo.tarefa ? ` · Tarefa: ${passo.tarefa}${dataProxima ? ` em ${dataProxima.split("-").reverse().join("/")}` : ""}` : ""}${passo.descarte ? " · descarte sugerido" : ""}`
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
          <section>
            <Label className="text-sm font-semibold">1 · {especial === "nao_compareceu" ? "O que aconteceu?" : "Como foi a visita?"}</Label>
            <Textarea value={obs} onChange={(e) => setObs(e.target.value)} rows={3} className="mt-2 text-base sm:text-sm"
              placeholder="O que rolou na visita? Ex: gostou da planta, achou a entrada alta, decide com a esposa" />
          </section>

          <section>
            <Label className="text-sm font-semibold">2 · Situação</Label>
            {visitaFutura ? (
              <p className="mt-2 text-xs font-medium text-destructive">
                A visita ainda não aconteceu ({dataVisita!.split("-").reverse().slice(0, 2).join("/")}{horaVisita ? ` às ${horaVisita.slice(0, 5)}` : ""}). Só dá para reagendar até lá.
              </p>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                {SITUACOES.map((x) => (
                  <button key={x.value} type="button" onClick={() => escolherSituacao(x.value)} className={card(situacao === x.value)}>
                    <span className="block text-sm font-semibold">{x.emoji} {x.label}</span>
                    <span className="block text-[11px] text-muted-foreground">{x.desc}</span>
                  </button>
                ))}
              </div>
            )}
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={() => escolherEspecial("reagendar")} className={chip(especial === "reagendar")}>🔄 Reagendar</button>
              {!visitaFutura && <button type="button" onClick={() => escolherEspecial("nao_compareceu")} className={chip(especial === "nao_compareceu")}>🚫 Não compareceu</button>}
            </div>
          </section>

          {sit && (
            <section>
              <Label className="text-sm font-semibold">3 · Próximo passo</Label>
              {sit.passos.length > 1 && (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {sit.passos.map((p) => (
                    <button key={p.id} type="button" onClick={() => setPassoId(p.id)} className={card(passo?.id === p.id)}>
                      <span className="block text-sm font-semibold">{p.emoji} {p.label}</span>
                      <span className="block text-[11px] text-muted-foreground">{NOME_ETAPA[p.destino || ""]}{p.tarefa ? " + tarefa" : ""}{p.descarte ? " · descarte sugerido" : ""}</span>
                    </button>
                  ))}
                </div>
              )}
              {sit.value === "outras_opcoes" && (
                <div className="mt-2 space-y-2">
                  <p className="text-xs text-muted-foreground">Perfil da busca (vira tarefa de busca)</p>
                  <div className="grid grid-cols-2 gap-2">
                    <input className={inputCls} placeholder="Tipo (apto, casa…)" value={perfil.tipo} onChange={(e) => setPerfil({ ...perfil, tipo: e.target.value })} />
                    <input className={inputCls} placeholder="Bairro / zona" value={perfil.zona} onChange={(e) => setPerfil({ ...perfil, zona: e.target.value })} />
                    <input className={inputCls} placeholder="Quartos" value={perfil.quartos} onChange={(e) => setPerfil({ ...perfil, quartos: e.target.value })} />
                    <input className={inputCls} placeholder="Valor até" value={perfil.valor} onChange={(e) => setPerfil({ ...perfil, valor: e.target.value })} />
                  </div>
                  <p className="pt-1 text-xs font-medium">Mandar para a etapa:</p>
                  <div className="flex flex-wrap gap-2">
                    {DESTINOS_OUTRAS.map((d) => (
                      <button key={d.tipo} type="button" onClick={() => setDestinoOutras(d.tipo)} className={chip(destinoOutras === d.tipo)}>{d.label}</button>
                    ))}
                  </div>
                </div>
              )}
              {passo && precisaData && (
                <div className="mt-3">
                  <p className="text-xs font-medium">Quando?</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    {QUANDO.map((q) => {
                      const d = hojeMaisBRT(q.dias);
                      return <button key={q.label} type="button" onClick={() => setDataProxima(d)} className={chip(dataProxima === d)}>{q.label}</button>;
                    })}
                    <input type="date" aria-label="Data do próximo passo" min={hojeBRT} value={dataProxima} onChange={(e) => setDataProxima(e.target.value)}
                      className="h-9 rounded-full border border-input bg-background px-3 text-xs" />
                  </div>
                </div>
              )}
            </section>
          )}

          {especial === "reagendar" && (
            <section className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">Nova data</Label>
                <input type="date" aria-label="Nova data" min={hojeBRT} value={novaData} onChange={(e) => setNovaData(e.target.value)} className={`mt-1 ${inputCls}`} />
              </div>
              <div>
                <Label className="text-xs">Novo horário</Label>
                <input type="time" aria-label="Novo horário" value={novaHora} onChange={(e) => setNovaHora(e.target.value)} className={`mt-1 ${inputCls}`} />
              </div>
            </section>
          )}
        </div>

        <div className="sticky bottom-0 -mx-6 mt-2 space-y-2 border-t bg-background px-6 pb-[calc(1rem+var(--sab,0px))] pt-3">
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
