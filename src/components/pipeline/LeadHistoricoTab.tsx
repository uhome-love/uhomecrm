import RegistroRapido, { type TipoRegistro } from "./drawer/RegistroRapido";
import { ocultarLinhasMessage } from "@/lib/formRespostasOcultas";
import { buracosSemRegistro, CLASSE_TOM, descricaoLegivel, direcaoEtapa, ehResultadoDeVisita, iconeDoMarco, tituloMudancaEtapa, valorCurto } from "@/lib/timelineNarrativa";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Plus, Send, StickyNote, ArrowRight, CheckCircle2,
  PhoneCall, MessageSquare, Video, MapPin, FileText, Clock, ClipboardList,
  Building2, Share2, Search as SearchIcon, Trash2, Megaphone, Repeat, AlertTriangle, Check as CheckIcon, Flame } from "lucide-react";
import DrawerLiaConversaTab from "./DrawerLiaConversaTab";

import { parseDateTimeSafe } from "@/lib/utils";
import { todayBRT, dateToBRT } from "@/lib/utils";
import { formatBRT } from "@/lib/brtTime";
import { supabase } from "@/integrations/supabase/client";
import { useProfileNames } from "@/hooks/useProfileNames";
import { toast } from "sonner";
import type { PipelineAtividade, PipelineAnotacao, PipelineTarefa, PipelineHistorico } from "@/hooks/usePipelineLeadData";
import type { PipelineStage, PipelineLead } from "@/hooks/usePipeline";
import { useLeadImoveisEvents, type LeadImovelEvent } from "@/hooks/useLeadImoveisEvents";
import DrawerTimelineGroup from "./drawer/DrawerTimelineGroup";
import { Skeleton } from "@/components/ui/skeleton";

const ATIVIDADE_BUTTONS = [
  { value: "ligacao", label: "Ligou", emoji: "📞" },
  { value: "whatsapp", label: "WhatsApp", emoji: "💬" },
  { value: "email", label: "Email", emoji: "✉️" },
  { value: "visita", label: "Visita", emoji: "🏠" },
  { value: "proposta", label: "Proposta", emoji: "📄" },
  { value: "reuniao", label: "Reunião", emoji: "📋" },
  { value: "nao_atendeu", label: "Não atendeu", emoji: "❌" },
];

const RESULTADO_OPTIONS = [
  { value: "positivo", label: "Positivo", emoji: "✅" },
  { value: "neutro", label: "Neutro", emoji: "⏳" },
  { value: "negativo", label: "Negativo", emoji: "❌" },
];

interface Props {
  leadId: string;
  lead: PipelineLead;
  stages: PipelineStage[];
  atividades: PipelineAtividade[];
  anotacoes: PipelineAnotacao[];
  tarefas: PipelineTarefa[];
  historico: PipelineHistorico[];
  /** Eventos de visita — vêm no mesmo lote de usePipelineLeadData (sem onda extra). */
  visitaEventos?: any[];
  /** Existe conversa da LIA linkada — idem, vem do lote único. */
  temLiaConversa?: boolean;
  /** Carregando o lote do lead: mostra esqueleto em vez de vazio. */
  loading?: boolean;
  onAddAtividade: (data: Partial<PipelineAtividade>) => Promise<void>;
  onAddAnotacao: (conteudo: string) => Promise<void>;
  onToggleFixar: (id: string, fixada: boolean) => Promise<void>;
  onAddTarefa: (data: Partial<PipelineTarefa>) => Promise<void | boolean>;
  onReload: () => void;
  onNextAction?: () => void;
  /** Registro rápido do topo: abre o formulário de registro que já existe, preenchido. */
  onRegistrar?: (d: { tipo: TipoRegistro | null; texto: string }) => void;
}

const ATIVIDADE_TIPOS: Record<string, { label: string; icon: any; color?: string }> = {
  ligacao: { label: "📞 Ligação", icon: PhoneCall },
  whatsapp: { label: "💬 WhatsApp", icon: MessageSquare },
  followup: { label: "📨 Follow-up", icon: Send },
  reuniao: { label: "🤝 Reunião", icon: Video },
  visita: { label: "🏠 Visita", icon: MapPin },
  proposta: { label: "📄 Proposta", icon: FileText },
  retorno: { label: "🔁 Retorno", icon: Clock },
  pendencia_doc: { label: "📋 Pendência doc", icon: ClipboardList },
  email: { label: "✉️ Email", icon: Send },
  nao_atendeu: { label: "❌ Não atendeu", icon: PhoneCall },
  entrada: { label: "🟢 Lead entrou", icon: Plus },
  campanha_atrio: { label: "📣 Reengajamento Átrio", icon: Megaphone, color: "bg-violet-100 text-violet-700" },
  contato: { label: "☎️ Contato", icon: PhoneCall },
  mensagem: { label: "💬 Mensagem", icon: MessageSquare },
};

interface TimelineItem {
  title: string;
  description?: string;
  date: string;
  icon: any;
  color: string;
  autor?: string;
  mesmaEtapa?: boolean;
  badge?: { label: string; tone: "success" | "danger" | "neutral" | "warning" };
  sourceType?: "atividade" | "historico" | "tarefa" | "imovel_event" | "anotacao" | "system";
  sourceId?: string;
  /** Mudança de etapa: dados separados para "Voltou/Avançou para X". */
  etapa?: { deId?: string | null; paraId?: string | null; de?: string; para?: string; observacao?: string | null };
}

function firstName(nome?: string | null): string | undefined {
  if (!nome) return undefined;
  return nome.trim().split(/\s+/)[0] || undefined;
}

