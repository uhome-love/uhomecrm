import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface PremioEquipe {
  id: string; gerente_id: string; titulo: string; descricao: string | null; criterio: string | null;
  status: string; encerrado_em: string | null; created_at: string;
}
export interface PremioForm { titulo: string; descricao: string; criterio: string }

const COLUNAS = "id, gerente_id, titulo, descricao, criterio, status, encerrado_em, created_at";
const limpo = (s: string) => s.trim() || null;

/** Prêmios da equipe: a regra de quem vê o quê fica no banco. */
export function usePremiosEquipe(ativo: boolean) {
  return useQuery({
    queryKey: ["summer-premios-equipe"],
    enabled: ativo,
    staleTime: 30_000,
    queryFn: async (): Promise<PremioEquipe[]> => {
      const { data, error } = await supabase.from("summer_premios_equipe").select(COLUNAS).order("status").order("created_at", { ascending: false }).limit(200);
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function usePremiosEquipeAcoes(gerenteId?: string) {
  const qc = useQueryClient();
  const onSuccess = () => qc.invalidateQueries({ queryKey: ["summer-premios-equipe"] });
  const criar = useMutation({
    mutationFn: async (f: PremioForm) => {
      const { error } = await supabase.from("summer_premios_equipe").insert({ gerente_id: gerenteId!, titulo: f.titulo.trim(), descricao: limpo(f.descricao), criterio: limpo(f.criterio) });
      if (error) throw error;
    },
    onSuccess,
  });
  const editar = useMutation({
    mutationFn: async (v: { id: string } & PremioForm) => {
      const { error } = await supabase.from("summer_premios_equipe")
        .update({ titulo: v.titulo.trim(), descricao: limpo(v.descricao), criterio: limpo(v.criterio), updated_at: new Date().toISOString() }).eq("id", v.id);
      if (error) throw error;
    },
    onSuccess,
  });
  const encerrar = useMutation({
    mutationFn: async (id: string) => {
      const agora = new Date().toISOString();
      const { error } = await supabase.from("summer_premios_equipe").update({ status: "encerrado", encerrado_em: agora, updated_at: agora }).eq("id", id);
      if (error) throw error;
    },
    onSuccess,
  });
  return { criar, editar, encerrar };
}
