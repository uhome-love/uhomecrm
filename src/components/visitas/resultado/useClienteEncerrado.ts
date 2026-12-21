import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { resumoCompra } from "@/lib/novaCompra";

const TIPOS_ENCERRADOS = ["venda", "descarte", "caiu"];

export interface SituacaoCliente {
  /** Arquivado/descartado/vendido: por padrão o registro só fecha a visita, sem mover etapa. */
  encerrado: boolean;
  /** Em Ganho e ativo: pode abrir nova compra ou reagendar. */
  jaComprou: boolean;
  /** Ex.: "Skyglass · un. 820" */
  vendas: string[];
}

const VAZIO: SituacaoCliente = { encerrado: false, jaComprou: false, vendas: [] };

export function useClienteEncerrado(leadId?: string | null): SituacaoCliente {
  const { data } = useQuery({
    queryKey: ["visita-cliente-encerrado", leadId],
    enabled: !!leadId,
    staleTime: 60_000,
    queryFn: async (): Promise<SituacaoCliente> => {
      const { data: lead } = await supabase.from("pipeline_leads").select("arquivado, stage_id").eq("id", leadId as string).maybeSingle();
      if (!lead) return VAZIO;
      if (lead.arquivado) return { ...VAZIO, encerrado: true };
      const { data: st } = await supabase.from("pipeline_stages").select("tipo").eq("id", lead.stage_id).maybeSingle();
      const tipo = String(st?.tipo ?? "");
      if (tipo !== "venda") return { ...VAZIO, encerrado: TIPOS_ENCERRADOS.includes(tipo) };
      const { data: vendas } = await supabase.from("negocios").select("empreendimento, unidade").eq("pipeline_lead_id", leadId as string).eq("status", "ativo").eq("fase", "ganho").order("data_assinatura", { ascending: true });
      return { encerrado: true, jaComprou: true, vendas: (vendas ?? []).map(resumoCompra) };
    },
  });
  return data ?? VAZIO;
}
