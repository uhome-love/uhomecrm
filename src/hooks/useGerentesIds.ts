import { useQuery } from "@tanstack/react-query";
import { fetchGerentesIds } from "@/lib/rankingCorretores";

const VAZIO: ReadonlySet<string> = new Set<string>();

/** Quem é gerente — para tirar do ranking de corretores (fonte única: ids_gerentes). */
export function useGerentesIds(): ReadonlySet<string> {
  const { data } = useQuery({ queryKey: ["ids-gerentes"], queryFn: fetchGerentesIds, staleTime: 10 * 60_000 });
  return data ?? VAZIO;
}
