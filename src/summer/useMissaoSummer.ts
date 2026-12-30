import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { fetchMetricas, somarMetricas } from "@/lib/metricasSSOT";
import { todayBRT } from "@/lib/brtTime";
import { META_EQUIPE, META_VGV_MINIMA, META_VISITAS_PADRAO, SUMMER_FIM, SUMMER_INICIO, fimConsulta } from "./config";
import { segundaDaSemana } from "./missao";

export interface MetaSummer { meta_vgv: number; meta_visitas_semana: number; definida: boolean }

export function useMetaSummer(userId?: string) {
  return useQuery({
    queryKey: ["summer-meta", userId],
    enabled: !!userId,
    staleTime: 120_000,
    queryFn: async (): Promise<MetaSummer> => {
      const { data, error } = await supabase.from("campanha_summer_metas").select("meta_vgv, meta_visitas_semana").eq("user_id", userId!).maybeSingle();
      if (error) throw error;
      return data
        ? { meta_vgv: Number(data.meta_vgv), meta_visitas_semana: data.meta_visitas_semana, definida: true }
        : { meta_vgv: META_VGV_MINIMA, meta_visitas_semana: META_VISITAS_PADRAO, definida: false };
    },
  });
}

export function useSalvarMetaSummer(userId?: string) {
  const qc = useQueryClient();
  return async (meta_vgv: number, meta_visitas_semana: number) => {
    const { error } = await supabase.from("campanha_summer_metas").upsert({ user_id: userId!, meta_vgv, meta_visitas_semana, updated_at: new Date().toISOString() });
    if (error) throw error;
    await qc.invalidateQueries({ queryKey: ["summer-meta", userId] });
  };
}

/** Intervalo da semana dentro da campanha (antes de 01/01 fica vazio de propósito). */
export function semanaNaCampanha(hoje: string) {
  const seg = segundaDaSemana(hoje);
  const start = seg < SUMMER_INICIO ? SUMMER_INICIO : seg;
  const end = hoje > SUMMER_FIM ? SUMMER_FIM : hoje < SUMMER_INICIO ? SUMMER_INICIO : hoje;
  return { start, end };
}

export function useMissaoSummer(userId?: string) {
  return useQuery({
    queryKey: ["summer-missao", userId],
    enabled: !!userId,
    staleTime: 120_000,
    refetchInterval: 120_000,
    queryFn: async () => {
      const hoje = todayBRT();
      const end = fimConsulta(hoje);
      const sem = semanaNaCampanha(hoje);
      const { data: tm } = await supabase.from("team_members").select("gerente_id, equipe").eq("user_id", userId!).eq("status", "ativo").limit(1).maybeSingle();
      const [camp, semana, equipe, uhome, neg] = await Promise.all([
        fetchMetricas({ start: SUMMER_INICIO, end, userId }),
        fetchMetricas({ start: sem.start, end: sem.end, userId }),
        tm?.gerente_id ? fetchMetricas({ start: SUMMER_INICIO, end, gerenteId: tm.gerente_id }) : Promise.resolve([]),
        fetchMetricas({ start: SUMMER_INICIO, end }),
        supabase.from("negocios").select("id", { count: "exact", head: true }).eq("auth_user_id", userId!)
          .gte("created_at", `${SUMMER_INICIO}T00:00:00-03:00`).lte("created_at", `${end}T23:59:59-03:00`),
      ]);
      const eq = tm?.gerente_id ? META_EQUIPE[tm.gerente_id] : undefined;
      return {
        hoje,
        campanha: somarMetricas(camp),
        semanaRealizadas: somarMetricas(semana).visitas_realizadas,
        negocios: neg.count ?? 0,
        equipeNome: eq?.nome ?? tm?.equipe ?? null,
        equipeMeta: eq?.meta ?? null,
        equipeVgv: somarMetricas(equipe).vgv_assinado,
        uhomeVgv: somarMetricas(uhome).vgv_assinado,
      };
    },
  });
}