// Visita: separa "23/10/2026 · 11:00 · Imóvel: X · Resultado: Y · Temperatura: Z · obs".
const MESES_CURTOS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const semEmoji = (t: string) => t.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "").replace(/\s{2,}/g, " ").trim();
function horaBRT(iso: string): string {
  return new Date(iso).toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" });
}
export function diaHoraCurtoBRT(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "?";
  const pt = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "numeric" }).formatToParts(d);
  const dia = pt.find((x) => x.type === "day")?.value ?? "";
  const mes = Number(pt.find((x) => x.type === "month")?.value ?? "1");
  return `${dia} ${MESES_CURTOS[mes - 1] ?? ""}, ${horaBRT(iso)}`;
}
type SentidoResultado = "positivo" | "neutro" | "negativo";
/** Só exibição: cor do resultado da visita pelo sentido. */
export function sentidoResultado(r: string): SentidoResultado {
  const t = r.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (/nao gostou|sem interesse|desistiu|nao tem interesse/.test(t)) return "negativo";
  if (/quer proposta|proposta|visitar de novo|nova visita|continuar visitando|gostou/.test(t)) return "positivo";
  return "neutro";
}
const CLASSE_RESULTADO: Record<SentidoResultado, string> = {
  positivo: "bg-success-500/15 text-success-700 dark:text-success-500",
  neutro: "bg-muted text-foreground/80",
  negativo: "bg-danger-500/10 text-danger-700 dark:text-danger-500",
};
export function partesDaVisita(desc?: string | null) {
  if (!desc) return null;
  const r: { dia?: string; hora?: string; imovel?: string; resultado?: string; temperatura?: string; obs: string[] } = { obs: [] };
  for (const bruto of desc.split(" · ")) {
    const p = semEmoji(bruto);
    if (!p) continue;
    const d = p.match(/^(\d{2})\/(\d{2})\/\d{4}$/);
    if (d) { r.dia = `${d[1]} ${MESES_CURTOS[Number(d[2]) - 1] ?? ""}`.trim(); continue; }
    if (/^\d{1,2}:\d{2}$/.test(p)) { r.hora = p; continue; }
    const kv = p.match(/^(Imóvel|Resultado|Temperatura):\s*(.+)$/i);
    if (kv) {
      const k = kv[1].toLowerCase();
      if (k === "imóvel") r.imovel = kv[2]; else if (k === "resultado") r.resultado = kv[2]; else r.temperatura = kv[2];
      continue;
    }
    r.obs.push(p);
  }
  return r.dia || r.hora || r.imovel || r.resultado ? r : null;
}

// Resultados crus → etiquetas legíveis (ordem importa: específicos primeiro)
const RESULTADO_LABELS: Record<string, { label: string; tone: "success" | "danger" | "neutral" | "warning" }> = {
  nao_atendeu: { label: "Não atendeu", tone: "danger" },
  "não atendeu": { label: "Não atendeu", tone: "danger" },
  caixa_postal: { label: "Caixa postal", tone: "warning" },
  numero_errado: { label: "Número errado", tone: "danger" },
  sem_interesse: { label: "Sem interesse", tone: "danger" },
  agendou_proximo: { label: "Agendou retorno", tone: "success" },
  positivo: { label: "Positivo", tone: "success" },
  negativo: { label: "Negativo", tone: "danger" },
  neutro: { label: "Neutro", tone: "neutral" },
  ocupado: { label: "Ocupado", tone: "warning" },
  atendeu: { label: "Atendeu", tone: "success" },
};

// Resultado é sempre o trecho após o último " — " no título da atividade
function resultadoDoTitulo(titulo?: string | null): { key: string; meta: { label: string; tone: "success" | "danger" | "neutral" | "warning" } } | null {
  if (!titulo || !titulo.includes(" — ")) return null;
  const raw = titulo.split(" — ").pop()!.trim().toLowerCase();
  for (const key of Object.keys(RESULTADO_LABELS)) {
    if (raw === key || raw.includes(key)) return { key, meta: RESULTADO_LABELS[key] };
  }
  return null;
}

// Remove o nome completo do lead, datas soltas e resultados crus do texto
function limparTexto(texto: string | null | undefined, leadNome?: string | null, resultKey?: string): string {
  let out = (texto || "").trim();
  if (!out) return "";
  const nome = leadNome?.trim();
  if (nome) {
    out = out.split(nome).join(" ");
    const fn = nome.split(/\s+/)[0];
    if (fn && fn.length > 2) out = out.replace(new RegExp(`\\b${fn}\\b`, "g"), " ");
  }
  if (resultKey) out = out.replace(new RegExp(resultKey, "gi"), " ");
  out = out.replace(/resultado:\s*/gi, " ");
  out = out.replace(/·\s*\d{1,2}\/\d{1,2}(\/\d{2,4})?/g, " ");
  out = out.replace(/\s{2,}/g, " ").trim();
  out = out.replace(/^[\s—•·:;-]+/, "").replace(/[\s—•·:;-]+$/, "").trim();
  return out;
}


const IMOVEL_EVENT_META: Record<string, { label: string; icon: any; color: string }> = {
  search_performed: { label: "🔍 Busca de imóveis", icon: SearchIcon, color: "bg-violet-100 text-violet-600" },
  vitrine_created: { label: "🏠 Vitrine criada", icon: Building2, color: "bg-primary/10 text-primary" },
  vitrine_sent: { label: "📤 Vitrine enviada", icon: Share2, color: "bg-green-100 text-green-600" },
  property_previewed: { label: "👁️ Imóvel visualizado", icon: Building2, color: "bg-blue-100 text-blue-600" },
  property_favorited: { label: "❤️ Imóvel favoritado", icon: Building2, color: "bg-rose-100 text-rose-600" },
  whatsapp_clicked: { label: "💬 WhatsApp clicado", icon: MessageSquare, color: "bg-green-100 text-green-600" },
};

export function getOrigemLabel(origem: string | null | undefined): { emoji: string; label: string } | null {
  if (!origem) return null;
  const o = origem.toLowerCase();
  if (o.includes("meta") || o.includes("facebook")) return { emoji: "📱", label: "Meta Ads" };
  if (o.includes("tiktok")) return { emoji: "🎵", label: "TikTok Ads" };
  if (o.includes("google")) return { emoji: "🔍", label: "Google Ads" };
  if (o.includes("sms") || o.includes("brevo")) return { emoji: "📲", label: "SMS Brevo" };
  if (o.includes("email")) return { emoji: "✉️", label: "Email Marketing" };
  if (o.includes("site") || o.includes("uhome")) return { emoji: "🌐", label: "Site" };
  if (o.includes("indicacao") || o.includes("indicação")) return { emoji: "🤝", label: "Indicação" };
  if (o.includes("jetimob")) return { emoji: "🏢", label: "Jetimob" };
  if (o.includes("imovelweb")) return { emoji: "🏠", label: "ImovelWeb" };
  return { emoji: "📍", label: origem };
}

