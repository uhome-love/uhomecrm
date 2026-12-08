import { supabase } from "@/integrations/supabase/client";
import type { Visita, VisitaStatus } from "@/hooks/useVisitas";
import { RESULTADO_LABELS, visitaAindaNaoAconteceu, type ResultadoVisita } from "@/components/visitas/VisitaResultadoDialog";
import { toast } from "sonner";
import { routeLeadAfterVisita } from "@/lib/visitaResultadoRouting";
import { createNextTask } from "@/lib/createNextTask";
import { situacaoDe, NOME_ETAPA } from "@/components/visitas/resultado/situacoes";
import type { DescartePreparado, JornadaPreparada } from "@/components/visitas/resultado/contrato";

export interface FeedbackExtra {
  objecao?: string;
  temperatura?: string;
  proxima_acao?: string;
  data_proxima_acao?: string;
  nova_data?: string;
  nova_hora?: string;
  situacao?: string;
  passo?: string;
  tarefa?: string | null;
  destino_tipo?: string;
  perfil_busca?: string;
  descarte_sugerido?: boolean;
  passo_id?: string;
  jornada?: JornadaPreparada;
  descarte?: DescartePreparado;
}

interface Deps {
  updateVisita: (id: string, updates: Partial<Visita>, silent?: boolean) => Promise<unknown>;
  updateStatus: (id: string, status: VisitaStatus, feedback?: string, userId?: string) => Promise<unknown>;
  userId?: string;
}

const TEMPERATURA_LABEL: Record<string, string> = {
  muito_quente: "🔥 Quente", quente: "🔥 Quente", morno: "🌡️ Morno", frio: "🧊 Frio",
};

/** Fluxo único de registro do resultado da visita (agenda + bloqueio de visita pendente). */
export async function registrarResultadoVisita(
  visita: Visita,
  resultado: ResultadoVisita,
  observacoes: string | undefined,
  feedback: FeedbackExtra | undefined,
  { updateVisita, updateStatus, userId }: Deps,
) {
  if (resultado !== "reagendar" && visitaAindaNaoAconteceu(visita.data_visita, visita.hora_visita)) {
    toast.error("A visita ainda não aconteceu. Só é possível registrar resultado depois do horário marcado.");
    throw new Error("visita_futura");
  }
  if (feedback?.situacao || resultado === "reagendar" || resultado === "nao_compareceu") {
    const dados = JSON.parse(JSON.stringify({ ...feedback, resultado, observacoes: observacoes?.trim() })) as import("@/integrations/supabase/types").Json;
    const { data, error } = await supabase.rpc("registrar_resultado_visita", { p_visita_id: visita.id, p_dados: dados });
    if (error) throw new Error(error.message);
    if (!data || typeof data !== "object" || Array.isArray(data) || data.ok !== true) throw new Error("O registro não foi confirmado. Tente novamente.");
    window.dispatchEvent(new CustomEvent("pipeline-reload"));
    toast.success("Visita e próximo passo registrados.");
    return;
  }
  const updates: Partial<Visita> = { resultado_visita: resultado } as Partial<Visita>;
  if (observacoes) {
    updates.observacoes = [visita.observacoes, observacoes].filter(Boolean).join(" | ");
  }
  if (await updateVisita(visita.id, updates, true) === false) throw new Error("Não foi possível salvar o resultado da visita.");

  const statusVisita: VisitaStatus = "realizada";
  const feedbackHist = [
    feedback?.situacao
      ? `Situação: ${situacaoDe(feedback.situacao)?.emoji ?? ""} ${situacaoDe(feedback.situacao)?.label ?? feedback.situacao}`.trim()
      : `Resultado: ${RESULTADO_LABELS[resultado] || resultado}`,
    feedback?.temperatura ? `Temperatura: ${TEMPERATURA_LABEL[feedback.temperatura] || feedback.temperatura}` : null,
    feedback?.objecao ? `Objeção: ${feedback.objecao}` : null,
    feedback?.passo && !feedback?.proxima_acao ? `Próximo passo: ${feedback.passo}` : null,
    feedback?.perfil_busca ? `Perfil da busca: ${feedback.perfil_busca}` : null,
    feedback?.destino_tipo ? `Etapa: ${NOME_ETAPA[feedback.destino_tipo] || feedback.destino_tipo}` : null,
    feedback?.proxima_acao ? `Próximo passo: ${feedback.proxima_acao}${feedback.data_proxima_acao ? ` (${feedback.data_proxima_acao.split("-").reverse().join("/")})` : ""}` : null,
    observacoes || null,
  ].filter(Boolean).join(" · ");
  if (await updateStatus(visita.id, statusVisita, feedbackHist, userId) === false) throw new Error("Não foi possível confirmar o resultado da visita.");

  if (!visita.pipeline_lead_id) return;
  const roteado = await routeLeadAfterVisita({
    pipelineLeadId: visita.pipeline_lead_id,
    resultado,
    userId: userId || visita.corretor_id,
    corretorId: visita.corretor_id,
    gerenteId: visita.gerente_id,
    nome: visita.nome_cliente,
    empreendimento: visita.empreendimento,
    telefone: visita.telefone,
    observacoes: feedback?.objecao || observacoes,
    destinoTipo: feedback?.destino_tipo,
    flagsExtra: feedback?.situacao
      ? {
          situacao_pos_visita: feedback.situacao,
          situacao_pos_visita_em: new Date().toISOString(),
          ...(feedback.descarte_sugerido ? { descarte_sugerido: "sim" } : {}),
        }
      : undefined,
  });
  if (roteado === false) throw new Error("Não foi possível atualizar a etapa do cliente. Revise o registro.");

  // Próximo passo vira tarefa com data (o corretor e o gerente enxergam).
  if (feedback?.tarefa && feedback?.data_proxima_acao) {
    const r = await createNextTask({
      leadId: visita.pipeline_lead_id,
      userId: userId || visita.corretor_id,
      tipo: "lembrete",
      titulo: `${feedback.tarefa} — ${visita.nome_cliente}`,
      descricao: [feedback.perfil_busca, observacoes].filter(Boolean).join("\n"),
      vence_em: feedback.data_proxima_acao,
    });
    if (!r.ok) toast.error(`Visita registrada, mas a tarefa não foi criada: ${r.error}`);
  }

  if (feedback) {
    const leadUpdates: Record<string, string> = {};
    if (feedback.temperatura) leadUpdates.temperatura = feedback.temperatura;
    if (feedback.proxima_acao) leadUpdates.proxima_acao = feedback.proxima_acao;
    if (feedback.data_proxima_acao) leadUpdates.data_proxima_acao = feedback.data_proxima_acao;
    if (feedback.objecao) {
      leadUpdates.observacoes = [visita.observacoes, `Objeção: ${feedback.objecao}`].filter(Boolean).join(" | ");
    }
    if (Object.keys(leadUpdates).length > 0) {
      await supabase.from("pipeline_leads").update({
        ...leadUpdates,
        ultima_acao_at: new Date().toISOString(),
      }).eq("id", visita.pipeline_lead_id);
    }
  }
}
