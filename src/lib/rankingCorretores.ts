/**
 * Ranking de corretores não lista gerentes (decisão da direção, 16/12/2026).
 * Venda de gerente segue contando na empresa e na equipe: use isto só na lista
 * de corretores, nunca nos totais.
 */
import { supabase } from "@/integrations/supabase/client";

export async function fetchGerentesIds(): Promise<Set<string>> {
  const { data, error } = await supabase.rpc("ids_gerentes");
  if (error) throw error;
  return new Set(((data as unknown as string[] | null) ?? []).map(String));
}

export function semGerentes<T>(linhas: T[], idDe: (l: T) => string | null | undefined, gerentes: ReadonlySet<string>): T[] {
  if (!gerentes.size) return linhas;
  return linhas.filter((l) => { const id = idDe(l); return !id || !gerentes.has(id); });
}
