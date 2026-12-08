import { SITUACOES } from "@/components/visitas/resultado/situacoes";

export const POS_VISITA_SITUACOES = SITUACOES.map(s => ({ value: s.value, label: `${s.emoji} ${s.label}` }));
export const DIAS_POS_VISITA_DESATUALIZADA = 3;

export function lerSituacaoPosVisita(flags: unknown) {
  if (!flags || typeof flags !== "object" || Array.isArray(flags)) return null;
  const f = flags as Record<string, unknown>;
  const situacao = SITUACOES.find(s => s.value === f.situacao_pos_visita);
  if (!situacao) return null;
  return { ...situacao, registradaEm: typeof f.situacao_pos_visita_em === "string" ? f.situacao_pos_visita_em : null };
}

/** O aviso é sobre a situação, não altera saúde, estagnação ou credenciamento. */
export function posVisitaDesatualizada(flags: unknown, ultimoContato?: string | null, agora = Date.now()) {
  const s = lerSituacaoPosVisita(flags);
  if (!s?.registradaEm) return false;
  const referencia = Math.max(new Date(s.registradaEm).getTime(), ultimoContato ? new Date(ultimoContato).getTime() || 0 : 0);
  return Number.isFinite(referencia) && agora - referencia >= DIAS_POS_VISITA_DESATUALIZADA * 86400_000;
}