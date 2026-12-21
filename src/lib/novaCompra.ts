/** Regras de apresentação da nova compra de um cliente que já está em Ganho. A regra que vale é a do servidor. */
export interface CompraCliente {
  id: string;
  fase: string | null;
  empreendimento: string | null;
  empreendimento_canonico_id: string | null;
  unidade: string | null;
  vgv_final: number | null;
  proposta_valor: number | null;
  vgv_estimado: number | null;
  data_assinatura: string | null;
}

export const ETAPAS_NOVA_COMPRA = [
  { tipo: "documentacao", label: "Documentação" },
  { tipo: "proposta", label: "Proposta" },
  { tipo: "contrato_gerado", label: "Contrato" },
] as const;

export const vendasAssinadas = (compras: CompraCliente[]) => compras.filter(c => c.fase === "ganho");
export const negociacaoAberta = (compras: CompraCliente[]) => compras.find(c => c.fase !== "ganho") ?? null;

/** Só quem já tem venda assinada e nenhuma negociação aberta pode iniciar outra compra. */
export function podeIniciarNovaCompra(compras: CompraCliente[]): boolean {
  return vendasAssinadas(compras).length > 0 && !negociacaoAberta(compras);
}

/** Mesma unidade do mesmo empreendimento de uma venda assinada não entra duas vezes. */
export function unidadeJaVendida(compras: CompraCliente[], empreendimentoId: string, unidade: string, ignorarId?: string | null): boolean {
  const alvo = unidade.trim().toLowerCase();
  if (!alvo || !empreendimentoId) return false;
  return vendasAssinadas(compras).some(c => c.id !== ignorarId && c.empreendimento_canonico_id === empreendimentoId && (c.unidade ?? "").trim().toLowerCase() === alvo);
}

/** Selo do cartão: aparece só enquanto a nova compra está em andamento. */
export function seloNovaCompra(flags: unknown, stageTipo?: string | null): string | null {
  const f = flags && typeof flags === "object" && !Array.isArray(flags) ? flags as Record<string, unknown> : {};
  return f.nova_compra === true && !!stageTipo && ["documentacao", "proposta", "contrato_gerado"].includes(stageTipo) ? "Nova compra" : null;
}

export function resumoCompra(c: Pick<CompraCliente, "empreendimento" | "unidade">): string {
  return [c.empreendimento || "Empreendimento não informado", c.unidade ? `un. ${c.unidade}` : null].filter(Boolean).join(" · ");
}
