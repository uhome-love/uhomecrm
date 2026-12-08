import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface SituacaoTermometro {
  situacao: string; visitas: number; clientes: number; avancaram: number; novas_visitas: number; dias_ate_negocio: number | null;
}
export interface TermometroVisitas {
  realizadas: number; sem_registro: number; clientes_avaliados: number; avancaram: number; desatualizados: number;
  situacoes: SituacaoTermometro[];
  por_produto: { nome: string; visitas: number; quer_avancar: number }[];
  por_corretor: { nome: string; visitas: number; quer_avancar: number }[];
}
export function useTermometroVisitas(inicio: string, fim: string, gerente?: string, corretor?: string, produto?: string) {
  const { user } = useAuth();
  return useQuery({ queryKey: ["termometro-visitas", user?.id, inicio, fim, gerente, corretor, produto], enabled: !!user && !!inicio && !!fim && inicio <= fim,
    staleTime: 60_000,
    queryFn: async (): Promise<TermometroVisitas> => {
      const r = await supabase.rpc("rpc_termometro_visitas", { p_inicio: inicio, p_fim: fim, p_gerente: gerente || undefined, p_corretor: corretor || undefined, p_produto: produto || undefined });
      if (r.error) throw r.error;
      if (!r.data || typeof r.data !== "object" || Array.isArray(r.data) || !Array.isArray(r.data.situacoes)) throw new Error("Não foi possível ler o termômetro.");
      return r.data as unknown as TermometroVisitas;
    } });
}