function LeadOrigemInfo({ lead }: { lead: PipelineLead }) {
  const origemInfo = getOrigemLabel(lead.origem);
  const campanha = lead.campanha || lead.formulario;
  
  if (!origemInfo && !campanha) return null;
  
  const parts: string[] = [];
  if (origemInfo) parts.push(`${origemInfo.emoji} ${origemInfo.label}`);
  if (campanha) parts.push(`📋 ${campanha}`);
  if (lead.plataforma && !parts[0]?.includes(lead.plataforma)) parts.push(`via ${lead.plataforma}`);
  
  return (
    <p className="text-xs text-muted-foreground mt-0.5">
      {parts.join(" • ")}
    </p>
  );
}

function buildTimeline(historico: PipelineHistorico[], atividades: PipelineAtividade[], tarefas: PipelineTarefa[], stages: PipelineStage[], lead: PipelineLead, imovelEvents?: LeadImovelEvent[], anotacoes?: PipelineAnotacao[], nomesPorId?: Record<string, string>): TimelineItem[] {
  const items: TimelineItem[] = [];
  const nome = (id?: string | null) => (id && nomesPorId?.[id]) ? firstName(nomesPorId[id]) : undefined;

  for (const h of historico) {
    const from = stages.find(s => s.id === h.stage_anterior_id);
    const to = stages.find(s => s.id === h.stage_novo_id);
    // Progressão de cadência (mesma etapa, sem movimentação real) → não exibir "Movido para…"
    const mesmaEtapa = h.stage_anterior_id && h.stage_novo_id && h.stage_anterior_id === h.stage_novo_id;
    if (mesmaEtapa) {
      items.push({
        title: h.observacao || "Cadência atualizada",
        date: h.created_at,
        icon: Repeat,
        color: "bg-muted text-muted-foreground",
        autor: "Automático",
        mesmaEtapa: true,
        sourceType: "historico",
        sourceId: h.id,
      });
      continue;
    }
    items.push({
      title: to?.nome ? `Movido para ${to.nome}` : (h.observacao || "Etapa atualizada"),
      description: from ? `De: ${from.nome}${h.observacao && to?.nome ? ` • ${h.observacao}` : ""}` : (to?.nome ? h.observacao || undefined : undefined),
      date: h.created_at,
      icon: ArrowRight,
      color: "bg-primary/10 text-primary",
      autor: nome(h.movido_por),
      sourceType: "historico",
      sourceId: h.id,
      etapa: { deId: h.stage_anterior_id, paraId: h.stage_novo_id, de: from?.nome, para: to?.nome, observacao: h.observacao },
    });
  }

  for (const a of atividades) {
    const info = ATIVIDADE_TIPOS[a.tipo];
    const isEntrada = a.tipo === "entrada";

    if (isEntrada) {
      items.push({
        title: a.titulo || info?.label || "Lead entrou",
        description: a.descricao || undefined,
        date: a.created_at,
        icon: info?.icon || Plus,
        color: info?.color || "bg-emerald-100 text-emerald-600",
        sourceType: "atividade",
        sourceId: a.id,
      });
      continue;
    }

    // Eventos já padronizados (visita / substatus / etapa): exibir título e
    // descrição exatamente como gravados — sem "limpeza" que embaralha o texto.
    if (["visita", "sistema", "mudanca_etapa"].includes(a.tipo)) {
      const iconMap: Record<string, any> = { visita: MapPin, sistema: ArrowRight, mudanca_etapa: ArrowRight };
      const colorMap: Record<string, string> = {
        visita: "bg-sky-100 text-sky-600",
        sistema: "bg-violet-100 text-violet-600",
        mudanca_etapa: "bg-primary/10 text-primary",
      };
      items.push({
        title: a.titulo || "Evento",
        description: a.descricao || undefined,
        date: a.created_at,
        icon: iconMap[a.tipo] || FileText,
        color: colorMap[a.tipo] || "bg-muted text-muted-foreground",
        autor: nome(a.created_by),
        sourceType: "atividade",
        sourceId: a.id,
      });
      continue;
    }

    const res = resultadoDoTitulo(a.titulo);
    const labelText = info?.label || a.tipo;
    // Título sem o trecho de resultado (após " — "), sem nome do lead e sem data solta
    const core = limparTexto((a.titulo || "").split(" — ")[0], lead.nome, res?.key);
    const labelPlain = (info?.label || "").replace(/^[^\s]+\s*/, "").trim().toLowerCase();
    const coreLow = core.toLowerCase();
    // Palavras que apenas repetem o canal — não agregam ao título
    const canalSinonimos = ["whatsapp", "ligar", "ligação", "ligacao", "e-mail", "email", "mensagem", "contato", "ligacão"];
    const redundante = !core || coreLow === labelPlain || canalSinonimos.includes(coreLow);
    const title = redundante ? labelText : `${labelText} · ${core}`;
    // Descrição: só observação real (ignora "Resultado: x")
    const rawDesc = a.descricao && !/^resultado:/i.test(a.descricao.trim()) ? a.descricao : null;
    const desc = limparTexto(rawDesc, lead.nome, res?.key) || undefined;

    // "WhatsApp enviado" sem observação = só o corretor copiou um template
    // (traço, não conversa). Vai pro andaime (Sistema), não polui a Narrativa.
    const ehWhatsappAuto = a.tipo === "whatsapp" && (a.titulo || "").trim() === "WhatsApp enviado" && !desc;

    items.push({
      title,
      description: desc,
      date: a.created_at,
      icon: info?.icon || PhoneCall,
      color: info?.color || (a.status === "concluida" ? "bg-green-100 text-green-600" : "bg-blue-100 text-blue-600"),
      autor: nome(a.created_by),
      badge: res?.meta,
      sourceType: ehWhatsappAuto || a.tipo === "nurturing_sequencia" ? "system" : "atividade",
      sourceId: a.id,
    });
  }

  // Mapa de subtipo → rótulo legível para tarefas visita_auto (mesmo dicionário
  // usado no card do Kanban). Mantém histórico consistente com a UI.
  const VISITA_AUTO_LBL: Record<string, string> = {
    confirmar_visita: "Confirmar visita",
    atualizar_visita: "Atualizar agenda",
    agendar_visita: "Agendar visita",
    reagendar_visita: "Remarcar visita",
    pegar_feedback: "Alinhar pós-visita",
    decidir_descarte_visita: "Decidir descarte",
    definir_sequencia: "Definir próxima ação",
  };

  const fmtVence = (v: string | null, h: string | null): string | null => {
    if (!v) return null;
    const [y, m, d] = v.split("-").map(Number);
    if (!y || !m || !d) return null;
    const dd = String(d).padStart(2, "0");
    const mm = String(m).padStart(2, "0");
    const hora = h ? ` ${h.slice(0, 5)}` : "";
    return `${dd}/${mm}${hora}`;
  };

  const isAutomacao = (origem?: string | null): boolean => {
    if (!origem) return false;
    return (
      origem === "visita_auto" ||
      origem === "sistema" ||
      origem.startsWith("qualificacao_") ||
      origem.startsWith("auto_")
    );
  };

  for (const t of tarefas) {
    // Rótulo canônico da tarefa: para visita_auto usamos o subtipo mapeado;
    // para as demais mantemos o título limpo.
    const visitaLbl = t.origem === "visita_auto" ? VISITA_AUTO_LBL[t.subtipo || ""] : null;
    const tTitulo = visitaLbl || limparTexto(t.titulo, lead.nome) || t.titulo || "Tarefa";
    const origemBadge: { label: string; tone: "success" | "danger" | "neutral" | "warning" } | undefined =
      isAutomacao(t.origem) ? { label: "🤖 Automação", tone: "neutral" } : undefined;
    const vence = fmtVence(t.vence_em, t.hora_vencimento);

    // Tarefa criada (qual ação, quando vence, origem)
    if (t.created_at) {
      const partsDesc: string[] = [];
      if (vence) partsDesc.push(`Prazo: ${vence}`);
      if (!origemBadge) partsDesc.push("Manual");
      items.push({
        title: `Tarefa criada: ${tTitulo}`,
        description: partsDesc.length ? partsDesc.join(" · ") : undefined,
        date: t.created_at,
        icon: Plus,
        color: "bg-primary/10 text-primary",
        autor: nome(t.created_by),
        badge: origemBadge,
        sourceType: "tarefa",
        sourceId: `${t.id}-criada`,
      });
    }
    // Tarefa concluída (feedback)
    if (t.status === "concluida" && t.concluida_em) {
      const feedback = limparTexto(t.descricao, lead.nome) || undefined;
      items.push({
        title: `Tarefa concluída: ${tTitulo}`,
        description: feedback,
        date: t.concluida_em,
        icon: CheckCircle2,
        color: "bg-success/10 text-success",
        autor: nome(t.created_by),
        sourceType: "tarefa",
        sourceId: t.id,
      });
    }
    // Tarefa cancelada (ex: sistema cancela ao mover de etapa / reconciliação)
    if (t.status === "cancelada") {
      items.push({
        title: `Tarefa cancelada: ${tTitulo}`,
        description: limparTexto(t.descricao, lead.nome) || undefined,
        date: t.concluida_em || t.created_at,
        icon: Trash2,
        color: "bg-muted text-muted-foreground",
        autor: nome(t.created_by),
        badge: origemBadge,
        sourceType: "tarefa",
        sourceId: `${t.id}-cancelada`,
      });
    }
  }



  // Lead-imóvel events
  if (imovelEvents) {
    for (const ev of imovelEvents) {
      const meta = IMOVEL_EVENT_META[ev.event_type] || { label: ev.event_type, icon: Building2, color: "bg-muted text-muted-foreground" };
      const desc = ev.search_query
        ? `Busca: "${ev.search_query}"`
        : ev.imovel_codigo
          ? `Imóvel: ${ev.imovel_codigo}`
          : undefined;
      items.push({
        title: meta.label,
        description: desc,
        date: ev.created_at,
        icon: meta.icon,
        color: meta.color,
      });
    }
  }

  // Anotações na timeline
  if (anotacoes) {
    for (const nota of anotacoes) {
      items.push({
        title: `📝 Nota de ${nota.autor_nome || "Usuário"}`,
        description: nota.conteudo,
        date: nota.created_at,
        icon: StickyNote,
        color: nota.fixada ? "bg-amber-100 text-amber-600" : "bg-muted text-muted-foreground",
        sourceType: "anotacao",
        sourceId: nota.id,
      });
    }
  }

  if (lead.aceito_em) {
    const aceitoPor = nome((lead as any).corretor_id);
    items.push({ title: "✅ Lead aceito", description: aceitoPor ? `Responsável: ${aceitoPor}` : undefined, date: lead.aceito_em, icon: CheckCircle2, color: "bg-emerald-100 text-emerald-600", sourceType: "system" });
  }
  if (lead.distribuido_em) {
    const paraNome = nome((lead as any).corretor_id);
    const deNome = nome((lead as any).corretor_anterior_id);
    const partes: string[] = [];
    if (deNome) partes.push(`De: ${deNome}`);
    if (paraNome) partes.push(`Para: ${paraNome}`);
    items.push({
      title: paraNome ? `🔄 Lead distribuído → ${paraNome}` : "🔄 Lead distribuído",
      description: partes.length ? partes.join(" • ") : undefined,
      date: lead.distribuido_em,
      icon: ArrowRight,
      color: "bg-blue-100 text-blue-600",
      sourceType: "system",
    });
  }


  items.sort((a, b) => (parseDateTimeSafe(b.date)?.getTime() ?? 0) - (parseDateTimeSafe(a.date)?.getTime() ?? 0));
  return items;
}

