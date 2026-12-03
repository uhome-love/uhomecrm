/** Regra do Lucas: no Pipeline ativo só recebem disparo Novo Lead, Sem Contato, Atendimento e Aquecimento (ordem 0–3). */
export const ORDEM_MAX_ETAPA_DISPARO = 3;
export function etapaPermiteDisparo(ordem: number | null | undefined): boolean {
  return typeof ordem === "number" && ordem >= 0 && ordem <= ORDEM_MAX_ETAPA_DISPARO;
}
