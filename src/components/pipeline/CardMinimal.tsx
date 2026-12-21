// ─────────────────────────────────────────────────────────────────
import { seloNovaCompra } from "@/lib/novaCompra";
import { resumirInteresseDeclarado } from "@/lib/resumirInteresseDeclarado";
// CardMinimal — Card minimalista do Pipeline v2 (Fase 5)
//
// Princípio: card é APENAS visualização + drag + abrir drawer.
// Nenhuma ação dispara dialog aqui (regra "Tudo no Lead"). O 3-dot abre o drawer.
//
// Visual:
//   • Borda esquerda 4px colorida pelo status da tarefa
//     - vermelho   → tarefa atrasada
//     - emerald    → tarefa para hoje ou futura (em dia)
//     - âmbar      → sem tarefa pendente (precisa definir)
//     - sky        → convertido / zinc → descarte
//   • Linha 1: Nome do lead (truncate)
//   • Linha 2: Empreendimento (truncate, opcional)
//   • Linha 3: Próxima ação humanizada (formatNextAction)
//   • Linha 4 (opcional): telefone + parceiro/corretor
// ─────────────────────────────────────────────────────────────────

import { memo, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { PipelineLead, PipelineStage } from "@/hooks/usePipeline";
import { formatNextAction } from "@/lib/formatNextAction";
import { todayBRT, formatBRT } from "@/lib/brtTime";
import { Handshake, Phone, Zap, AlarmClock, CalendarClock, Pin, AlertTriangle } from "lucide-react";
import CardOverflowMenu from "./CardOverflowMenu";
import TaskCompletionDialog from "./TaskCompletionDialog";
import RegistrarAtividadeModal from "./RegistrarAtividadeModal";
import TemperaturaChip from "./TemperaturaChip";
import { trackPipelineEvent } from "@/lib/pipelineTelemetry";
import { prefetchLeadDetailData } from "@/hooks/usePipelineLeadData";
import { useAuth } from "@/hooks/useAuth";
import { completeLeadTask } from "@/lib/completeLeadTask";
import { invalidateTaskQueries } from "@/lib/taskQueryUtils";
import type { CompletionPayload } from "@/components/pipeline/task-completion/types";
import {
  parseTaskActionType,
  ACTION_ICON,
  ACTION_LABEL,
  ACTION_ICON_COLOR,
  getLeadSubstatusBadge,
} from "@/lib/leadHelpers";

import { fmtMoney } from "@/lib/fmtMoney";
import { substatusValueLabel } from "@/lib/pipelineAudit";
import { leadSaude, diasSemToque } from "@/lib/leadSaude";
import { SituacaoDesatualizada } from "@/components/visitas/resultado/SituacaoDesatualizada";

export interface CardMinimalProximaTarefa {
  id?: string;
  titulo?: string;
  tipo: string | null;
  subtipo?: string | null;
  vence_em: string | null;
  hora_vencimento: string | null;
  origem?: string | null;
}

// Mapa curto por subtipo para tarefas visita_auto — mostra o passo real
// direto no card do Kanban, em vez do rótulo genérico "Follow-up".
const VISITA_AUTO_SUBTIPO_LABEL: Record<string, string> = {
  confirmar_visita: "Confirmar visita",
  atualizar_visita: "Atualizar agenda",
  agendar_visita: "Agendar visita",
  reagendar_visita: "Remarcar visita",
  pegar_feedback: "Alinhar pós-visita",
  decidir_descarte_visita: "Decidir descarte",
  definir_sequencia: "Definir próxima ação",
};

function visitaAutoLabel(subtipo: string | null | undefined): string | null {
  if (!subtipo) return null;
  return VISITA_AUTO_SUBTIPO_LABEL[subtipo] ?? null;
}

interface CardMinimalProps {
  lead: PipelineLead;
  stage?: PipelineStage;
  corretorNome?: string;
  /** Nome do corretor inativado de quem o lead foi herdado (pendente de decisão). */
  herdadoDeNome?: string;
  corretorAvatarUrl?: string;
  parceiroNome?: string;
  proximaTarefa?: CardMinimalProximaTarefa | null;
  /** Estado da cadência "Sem Contato" (tentativa atual + quando vence a próxima). */
  cadencia?: { tentativa: number; proxima_em: string | null } | null;
  /** Negócio vinculado ao lead — marca discreta ◆ e enriquecimento na lente Negócios. */
  negocioInfo?: { fase: string; vgv: number; fase_changed_at: string } | null;
  onClick: () => void;
  onDragStart: () => void;
  /** Stages do pipeline — necessário para o menu ··· (sub-menu "Mudar de etapa"). */
  stages?: PipelineStage[];
  /** Handler para mover lead via menu. Se omitido, sub-menu é desabilitado. */
  onMoveLead?: (leadId: string, newStageId: string, observacao?: string) => void;
  /** Callback após repasse de lead. */
  onTransferred?: (leadId: string, corretorId: string, nome: string) => void;
}

type StatusKey = "atrasada" | "hoje" | "futura" | "sem" | "convertido" | "descarte";

function resolveStatus(
  tarefa: CardMinimalProximaTarefa | null | undefined,
  stageTipo?: string
): StatusKey {
  if (stageTipo === "convertido") return "convertido";
  if (stageTipo === "descarte") return "descarte";
  // Etapas terminais (Ganho/Caiu) não entram no fluxo de tarefas.
  if (stageTipo === "venda" || stageTipo === "caiu") return "convertido";
  if (!tarefa?.vence_em) return "sem";
  const hoje = todayBRT();
  if (tarefa.vence_em < hoje) return "atrasada";
  if (tarefa.vence_em === hoje) {
    // Mesmo dia: se hora_vencimento já passou (BRT), considera atrasada
    // (alinhado com getLeadStatusFilter para que filtro e borda do card combinem).
    if (tarefa.hora_vencimento) {
      const nowHHMM = new Date().toLocaleTimeString("en-GB", {
        timeZone: "America/Sao_Paulo",
        hour: "2-digit",
        minute: "2-digit",
      });
      if (tarefa.hora_vencimento.slice(0, 5) < nowHHMM) return "atrasada";
    }
    return "hoje";
  }
  return "futura";
}


// Nova Gestão: borda por SAÚDE (último toque real), não por tarefa.
const SIDEBAR_BY_SAUDE: Record<string, string> = {
  verde: "before:bg-emerald-500",
  ambar: "before:bg-amber-500",
  vermelho: "before:bg-red-500",
  estagnado: "before:bg-violet-500",
};


function deduplicateEmp(raw: string): string {
  if (!raw) return "";
  const parts = raw.split(/[·,;|]/).map((s) => s.trim()).filter(Boolean);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const p of parts) {
    const k = p.replace(/\s*\(.*?\)\s*/g, "").trim().toLowerCase();
    if (!seen.has(k)) {
      seen.add(k);
      out.push(p.replace(/\s*\(.*?\)\s*/g, "").trim());
    }
  }
  return out.join(" · ");
}