// ── Classifica cada evento como NARRATIVA (a história do lead) ou SISTEMA (andaime).
// Narrativa: entrou, contatos reais, anotações, mudanças de etapa, visita realizada.
// Sistema: tarefas/lembretes, cadências automáticas, aceito/distribuído, sub-eventos de visita.
function categoriaDe(item: TimelineItem): "narrativa" | "sistema" {
  if (item.sourceType === "tarefa") return "sistema";
  if (item.sourceType === "system" && item.title === "Visita remarcada") return "narrativa";
  if (item.sourceType === "system") return "sistema";
  if (item.badge?.label === "🤖 Automação") return "sistema";
  if (item.sourceType === "historico" && item.mesmaEtapa) return "sistema";
  if (item.sourceType === "historico" && /cad[êe]ncia/i.test(item.title)) return "sistema";
  // Registros automáticos do robô de pontuação (WhatsApp) não são marco da jornada.
  if (/nurturing_sequencia|Evento: whatsapp_respondeu|Sugestão IA para abordagem|respondeu via whatsapp|Cliente respondeu no WhatsApp/i.test(`${item.title || ""}`)) return "sistema";
  return "narrativa";
}

/** Exibição: junta observações sem repetir o mesmo trecho. */
function obsSemRepeticao(obs: string[]): string {
  const norm = (x: string) => x.trim().replace(/\s+/g, " ").toLowerCase();
  const out: string[] = [];
  for (const o of obs) {
    let t = o.trim();
    const n = norm(t);
    const meio = Math.floor(n.length / 2);
    if (n.length > 20 && n.length % 2 === 0 && n.slice(0, meio) === n.slice(meio)) t = t.slice(0, meio).trim();
    if (!t || out.some((x) => norm(x).includes(norm(t)))) continue;
    for (let i = out.length - 1; i >= 0; i--) if (norm(t).includes(norm(out[i]))) out.splice(i, 1);
    out.push(t);
  }
  return out.join(" · ");
}

