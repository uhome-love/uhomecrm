// Regra do Lucas: disparo no Pipeline ativo só até Aquecimento (ordem <= 3).
export const ORDEM_MAX_ETAPA_DISPARO = 3;
// deno-lint-ignore no-explicit-any
export async function filtrarEtapasDisparo(supabase: any, stageIds: string[]): Promise<string[]> {
  if (!stageIds.length) return [];
  const { data, error } = await supabase.from("pipeline_stages").select("id").in("id", stageIds).lte("ordem", ORDEM_MAX_ETAPA_DISPARO);
  if (error) throw error;
  return (data || []).map((s: { id: string }) => s.id);
}
