import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const TIPOS_ENCERRADOS = ["venda", "descarte", "caiu"];

/** Cliente arquivado/descartado/vendido: o registro da visita só fecha a visita, sem mover etapa. */
export function useClienteEncerrado(leadId?: string | null): boolean {
  const { data } = useQuery({
    queryKey: ["visita-cliente-encerrado", leadId],
    enabled: !!leadId,
    staleTime: 60_000,
    queryFn: async () => {
      const { data: lead } = await supabase.from("pipeline_leads").select("arquivado, stage_id").eq("id", leadId as string).maybeSingle();
      if (!lead) return false;
      if (lead.arquivado) return true;
      const { data: st } = await supabase.from("pipeline_stages").select("tipo").eq("id", lead.stage_id).maybeSingle();
      return TIPOS_ENCERRADOS.includes(String(st?.tipo ?? ""));
    },
  });
  return data === true;
}
