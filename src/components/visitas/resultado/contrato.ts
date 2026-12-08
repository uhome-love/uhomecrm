import type { DocumentosNegocio } from "@/lib/jornadaNegocio";

export interface JornadaPreparada {
  empreendimentoId: string;
  unidade: string;
  valorProposta: number;
  status: string;
  documentos: DocumentosNegocio;
  previsaoAssinatura: string | null;
  observacao: string;
}

export interface DescartePreparado {
  tipo: "reengajavel" | "definitivo";
  motivo: string;
}