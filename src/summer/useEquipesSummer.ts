import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { consolidarPorCorretor, fetchMetricas, somarMetricas } from "@/lib/metricasSSOT";
import { todayBRT } from "@/lib/brtTime";
import { META_EQUIPE, META_VGV_MINIMA, SUMMER_INICIO, fimConsulta } from "./config";
import { semanaNaCampanha } from "./useMissaoSummer";
import { nomeCurto } from "./missao";

export interface EquipeSummer { gerenteId: string; nome: string; meta: number; cor: "azul" | "amarelo" | "verde"; vgv: number; vendas: number }

/** Total da Uhome e das três equipes na campanha; o que não é de nenhuma delas vira "Outras vendas". */
export async function buscarEquipesSummer(hoje: string) {
  const end = fimConsulta(hoje);
  const ids = Object.keys(META_EQUIPE);
  const [todos, ...porEquipe] = await Promise.all([
    fetchMetricas({ start: SUMMER_INICIO, end }),
    ...ids.map((gerenteId) => fetchMetricas({ start: SUMMER_INICIO, end, gerenteId })),
  ]);
  const totais = somarMetricas(todos);
  const equipes: EquipeSummer[] = ids.map((gerenteId, i) => {
    const t = somarMetricas(porEquipe[i]);
    return { gerenteId, ...META_EQUIPE[gerenteId], vgv: t.vgv_assinado, vendas: t.vendas };
  });
  const somaVgv = equipes.reduce((s, e) => s + e.vgv, 0);
  const somaVendas = equipes.reduce((s, e) => s + e.vendas, 0);
  return {
    todos, totais, equipes,
    outras: { vgv: Math.max(0, totais.vgv_assinado - somaVgv), vendas: Math.max(0, totais.vendas - somaVendas) },
  };
}

export function useMissaoSummerEmpresa(ativo: boolean) {
  return useQuery({
    queryKey: ["summer-missao-empresa"],
    enabled: ativo,
    staleTime: 120_000,
    refetchInterval: 120_000,
    queryFn: async () => {
      const hoje = todayBRT();
      const end = fimConsulta(hoje);
      const sem = semanaNaCampanha(hoje);
      const [base, semana, neg, metas] = await Promise.all([
        buscarEquipesSummer(hoje),
        fetchMetricas({ start: sem.start, end: sem.end }),
        supabase.from("negocios").select("id", { count: "exact", head: true })
          .gte("created_at", `${SUMMER_INICIO}T00:00:00-03:00`).lte("created_at", `${end}T23:59:59-03:00`),
        supabase.from("campanha_summer_metas").select("user_id, meta_vgv"),
      ]);
      const gerentes = new Set(Object.keys(META_EQUIPE));
      const ativos = consolidarPorCorretor(base.todos).filter((c) => c.corretor_ativo && !gerentes.has(c.corretor_auth_id));
      const metaMap = new Map<string, number>((metas.data ?? []).map((m) => [m.user_id, Number(m.meta_vgv)]));
      return {
        hoje, ...base,
        negocios: neg.count ?? 0,
        top3: consolidarPorCorretor(semana).filter((c) => c.visitas_realizadas > 0)
          .sort((a, b) => b.visitas_realizadas - a.visitas_realizadas).slice(0, 3)
          .map((c) => ({ id: c.corretor_auth_id, nome: nomeCurto(c.corretor_nome), n: c.visitas_realizadas })),
        definiram: ativos.filter((c) => metaMap.has(c.corretor_auth_id)).length,
        total: ativos.length,
        somaMetas: ativos.reduce((s, c) => s + (metaMap.get(c.corretor_auth_id) ?? META_VGV_MINIMA), 0),
      };
    },
  });
}
