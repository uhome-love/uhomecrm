// Registro da visita: 4 situações → próximos passos → destino no Pipeline.
// Sem IA (decisão do Lucas: custo por volume de visitas).
import type { ResultadoVisita } from "@/components/visitas/VisitaResultadoDialog";

export type SituacaoVisita = "quer_avancar" | "vai_pensar" | "outras_opcoes" | "sem_interesse";

export interface PassoVisita {
  id: string;
  label: string;
  emoji: string;
  /** Texto da tarefa criada (null = sem tarefa) */
  tarefa: string | null;
  /** Destino fixo (tipo da etapa). Undefined = escolha do corretor (outras opções). */
  destino?: string;
  /** Marca descarte sugerido no lead */
  descarte?: boolean;
}

export interface SituacaoConfig {
  value: SituacaoVisita;
  resultado: ResultadoVisita;
  label: string;
  emoji: string;
  desc: string;
  passos: PassoVisita[];
}

export const SITUACOES: SituacaoConfig[] = [
  {
    value: "quer_avancar", resultado: "gostou_quer_proposta", label: "Quer avançar", emoji: "🚀", desc: "pronto para proposta",
    passos: [
      { id: "montar_proposta", label: "Montar proposta", emoji: "📝", tarefa: null, destino: "proposta" },
      { id: "juntar_documentos", label: "Juntar documentos", emoji: "📂", tarefa: null, destino: "documentacao" },
      { id: "retorno", label: "Retornar contato", emoji: "📞", tarefa: "Retornar contato", destino: "pos_visita" },
    ],
  },
  {
    value: "vai_pensar", resultado: "gostou_vai_pensar", label: "Vai pensar", emoji: "🤔", desc: "precisa de tempo/decidir",
    passos: [
      { id: "retorno", label: "Retornar contato", emoji: "📞", tarefa: "Retornar contato", destino: "pos_visita" },
      { id: "material", label: "Mandar material/simulação", emoji: "📄", tarefa: "Mandar material/simulação", destino: "pos_visita" },
      { id: "nova_visita", label: "Agendar nova visita", emoji: "🏠", tarefa: null, destino: "visita" },
    ],
  },
  {
    value: "outras_opcoes", resultado: "quer_ver_outro", label: "Quer ver outras opções", emoji: "🔎", desc: "outro imóvel",
    passos: [
      { id: "busca", label: "Buscar imóveis no perfil", emoji: "🔍", tarefa: "Buscar imóveis no perfil do cliente" },
    ],
  },
  {
    value: "sem_interesse", resultado: "nao_gostou", label: "Sem interesse", emoji: "👎", desc: "não gostou",
    passos: [
      { id: "followup", label: "Follow-up futuro", emoji: "⏰", tarefa: "Follow-up futuro", destino: "pos_visita" },
      { id: "atendimento", label: "Voltar ao Atendimento", emoji: "↩️", tarefa: "Mandar outras opções", destino: "qualificacao" },
      { id: "descartar", label: "Descartar", emoji: "🗑️", tarefa: null, destino: "descarte", descarte: true },
    ],
  },
];

export const DESTINOS_OUTRAS: { tipo: string; label: string }[] = [
  { tipo: "pos_visita", label: "Pós-Visita" },
  { tipo: "qualificacao", label: "Atendimento" },
  { tipo: "aquecimento", label: "Aquecimento" },
];

export const NOME_ETAPA: Record<string, string> = {
  pos_visita: "Pós-Visita", qualificacao: "Atendimento", aquecimento: "Aquecimento",
  visita: "Visita marcada",
  proposta: "Proposta", documentacao: "Documentação", descarte: "Descarte",
};

export function situacaoDe(v: string | null | undefined) {
  return SITUACOES.find((s) => s.value === v) || null;
}

/** Soma dias a hoje (BRT) → YYYY-MM-DD */
export function hojeMaisBRT(dias: number): string {
  return new Date(Date.now() - 3 * 3600_000 + dias * 86400_000).toISOString().slice(0, 10);
}

export interface PerfilBusca { tipo?: string; zona?: string; quartos?: string; valor?: string }

export function textoPerfil(p?: PerfilBusca | null): string {
  if (!p) return "";
  return [p.tipo && `Tipo: ${p.tipo}`, p.zona && `Região: ${p.zona}`, p.quartos && `Quartos: ${p.quartos}`, p.valor && `Até: ${p.valor}`]
    .filter(Boolean).join(" · ");
}
