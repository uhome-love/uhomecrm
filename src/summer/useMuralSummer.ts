import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSummer } from "./useSummer";

export interface CorretorMural { nome: string; foto: string | null }
export interface VendaMural {
  negocio_id: string;
  data_assinatura: string;
  empreendimento: string;
  assinado_em: string;
  corretores: CorretorMural[];
  equipe: string | null;
  gerente_id: string | null;
}

/** Vendas ganhas da campanha (04/01 a 28/02), sem valores e sem cliente. Mesma fonte para mural e comemoração. */
export function useMuralSummer() {
  const { ativo } = useSummer();
  return useQuery({
    queryKey: ["summer-mural-vendas"],
    enabled: ativo,
    refetchInterval: 60_000,
    staleTime: 30_000,
    queryFn: async (): Promise<VendaMural[]> => {
      const { data, error } = await supabase.rpc("summer_mural_vendas");
      if (error) throw error;
      return (data ?? []).map((v) => ({
        ...v,
        corretores: (Array.isArray(v.corretores) ? v.corretores : []) as unknown as CorretorMural[],
      })) as VendaMural[];
    },
  });
}