export default function LeadHistoricoTab({ leadId, lead, stages, atividades, anotacoes, tarefas, historico, visitaEventos = [], temLiaConversa = false, loading = false, onAddAtividade, onAddAnotacao, onToggleFixar, onAddTarefa, onReload, onNextAction, onRegistrar }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [tipo, setTipo] = useState("ligacao");
  const [resultado, setResultado] = useState("neutro");
  const [descricao, setDescricao] = useState("");
  const [followUp, setFollowUp] = useState<"none" | "amanha" | "custom">("none");
  const [followUpDate, setFollowUpDate] = useState("");
  const [novoHistoricoOpen, setNovoHistoricoOpen] = useState(false);
  const [novaNota, setNovaNota] = useState("");
  const [savingNota, setSavingNota] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TimelineItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { data: imovelEvents } = useLeadImoveisEvents(leadId);
  // Mapa de nomes vem do cache global (carregado 1x por sessão) — sem onda 2 por lead.
  const nomesPorId = useProfileNames();



  const VISITA_EVENT_META: Record<string, { title: string; icon: any; color: string; tone?: "success" | "danger" | "neutral" | "warning" }> = {
    criada: { title: "Visita agendada", icon: MapPin, color: "text-primary", tone: "neutral" },
    status_alterado: { title: "Visita — status alterado", icon: Repeat, color: "text-primary" },
    resultado_registrado: { title: "Resultado da visita registrado", icon: CheckCircle2, color: "text-success-500" },
    data_alterada: { title: "Visita remarcada", icon: MapPin, color: "text-primary" },
  };
  const STATUS_LABEL: Record<string, string> = {
    marcada: "Marcada", confirmada: "Confirmada", reagendada: "Reagendada",
    realizada: "Realizada", no_show: "Não compareceu", cancelada: "Cancelada",
  };

  // Memoizado: buildTimeline é O(n) com regex por item; sem isso rodava a cada render
  // e anulava toda a memoização da timeline abaixo.
  const timelineBase = useMemo(
    () => buildTimeline(historico, atividades, tarefas, stages, lead, imovelEvents, anotacoes, nomesPorId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [historico, atividades, tarefas, stages, lead.id, lead.nome, (lead as any).aceito_em, (lead as any).distribuido_em, imovelEvents, anotacoes, nomesPorId]
  );
  const timeline = useMemo<TimelineItem[]>(() => {
    const extras: TimelineItem[] = visitaEventos.map((ev) => {
      const meta = VISITA_EVENT_META[ev.tipo] || { title: `Visita — ${ev.tipo}`, icon: MapPin, color: "text-primary" };
      let description = "";
      if (ev.tipo === "status_alterado") {
        description = `${STATUS_LABEL[ev.status_anterior] || ev.status_anterior || "?"} → ${STATUS_LABEL[ev.status_novo] || ev.status_novo || "?"}`;
      } else if (ev.tipo === "criada") {
        description = ev.data_nova ? `Agendada para ${new Date(ev.data_nova).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" })}` : "";
      } else if (ev.tipo === "resultado_registrado") {
        description = `Resultado: ${ev.status_novo || ""}`;
      } else if (ev.tipo === "data_alterada") {
        const de = ev.data_anterior ? diaHoraCurtoBRT(ev.data_anterior) : "?";
        const para = ev.data_nova ? diaHoraCurtoBRT(ev.data_nova) : "?";
        description = `${de} → ${para}`;
      }
      return {
        title: meta.title,
        description,
        date: ev.created_at,
        icon: meta.icon,
        color: meta.color,
        autor: ev.ator_id && nomesPorId[ev.ator_id] ? String(nomesPorId[ev.ator_id]).split(" ")[0] : undefined,
        badge: meta.tone && ev.tipo !== "data_alterada" ? { label: "visita", tone: meta.tone } : undefined,
        sourceType: "system",
        sourceId: ev.id,
      };
    });
    const merged = [...timelineBase, ...extras];
    merged.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return merged;
  }, [timelineBase, visitaEventos, nomesPorId]);


  // Narrativa (história) × Sistema (andaime). Começa na Narrativa.
  const [histView, setHistView] = useState<"narrativa" | "tudo" | "lia">("narrativa");
  // A aba "Conversa Lia" aparece quando a origem é LIA OU quando existe uma conversa da LIA
  // linkada a este lead (checagem vem no lote único do lead).
  const isLia = String(lead.origem ?? "").toUpperCase() === "LIA" || !!temLiaConversa;

  const narrativaItems = useMemo(() => timeline.filter((it) => categoriaDe(it) === "narrativa"), [timeline]);
  const shownItems = histView === "narrativa" ? narrativaItems : timeline;
  // id ÚNICO por posição (o índice evita colisão entre itens sem sourceId no mesmo horário).
  const idDe = (it: TimelineItem, i: number) => `${it.sourceType ?? "x"}-${it.sourceId ?? "noid"}-${i}`;
  const shownById = useMemo(() => {
    const m = new Map<string, { it: TimelineItem; i: number }>();
    shownItems.forEach((it, i) => m.set(idDe(it, i), { it, i }));
    return m;
  }, [shownItems]);
  const buracos = useMemo(
    () => (histView === "narrativa" ? buracosSemRegistro(narrativaItems.slice(0, 40)) : new Map<number, number>()),
    [histView, narrativaItems],
  );

  const totalEventos = timeline.length;
  const totalNotas = anotacoes?.length ?? 0;

  const handleSave = async () => {
    const titulo = descricao.trim() || (ATIVIDADE_TIPOS[tipo]?.label || tipo);
    await onAddAtividade({
      tipo,
      titulo,
      descricao: resultado ? `Resultado: ${resultado}` : null,
      data: todayBRT(),
      hora: new Date().toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" }),
      prioridade: "media",
    } as any);

    // BUG 3 FIX: Ensure ultima_acao_at is updated (addAtividade already does this, but reinforce)
    await supabase.from("pipeline_leads").update({
      ultima_acao_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as any).eq("id", leadId);

    // Create follow-up task if requested
    if (followUp !== "none") {
      const fDate = followUp === "amanha"
        ? (() => { const d = new Date(); d.setDate(d.getDate() + 1); return dateToBRT(d); })()
        : followUpDate;
      if (fDate) {
        await onAddTarefa({
          titulo: "Follow-up",
          descricao: `Após: ${titulo}`,
          tipo: "follow_up",
          vence_em: fDate,
          prioridade: "media",
        } as any);
      }
    }

    setShowForm(false);
    setTipo("ligacao");
    setResultado("neutro");
    setDescricao("");
    setFollowUp("none");
    setFollowUpDate("");
    if (followUp === "none") {
      onNextAction?.();
    }
  };

  const handleSaveNota = async () => {
    const conteudo = novaNota.trim();
    if (!conteudo) return;
    setSavingNota(true);
    try {
      await onAddAnotacao(conteudo);
      setNovaNota("");
      setNovoHistoricoOpen(false);
      toast.success("Histórico adicionado");
    } catch (err) {
      console.error("Erro ao adicionar histórico:", err);
      toast.error("Erro ao adicionar histórico");
    } finally {
      setSavingNota(false);
    }
  };

  const handleDeleteItem = async () => {
    if (!deleteTarget?.sourceId || !deleteTarget.sourceType) return;
    setDeleting(true);
    try {
      const table = deleteTarget.sourceType === "atividade"
        ? "pipeline_atividades"
        : deleteTarget.sourceType === "historico"
          ? "pipeline_historico"
          : deleteTarget.sourceType === "tarefa"
            ? "pipeline_tarefas"
            : deleteTarget.sourceType === "anotacao"
              ? "pipeline_anotacoes"
              : null;
      if (!table) { toast.error("Este item não pode ser removido"); return; }
      const { error } = await supabase.from(table).delete().eq("id", deleteTarget.sourceId);
      if (error) throw error;
      toast.success("Registro removido do histórico");
      onReload();
    } catch (err) {
      console.error("Erro ao deletar:", err);
      toast.error("Erro ao remover registro");
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="pb-8">
      {onRegistrar && (
        <div className="px-5 md:px-7 pt-4">
          <RegistroRapido
            leadPrimeiroNome={firstName(lead.nome)}
            onRegistrar={onRegistrar}
          />
        </div>
      )}
      {/* Filtro (a aba já diz "Linha do tempo") */}
      <div className="px-5 md:px-7 pt-4 flex items-center justify-between gap-3">
        <div className="inline-flex rounded-lg bg-muted p-0.5">
          {([
            ["narrativa", "Atendimento", narrativaItems.length],
            ["tudo", "Tudo", timeline.length],
          ] as const).map(([v, label, n]) => (
            <button
              key={v}
              onClick={() => setHistView(v)}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors ${histView === v ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
            >
              {label}
              <span className="text-[10.5px] tabular-nums text-muted-foreground">{n}</span>
            </button>
          ))}
          {isLia && (
            <button
              onClick={() => setHistView("lia")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors ${histView === "lia" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
            >
              Conversa Lia
            </button>
          )}
        </div>
        {!onRegistrar && (
          <button
            onClick={() => setNovoHistoricoOpen(true)}
            className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-primary hover:underline"
          >
            <Plus className="h-3.5 w-3.5" /> Anotação
          </button>
        )}
      </div>

      {/* Timeline agrupada por dia (Drawer Wide v4) */}
      {histView === "lia" ? (
        <DrawerLiaConversaTab leadId={leadId} />
      ) : loading && shownItems.length === 0 ? (
        <div className="px-5 md:px-7 pt-5 space-y-5 min-h-[420px]" aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="h-9 w-9 shrink-0 rounded-full motion-reduce:animate-none" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-1/3 motion-reduce:animate-none" />
                <Skeleton className="h-12 w-full rounded-lg motion-reduce:animate-none" />
              </div>
            </div>
          ))}
        </div>
      ) : (
      <div className="px-5 md:px-7 pt-5">
        <DrawerTimelineGroup
          items={shownItems.slice(0, 40).map((item, i) => {
            const tipoGuess = (() => {
              const t = item.title.toLowerCase();
              if (item.sourceType === "anotacao") return "anotacao";
              if (item.sourceType === "historico") return "historico";
              if (item.sourceType === "tarefa") return "tarefa";
              if (item.sourceType === "imovel_event") return "imovel_event";
              if (/ligaç|liga[rç]|telefon/.test(t)) return "ligacao";
              if (/whats|mensagem/.test(t)) return "whatsapp";
              if (/email|e-mail/.test(t)) return "email";
              if (/visita|tour|comparec|no-show|no show/.test(t)) return "visita";
              if (/reuni/.test(t)) return "reuniao";
              if (/follow/.test(t)) return "followup";
              if (/nota|anotaç/.test(t)) return "nota";
              if (/substatus|etapa|movido/.test(t)) return "historico";
              if (/aceito|entrou|distribu/.test(t)) return "aceito";
              return undefined;
            })();
            return {
              id: idDe(item, i),
              title: item.title,
              description: item.autor
                ? `${item.description ? `${item.description} • ` : ""}por ${item.autor}`
                : item.description,

              date: item.date,
              tipo: tipoGuess,
              kind: item.sourceType as any,
              badge: item.badge,
              trailing: item.sourceId && item.sourceType !== "system" ? (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 text-muted-foreground hover:text-destructive"
                  onClick={() => setDeleteTarget(item)}
                  title="Remover registro"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              ) : null,
            };
          })}
          renderItem={(dItem) => {
            const found = shownById.get(dItem.id);
            if (!found) return null;
            const { it, i } = found;
            const time = formatBRT(it.date, "HH:mm");
            const ehEtapa = it.sourceType === "historico" && !!it.etapa?.para && it.etapa.deId !== it.etapa.paraId;
            const direcao = ehEtapa ? direcaoEtapa(stages, it.etapa?.deId, it.etapa?.paraId) : undefined;
            const tipoNova = ehEtapa ? (stages.find(s => s.id === it.etapa?.paraId) as { tipo?: string } | undefined)?.tipo : undefined;
            const estilo = iconeDoMarco(it, direcao, tipoNova);
            const Icone = estilo.icone;
            const tituloBase = ehEtapa && direcao ? tituloMudancaEtapa(direcao, it.etapa?.para) : it.title.replace(/^[^\p{L}\p{N}]+/u, "");
            const titulo = estilo.ganho ? "Venda assinada" : tituloBase;
            const valorGanho = estilo.ganho ? (() => {
              const m = timeline.map(x => /Valor:\s*(\d{4,})/.exec(x.description ?? "")).find(Boolean);
              const v = m ? Number(m[1]) : Number((lead as { valor_estimado?: number | null }).valor_estimado ?? 0);
              return valorCurto(v).replace(/ /g, "\u00a0");
            })() : "";
            if (it.mesmaEtapa) {
              return (
                <div key={dItem.id} className="relative flex items-center gap-3 py-0.5">
                  <div className="relative z-10 h-9 w-9 flex items-center justify-center shrink-0"><span className="h-2 w-2 rounded-full bg-muted-foreground/40" /></div>
                  <p className="min-w-0 flex-1 truncate text-[12px] text-muted-foreground">{it.title} <span className="tabular-nums">· Automático · {time}</span></p>
                </div>
              );
            }
            const resultadoVisita = !ehEtapa && ehResultadoDeVisita(it.title) && !!it.description;
            const visitaAgendada = !ehEtapa && !resultadoVisita && /^visita (agendada|marcada)/i.test(titulo);
            const pv = resultadoVisita || visitaAgendada ? partesDaVisita(it.description) : null;
            // Exibição: completa a hora do agendamento pelo evento "criada" da mesma visita (BRT)
            // e marca "remarcada" se a data mudou depois. Nada é gravado.
            let remarcada = false;
            if (visitaAgendada && pv) {
              const t = new Date(it.date).getTime();
              const criada = visitaEventos.find((ev) => ev.tipo === "criada" && ev.data_nova && Math.abs(new Date(ev.created_at).getTime() - t) <= 60_000);
              if (criada) {
                if (!pv.hora) pv.hora = horaBRT(criada.data_nova);
                remarcada = visitaEventos.some((ev) => ev.tipo === "data_alterada" && ev.visita_id === criada.visita_id && new Date(ev.created_at).getTime() > t);
              }
            }
            const tituloFinal = resultadoVisita && pv && (pv.imovel || pv.hora)
              ? `${titulo} · ${[pv.imovel, pv.hora].filter(Boolean).join(", ")}`
              : titulo;
            const gap = buracos.get(i);
            // Caixa da etapa: não repete a frase automática do item vizinho no mesmo minuto.
            const obsEtapa = it.etapa?.observacao?.trim();
            const obsRepetida = !!obsEtapa && [shownItems[i + 1], shownItems[i - 1]].some((v) => v && v !== it && !!v.description
              && Math.abs(new Date(v.date).getTime() - new Date(it.date).getTime()) <= 60_000
              && !!v.title && obsEtapa.toLowerCase().startsWith(v.title.replace(/^[^\p{L}]+/u, "").trim().toLowerCase()));
            return (
              <div key={dItem.id}>
                <div className="relative flex gap-3 group/marco rounded-md hover:bg-muted/40 transition-colors duration-short">
                  <div className={`relative z-10 h-9 w-9 rounded-full flex items-center justify-center shrink-0 ${CLASSE_TOM[estilo.tom]}`}>
                    {estilo.emoji ? <span className="text-[15px] leading-none" aria-hidden>{estilo.emoji}</span> : <Icone className="h-4 w-4" />}
                  </div>
                  <div className="flex-1 min-w-0 pt-0.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <p className={`text-[13.5px] text-foreground leading-snug ${estilo.marco ? "font-semibold" : "font-normal"}`}>{tituloFinal}{valorGanho ? ` · ${valorGanho}` : ""}</p>
                          <span className="text-[11.5px] text-muted-foreground tabular-nums">{it.autor ? `${it.autor} · ` : ""}{time}</span>
                          {it.badge && (
                            <span className={`inline-flex items-center rounded-full px-1.5 py-px text-[10px] font-semibold ${it.badge.tone === "success" ? "bg-success-500/15 text-success-700 dark:text-success-500" : it.badge.tone === "danger" ? "bg-danger-500/10 text-danger-700 dark:text-danger-500" : it.badge.tone === "warning" ? "bg-warning-500/15 text-warning-700 dark:text-warning-500" : "bg-muted text-muted-foreground"}`}>{it.badge.label}</span>
                          )}
                        </div>
                        {ehEtapa ? (
                          ((it.etapa?.observacao && !obsRepetida) || it.etapa?.de) && (
                            <div className={`mt-1.5 max-w-[72ch] ${estilo.ganho ? "rounded-lg px-3 py-2 border border-success-500/40 bg-success-500/5" : obsEtapa && !obsRepetida ? "rounded-lg px-3 py-2 bg-muted" : ""}`}>
                              {it.etapa?.observacao && !obsRepetida && <p className="text-[13px] text-foreground whitespace-pre-wrap leading-relaxed">{descricaoLegivel(ocultarLinhasMessage(it.etapa.observacao))}</p>}
                              {it.etapa?.de && (
                                <span className={`${it.etapa?.observacao && !obsRepetida ? "mt-1.5 " : ""}inline-flex h-5 items-center rounded-full border border-border bg-card px-2 text-[11px] font-medium text-muted-foreground`}>
                                  De {it.etapa.de} para {it.etapa.para}
                                </span>
                              )}
                            </div>
                          )
                        ) : resultadoVisita ? (
                          pv ? (
                            <div className="mt-1.5 max-w-[72ch] flex flex-col gap-1.5">
                              {(pv.resultado || pv.temperatura) && (
                                <div className="flex flex-wrap gap-1.5">
                                  {pv.resultado && (
                                    <span className={`inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-[12px] font-semibold ${CLASSE_RESULTADO[sentidoResultado(pv.resultado)]}`}>
                                      {sentidoResultado(pv.resultado) === "positivo" && <CheckIcon className="h-3.5 w-3.5" />} {pv.resultado}
                                    </span>
                                  )}
                                  {pv.temperatura && (
                                    <span className="inline-flex h-6 items-center gap-1 rounded-full bg-muted px-2.5 text-[12px] font-semibold text-foreground/80">
                                      <Flame className="h-3.5 w-3.5" /> {pv.temperatura}
                                    </span>
                                  )}
                                </div>
                              )}
                              {pv.obs.length > 0 && <p className="text-[13px] text-foreground/80 whitespace-pre-wrap leading-relaxed">{obsSemRepeticao(pv.obs)}</p>}
                            </div>
                          ) : (
                            <p className="mt-1 max-w-[68ch] text-[13px] text-foreground/80 whitespace-pre-wrap leading-relaxed">{semEmoji(it.description ?? "")}</p>
                          )
                        ) : visitaAgendada && pv ? (
                          <p className="mt-1 max-w-[68ch] text-[13px] text-foreground/80">
                            Para {[pv.dia, pv.hora].filter(Boolean).join(", ")}{pv.imovel ? ` · ${pv.imovel}` : ""}{pv.obs.length ? ` · ${pv.obs.join(" · ")}` : ""}
                            {remarcada && <span className="ml-2 inline-flex h-5 items-center rounded-full bg-muted px-2 text-[11px] font-medium text-muted-foreground align-middle">remarcada</span>}
                          </p>
                        ) : it.description ? (
                          <p className="mt-1 max-w-[68ch] text-[13px] text-foreground/80 whitespace-pre-wrap leading-relaxed">{descricaoLegivel(ocultarLinhasMessage(it.description))}</p>
                        ) : null}
                      </div>
                      {it.sourceId && it.sourceType !== "system" && (
                        <Button variant="ghost" size="icon"
                          onClick={() => setDeleteTarget(it)}
                          title="Remover registro"
                          aria-label="Remover registro"
                          className="h-7 w-7 shrink-0 opacity-0 max-md:opacity-70 group-hover/marco:opacity-100 group-focus-within/marco:opacity-100 transition-opacity text-muted-foreground hover:text-destructive p-1"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
                {gap != null && (
                  <div className="relative mt-2 flex items-center gap-3" aria-label={`${gap} dias sem registro`}>
                    <div className="relative z-10 flex w-9 shrink-0 justify-center self-stretch">
                      <span className="block h-8 border-l-2 border-dashed border-warning-500/70 bg-card" />
                    </div>
                    <p className="text-[12px] font-medium text-warning-700 dark:text-warning-500">{gap} dias sem registro</p>
                  </div>
                )}
              </div>
            );
          }}
        />
      </div>
      )}


      {/* Modal Novo Histórico */}
      <Dialog
        open={novoHistoricoOpen}
        onOpenChange={(open) => {
          if (!open) {
            setNovoHistoricoOpen(false);
            setNovaNota("");
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-sm">
              <StickyNote className="h-4 w-4" /> Novo histórico
            </DialogTitle>
          </DialogHeader>
          <Textarea
            autoFocus
            rows={5}
            placeholder="Descreva o que aconteceu..."
            value={novaNota}
            onChange={(e) => setNovaNota(e.target.value)}
            className="text-sm"
          />
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setNovoHistoricoOpen(false);
                setNovaNota("");
              }}
              disabled={savingNota}
            >
              Cancelar
            </Button>
            <Button size="sm" onClick={handleSaveNota} disabled={savingNota || !novaNota.trim()}>
              {savingNota ? "Adicionando..." : "Adicionar ao histórico"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>


      {/* Confirmação de exclusão */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover registro do histórico?</AlertDialogTitle>
            <AlertDialogDescription>
              <span className="font-medium">{deleteTarget?.title}</span>
              <br />
              Esta ação não pode ser desfeita. O registro será permanentemente removido.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteItem}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Removendo..." : "Remover"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
