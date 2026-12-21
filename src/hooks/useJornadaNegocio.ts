import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { CompraCliente } from "@/lib/novaCompra";

export function useJornadaNegocio(leadId: string) {
  return useQuery({
    queryKey: ["jornada-negocio", leadId],
    staleTime: 0,
    queryFn: async () => {
      const [lead, empreendimentos] = await Promise.all([
        supabase.from("pipeline_leads").select("id,nome,negocio_id,empreendimento,empreendimento_canonico_id,stage_id,flag_status,valor_estimado").eq("id", leadId).single(),
        supabase.from("empreendimentos_canonicos").select("id,nome,construtora,ativo").order("ativo", { ascending: false }).order("nome"),
      ]);
      if (lead.error) throw lead.error;
      if (empreendimentos.error) throw empreendimentos.error;
      let query = supabase.from("negocios").select("id,nome_cliente,data_assinatura,empreendimento_canonico_id,empreendimento,construtora,unidade,vgv_final,vgv_estimado,proposta_valor,proposta_situacao,contrato_situacao,observacoes,fase,jornada").eq("pipeline_lead_id", leadId).eq("status", "ativo");
      query = lead.data.negocio_id ? query.eq("id", lead.data.negocio_id) : query.neq("fase", "ganho");
      const negocio = await query.order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (negocio.error) throw negocio.error;
      const etapa = await supabase.from("pipeline_stages").select("id,tipo,nome").eq("id", lead.data.stage_id).maybeSingle();
      if (etapa.error) throw etapa.error;
      // Todas as compras ativas do cliente (vendas assinadas + negociação aberta), da mais antiga para a mais nova.
      const compras = await supabase.from("negocios").select("id,fase,empreendimento,empreendimento_canonico_id,unidade,vgv_final,proposta_valor,vgv_estimado,data_assinatura").eq("pipeline_lead_id", leadId).eq("status", "ativo").order("created_at", { ascending: true });
      if (compras.error) throw compras.error;
      return { lead: lead.data, negocio: negocio.data, etapa: etapa.data, empreendimentos: empreendimentos.data ?? [], compras: (compras.data ?? []) as CompraCliente[] };
    },
    enabled: !!leadId,
  });
}