function formatPhoneBR(raw: string | null | undefined): string {
  if (!raw) return "";
  const d = String(raw).replace(/\D/g, "");
  const local = (d.length === 13 || d.length === 12) && d.startsWith("55") ? d.slice(2) : d;
  if (local.length === 11) return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
  if (local.length === 10) return `(${local.slice(0, 2)}) ${local.slice(2, 6)}-${local.slice(6)}`;
  return raw;
}

/** Só a parte temporal: "agora", "hoje 14:30", "amanhã", "em 3 dias", "28/05". */
function formatTaskWhen(tarefa: CardMinimalProximaTarefa | null | undefined): string {
  if (!tarefa?.vence_em) return "definir";
  const hoje = todayBRT();
  if (tarefa.vence_em < hoje) return "agora";
  if (tarefa.vence_em === hoje) {
    return tarefa.hora_vencimento ? `hoje ${tarefa.hora_vencimento.slice(0, 5)}` : "hoje";
  }
  const [yh, mh, dh] = hoje.split("-").map(Number);
  const [yv, mv, dv] = tarefa.vence_em.split("-").map(Number);
  const diffDays = Math.round(
    (Date.UTC(yv, mv - 1, dv) - Date.UTC(yh, mh - 1, dh)) / 86400000
  );
  if (diffDays === 1) return "amanhã";
  if (diffDays > 0 && diffDays <= 6) return `em ${diffDays} dias`;
  return formatBRT(`${tarefa.vence_em}T12:00:00-03:00`, "dd/MM");
}

function daysInStage(stageChangedAt: string | null | undefined): number | null {
  if (!stageChangedAt) return null;
  const t = new Date(stageChangedAt).getTime();
  if (Number.isNaN(t)) return null;
  return Math.floor((Date.now() - t) / 86400000);
}

function getInitials(nome: string): string {
  if (!nome) return "??";
  const parts = nome.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const CardMinimal = memo(function CardMinimal({
  lead,
  stage,
  corretorNome,
  herdadoDeNome,
  corretorAvatarUrl,
  parceiroNome,
  proximaTarefa,
  cadencia,
  negocioInfo,
  onClick,
  onDragStart,
  stages,
  onMoveLead,
  onTransferred,
}: CardMinimalProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  // Pré-carrega o lote do lead antes do drawer abrir (hover no desktop, clique sempre).
  const prefetchLead = () => prefetchLeadDetailData(queryClient, lead.id, user?.id);
  const [completingOpen, setCompletingOpen] = useState(false);
  const [completingBusy, setCompletingBusy] = useState(false);
  const [registrarOpen, setRegistrarOpen] = useState(false);
  // Quando setado, o RegistrarAtividadeModal abre em modo CONCLUSÃO de lembrete.
  const [concluindoLembreteId, setConcluindoLembreteId] = useState<string | null>(null);

  const status = useMemo(
    () => resolveStatus(proximaTarefa ?? null, stage?.tipo),
    [proximaTarefa?.vence_em, proximaTarefa?.hora_vencimento, stage?.tipo]
  );

  // Saúde por toque (Nova Gestão) — dirige a cor da borda do card.
  const saudeCard = useMemo(
    () =>
      leadSaude({
        ultimo_toque_at: lead.ultimo_toque_at,
        distribuido_em: lead.distribuido_em,
        aceito_em: lead.aceito_em,
        created_at: lead.created_at,
        stage_tipo: stage?.tipo,
        estagnacao_carencia_ate: lead.estagnacao_carencia_ate,
        tem_acao_futura: lead.tem_acao_futura,
      }),
    [lead.tem_acao_futura, lead.ultimo_toque_at, lead.distribuido_em, lead.aceito_em, lead.created_at, stage?.tipo, lead.estagnacao_carencia_ate]
  );

  // "última atividade · há Xd" — vocabulário universal (atividade, não toque).
  const atividadeInfo = useMemo(() => {
    const temAtividade = !!lead.ultimo_toque_at;
    const dias = diasSemToque({
      ultimo_toque_at: lead.ultimo_toque_at,
      distribuido_em: lead.distribuido_em,
      aceito_em: lead.aceito_em,
      created_at: lead.created_at,
    });
    let label: string;
    if (!temAtividade) label = "–";
    else if (dias === null || dias <= 0) label = "hoje";
    else if (dias === 1) label = "ontem";
    else label = `há ${dias}d`;
    return { temAtividade, label };
  }, [lead.ultimo_toque_at, lead.distribuido_em, lead.aceito_em, lead.created_at]);

  const actionType = useMemo(
    () => parseTaskActionType(proximaTarefa?.tipo),
    [proximaTarefa?.tipo]
  );

  const actionWhen = useMemo(
    () => formatTaskWhen(proximaTarefa ?? null),
    [proximaTarefa?.vence_em, proximaTarefa?.hora_vencimento]
  );

  // Título específico: tarefa criada por engine automático (qualificacao_*) OU
  // tarefa visita_auto (rótulo curto por subtipo — "Confirmar visita", etc).
  const visitaAutoTxt = useMemo(
    () => (proximaTarefa?.origem === "visita_auto" ? visitaAutoLabel(proximaTarefa?.subtipo) : null),
    [proximaTarefa?.origem, proximaTarefa?.subtipo]
  );
  const hasSpecificTitle = useMemo(() => {
    if (proximaTarefa?.origem?.startsWith("qualificacao_")) return true;
    if (visitaAutoTxt) return true;
    return false;
  }, [proximaTarefa?.origem, visitaAutoTxt]);

  const specificTitleText = useMemo(
    () => visitaAutoTxt ?? proximaTarefa?.titulo ?? "",
    [visitaAutoTxt, proximaTarefa?.titulo]
  );

  // fallback acessível: usado como title e leitura por SR
  const fullActionLabel = useMemo(
    () => (hasSpecificTitle ? specificTitleText : formatNextAction(proximaTarefa ?? null)),
    [hasSpecificTitle, specificTitleText, proximaTarefa?.tipo, proximaTarefa?.vence_em, proximaTarefa?.hora_vencimento]
  );

  // Linha da próxima tarefa — mesmos nomes/cores dos atalhos do topo.
  // Sinal separado da saúde: tarefa atrasada NÃO deixa o lead desatualizado.
  const tarefaLinha = useMemo(() => {
    if (!proximaTarefa) {
      if (stage?.tipo === "novo_lead") {
        return { estado: "sem" as const, texto: "Fazer o 1º contato", titulo: "Lead novo — faça o primeiro contato", cor: "text-amber-600 dark:text-amber-400" };
      }
      return { estado: "sem" as const, texto: "Sem próxima ação", titulo: "Defina a próxima tarefa deste lead", cor: "text-amber-600 dark:text-amber-400" };
    }
    const tituloCurto = (proximaTarefa.titulo || "").split(/\s[—–-]\s|:\s/)[0].trim();
    const nome = hasSpecificTitle ? specificTitleText : tituloCurto && tituloCurto.length <= 40 ? tituloCurto : ACTION_LABEL[actionType];
    const hoje = todayBRT();
    const v = proximaTarefa.vence_em;
    if (v && v < hoje) {
      return { estado: "atrasada" as const, texto: `Tarefa atrasada · ${nome}`, titulo: fullActionLabel, cor: "text-red-600 dark:text-red-400" };
    }
    if (v === hoje) {
      return { estado: "hoje" as const, texto: `Para hoje · ${nome}${proximaTarefa.hora_vencimento ? ` ${proximaTarefa.hora_vencimento.slice(0, 5)}` : ""}`, titulo: fullActionLabel, cor: "text-primary" };
    }
    return { estado: "futura" as const, texto: `Próxima: ${nome} · ${actionWhen}`, titulo: fullActionLabel, cor: "text-muted-foreground" };
  }, [proximaTarefa, stage?.tipo, hasSpecificTitle, specificTitleText, actionType, actionWhen, fullActionLabel]);
  const TarefaIcon = tarefaLinha.estado === "sem" ? AlertTriangle : tarefaLinha.estado === "atrasada" ? AlarmClock : tarefaLinha.estado === "hoje" ? Pin : CalendarClock;

  const empreendimento = useMemo(
    () => deduplicateEmp(lead.empreendimento || ""),
    [lead.empreendimento]
  );

  const telefoneFmt = useMemo(
    () => formatPhoneBR(lead.telefone || lead.telefone2 || ""),
    [lead.telefone, lead.telefone2]
  );

  const dias = useMemo(() => daysInStage(lead.stage_changed_at), [lead.stage_changed_at]);
  const diasLabel = dias == null || dias < 1 ? null : dias > 30 ? "30d+" : `${dias}d`;

  const menuEnabled = !!(stages && onMoveLead);
  const [isDragging, setIsDragging] = useState(false);

  const isAtrasada = status === "atrasada";
  // Nova Gestão: a cor de urgência é a BORDA (saúde por toque). A linha do
  // lembrete não grita vermelho — atrasado fica âmbar discreto.
  const ehLembrete = proximaTarefa?.tipo === "lembrete";
  const lineStrong = isAtrasada ? "text-amber-600 dark:text-amber-500" : "text-foreground";
  const lineMuted = isAtrasada ? "text-amber-600 dark:text-amber-500" : "text-muted-foreground";
  const tituloLembrete = (proximaTarefa?.titulo || "").split(" — ")[0].trim();
  const showActionLine = stage?.tipo !== "convertido" && stage?.tipo !== "descarte";
  // Atalho de check só aparece para tarefa vencendo hoje ou atrasada, e desde que tenhamos o id.
  const canQuickComplete =
    !!proximaTarefa?.id && (status === "atrasada" || status === "hoje");

  const parceiroPrimeiroNome = useMemo(() => {
    if (!parceiroNome) return "";
    return parceiroNome.trim().split(/\s+/)[0] || parceiroNome;
  }, [parceiroNome]);

  const substatus = useMemo(
    () => getLeadSubstatusBadge(lead.flag_status, stage?.tipo),
    [lead.flag_status, stage?.tipo]
  );

  // Badge da cadência "Sem Contato": Tn + semáforo (verde em dia / âmbar próximo / vermelho atrasado ou risco T6+)
  const cadenciaBadge = useMemo(() => {
    if (!cadencia) return null;
    const n = cadencia.tentativa;
    const prox = cadencia.proxima_em ? new Date(cadencia.proxima_em).getTime() : null;
    const now = Date.now();
    const atrasado = prox != null && prox < now;
    let tone = "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300";
    if (atrasado || n >= 6) tone = "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300";
    else if (n >= 3) tone = "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300";
    let when = "";
    if (prox != null) {
      const diffMin = Math.round((prox - now) / 60000);
      if (diffMin <= 0) when = "agora";
      else if (diffMin < 60) when = `${diffMin}min`;
      else if (diffMin < 1440) when = `${Math.round(diffMin / 60)}h`;
      else when = `${Math.round(diffMin / 1440)}d`;
    }
    return { label: `T${Math.min(7, n + 1)}`, when, tone, atrasado };
  }, [cadencia?.tentativa, cadencia?.proxima_em]);

  // Selo de negócio padronizado: "sub-status · VGV · imóvel"
  // (ex.: "📤 Proposta enviada · R$ 389 mil · Terrace"). Semáforo por aging na fase.
  const negocioBadge = useMemo(() => {
    if (!negocioInfo) return null;
    const vgvLabel = negocioInfo.vgv > 0 ? fmtMoney(negocioInfo.vgv, "short") : "";
    // Sub-status conforme a etapa do negócio (Em Negociação / Contrato).
    const flags = (lead.flag_status || {}) as Record<string, any>;
    const field = stage?.tipo === "contrato_gerado" ? "status_contrato" : "status_negociacao";
    const subRaw = flags[field];
    const subLabel = subRaw ? substatusValueLabel(field, subRaw) : "";
    const imovel = (empreendimento || "").split("·")[0]?.trim() || "";

    let aging: number | null = null;
    if (negocioInfo.fase_changed_at) {
      const diff = Math.floor((Date.now() - new Date(negocioInfo.fase_changed_at).getTime()) / 86400000);
      aging = diff >= 0 ? diff : null;
    }
    // Nada a mostrar se não há sub-status nem VGV.
    if (!subLabel && !vgvLabel) return null;
    const parts = [subLabel, vgvLabel, imovel].filter(Boolean);
    let tone: string;
    if (aging == null) tone = "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300";
    else if (aging > 7) tone = "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300";
    else if (aging >= 4) tone = "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300";
    else tone = "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300";
    return { text: parts.join(" · "), aging, tone };
  }, [negocioInfo?.vgv, negocioInfo?.fase_changed_at, lead.flag_status, stage?.tipo, empreendimento]);

  const handleOpen = () => {
    // Guard: never open lead drawer while task-completion popup is open.
    // Protects against React event bubbling from the Radix dialog portal into the card's onClick,
    // which was causing accidental stage moves when interacting with the completion popup.
    if (completingOpen || registrarOpen) return;
    prefetchLead();
    trackPipelineEvent("pipeline_card_clicked", {
      lead_id: lead.id,
      stage_id: lead.stage_id,
      corretor_id: lead.corretor_id,
      stage: stage?.tipo ?? stage?.nome,
      status,
    });
    onClick();
  };

  return (
    <div
      draggable
      role="button"
      tabIndex={0}
      aria-label={`Abrir lead ${lead.nome || "sem nome"}`}
      onDragStart={() => { setIsDragging(true); onDragStart(); }}
      onDragEnd={() => setIsDragging(false)}
      onMouseEnter={prefetchLead}
      onClick={handleOpen}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleOpen();
        }
      }}
      data-dragging={isDragging || undefined}
      className={[
        "group relative cursor-pointer rounded-2xl shadow-sm hover:shadow-md transition-[transform,box-shadow,border-color,opacity] duration-short ease-enter",
        "px-3.5 py-3 pl-4 hover:-translate-y-px active:scale-[0.985] active:shadow-sm motion-reduce:transition-none motion-reduce:active:scale-100",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
        parceiroNome
          ? "bg-purple-50/40 dark:bg-purple-950/20 border border-purple-300/70 dark:border-purple-700/60 ring-1 ring-purple-400/50 hover:border-purple-400"
          : "bg-card border border-border/60 hover:border-border",
        "before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:rounded-r",
        saudeCard === "terminal"
          ? stage?.tipo === "descarte" || stage?.tipo === "caiu"
            ? "before:bg-zinc-400 dark:before:bg-zinc-600"
            : "before:bg-sky-500"
          : SIDEBAR_BY_SAUDE[saudeCard] ?? "before:bg-amber-500",
        isDragging ? "opacity-60 scale-[0.98] shadow-lg cursor-grabbing" : "",
      ].join(" ")}
    >
      {/* Header: badges + nome + substatus · avatar do corretor + menu ··· */}
      <div className="flex items-start gap-1.5 min-w-0">
        <div className="flex-1 min-w-0">
          {/* Linha de badges: encolhe/quebra livremente, sem competir com o nome */}
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            {/* Temperatura (o corretor marca) — só de Qualificação pra frente:
                antes disso não houve contato, então marcar seria chute. */}
            {!["novo_lead", "sem_contato", "descarte", "caiu", "convertido", "venda"].includes(
              stage?.tipo ?? ""
            ) && <TemperaturaChip leadId={lead.id} value={lead.temperatura} />}
            {seloNovaCompra(lead.flag_status, stage?.tipo) && (
              <span className="shrink-0 inline-flex items-center rounded-full bg-primary/10 px-1.5 py-px text-[11px] font-semibold text-primary" title="Cliente já comprou e está em outra negociação">
                🔁 Nova compra
              </span>
            )}
            {stage?.tipo === "novo_lead" && (
              <span className="shrink-0 inline-block bg-[#4F46E5] text-white text-[11px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider">
                Novo
              </span>
            )}
            {/* Parceria vira chip compacto ao lado do nome (linha do nome), não mais banner cheio. */}
            {cadenciaBadge && (
              <span
                className={`shrink-0 inline-flex items-center gap-0.5 rounded-full px-1.5 py-px text-[11px] font-bold tabular-nums ${cadenciaBadge.tone}`}
                title={`Cadência Sem Contato — próxima ${cadenciaBadge.label}${cadenciaBadge.when ? ` em ${cadenciaBadge.when}` : ""}`}
              >
                📲 {cadenciaBadge.label}{cadenciaBadge.when ? ` · ${cadenciaBadge.when}` : ""}
              </span>
            )}
            {substatus && (
              <span className={`shrink-0 ${substatus.className} !text-[11px]`}>
                {substatus.label}
              </span>
            )}
            {stage?.tipo === "pos_visita" && <SituacaoDesatualizada flags={lead.flag_status} ultimoContato={lead.ultimo_toque_at} />}
          </div>
          {/* Nome do lead + chip compacto de parceria (mesma linha) */}
          <div className="mt-0.5 flex items-center gap-1.5 min-w-0">
            <span className="flex-1 min-w-0 text-[14px] font-semibold text-foreground tracking-tight leading-tight truncate">
              {lead.nome || "Sem nome"}
            </span>
            {parceiroNome && (
              <span
                className="shrink-0 inline-flex items-center gap-0.5 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-200 px-1.5 py-px text-[11px] font-semibold"
                title={`Parceria com ${parceiroNome}`}
              >
                <Handshake className="h-2.5 w-2.5" />
                c/ {parceiroPrimeiroNome}
              </span>
            )}
          </div>
          {empreendimento && (
            <div className="text-[11px] text-muted-foreground truncate mt-0.5" title={empreendimento}>
              {resumirInteresseDeclarado(empreendimento)}
            </div>
          )}
          {herdadoDeNome && (
            <div
              className="inline-flex items-center mt-1 rounded-full border border-warning/40 bg-warning/10 px-1.5 py-px text-[11px] font-semibold text-warning"
              title={`Lead herdado de ${herdadoDeNome} (corretor inativado). Abra o lead para decidir.`}
            >
              Era de {herdadoDeNome.split(" ")[0]} · decidir
            </div>
          )}
          {negocioBadge && (
            <div
              className={`inline-flex items-center gap-1 mt-1 rounded-full px-1.5 py-px text-[11px] font-semibold ${negocioBadge.tone}`}
              title={`Negócio · ${negocioBadge.text}${negocioBadge.aging != null ? ` · ${negocioBadge.aging}d na fase` : ""}`}
            >
              ◆ {negocioBadge.text}
              {negocioBadge.aging != null ? ` · ${negocioBadge.aging}d` : ""}
            </div>
          )}
        </div>



        {/* Menu ··· */}
        {menuEnabled && stages && onMoveLead && (
          <div className="shrink-0">
            <CardOverflowMenu
              lead={lead}
              stages={stages ?? []}
              onMoveLead={onMoveLead}
              onOpenDetail={onClick}
              onTransferred={onTransferred}
              onRegistrarAtividade={() => setRegistrarOpen(true)}
            />
          </div>
        )}
      </div>


      {/* Telefone com ícone discreto */}
      {telefoneFmt && (
        <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-foreground/80 min-w-0">
          <Phone className="h-3 w-3 shrink-0 text-muted-foreground/70" />
          <span className="truncate">{telefoneFmt}</span>
        </div>
      )}

      {showActionLine && (
        <>
          {/* Divisor sutil */}
          <div className="mt-2 border-t border-border/40" />

          {/* Base: última atividade + ⚡ registrar. Saúde fica na borda. */}
          <div className="mt-2 flex items-center gap-1.5 min-w-0">
            <span className="flex-1 min-w-0 truncate text-[11.5px] text-muted-foreground">
              última atividade · <span className="font-medium text-foreground/80">{atividadeInfo.label}</span>
            </span>
            {atividadeInfo.temAtividade ? (
              <button
                type="button"
                aria-label="Registrar atividade"
                title="Registrar atividade"
                onClick={(e) => {
                  e.stopPropagation();
                  // ⚡ = registrar atividade. Se há lembrete pendente, abre em modo
                  // conclusão (registra + conclui sem fricção).
                  if (proximaTarefa?.tipo === "lembrete" && proximaTarefa.id) {
                    setConcluindoLembreteId(proximaTarefa.id);
                  }
                  setRegistrarOpen(true);
                }}
                className="shrink-0 inline-flex items-center justify-center h-5 w-5 rounded-full bg-primary text-primary-foreground shadow-sm transition-opacity hover:bg-primary/90 opacity-0 group-hover:opacity-100 focus:opacity-100 max-md:opacity-100"
              >
                <Zap className="h-3 w-3" strokeWidth={2.6} />
              </button>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (proximaTarefa?.tipo === "lembrete" && proximaTarefa.id) {
                    setConcluindoLembreteId(proximaTarefa.id);
                  }
                  setRegistrarOpen(true);
                }}
                className="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                title="Registrar atividade"
              >
                <Zap className="h-3 w-3" strokeWidth={2.6} /> registrar
              </button>
            )}
          </div>
        </>
      )}

      {/* Rodapé: dono do lead (corretor) — nome sempre visível.
          Parceria agora aparece só como chip compacto ao lado do nome. */}
      {corretorNome && (
        <div className="mt-1.5 pt-1.5 border-t border-border/40 flex items-center gap-1.5 min-w-0">
          {corretorAvatarUrl ? (
            <img
              src={corretorAvatarUrl}
              alt={corretorNome}
              className="w-[18px] h-[18px] rounded-full object-cover shrink-0"
              loading="lazy"
            />
          ) : (
            <div className="w-[18px] h-[18px] rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold text-[11px] shrink-0">
              {getInitials(corretorNome)}
            </div>
          )}
          <span className="truncate text-[11px] font-medium text-foreground/80">
            {corretorNome}
          </span>
        </div>
      )}

      {canQuickComplete && (
        <TaskCompletionDialog
          open={completingOpen}
          onOpenChange={(v) => { if (!completingBusy) setCompletingOpen(v); }}
          tarefaTitulo={proximaTarefa?.titulo || "Tarefa"}
          tarefaOrigem={proximaTarefa?.origem ?? null}
          tarefaId={proximaTarefa?.id ?? null}
          tarefaSubtipo={(proximaTarefa as { subtipo?: string | null } | null)?.subtipo ?? null}
          tarefaTipo={proximaTarefa?.tipo ?? null}


          leadNome={lead.nome || undefined}
          leadId={lead.id}
          currentStageId={lead.stage_id}
          context="lead"
          onConfirm={async (payload: CompletionPayload) => {
            if (!user || !proximaTarefa?.id) return;
            setCompletingBusy(true);
            try {
              const { toast: msg } = await completeLeadTask({
                tarefaId: proximaTarefa.id,
                tarefaTitulo: proximaTarefa.titulo || "Tarefa",
                leadId: lead.id,
                leadNome: lead.nome,
                userId: user.id,
                payload,
                tarefaTipo: proximaTarefa.tipo ?? null,
              });
              toast.success(msg);
              setCompletingOpen(false);
              invalidateTaskQueries(queryClient, lead.id);
            } catch (err) {
              const m = err instanceof Error ? err.message : "Erro ao concluir tarefa";
              toast.error("Não foi possível concluir: " + m);
            } finally {
              setCompletingBusy(false);
            }
          }}
        />
      )}

      {registrarOpen && (
        <div data-no-card-click onClick={(e) => e.stopPropagation()}>
          <RegistrarAtividadeModal
            lead={{ id: lead.id, nome: lead.nome }}
            concluirTarefaId={concluindoLembreteId}
            onClose={() => { setRegistrarOpen(false); setConcluindoLembreteId(null); }}
            onSaved={() => invalidateTaskQueries(queryClient, lead.id)}
          />
        </div>
      )}

    </div>
  );
});

export default CardMinimal;
