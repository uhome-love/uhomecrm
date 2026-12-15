import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { Tables } from "@/integrations/supabase/types";
import type { Colaborador } from "@/lib/rhConversas";

export type RhConversa = Tables<"rh_conversas">;

export interface ConversaForm {
  colaborador_id: string;
  colaborador_nome: string;
  data_conversa: string;
  tipo: string;
  resumo: string;
  proximos_passos: string;
  proxima_conversa: string;
}

const CHAVE = ["rh-conversas"];

export function useRhColaboradores() {
  return useQuery({
    queryKey: ["rh-colaboradores"],
    queryFn: async (): Promise<Colaborador[]> => {
      const { data, error } = await supabase.rpc("rh_colaboradores");
      if (error) throw error;
      return (data ?? []) as Colaborador[];
    },
    staleTime: 5 * 60_000,
  });
}

export function useRhConversas() {
  return useQuery({
    queryKey: CHAVE,
    queryFn: async (): Promise<RhConversa[]> => {
      const { data, error } = await supabase
        .from("rh_conversas")
        .select("*")
        .is("excluida_em", null)
        .order("data_conversa", { ascending: false })
        .order("id");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useRhConversaMutations() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const atualizar = () => qc.invalidateQueries({ queryKey: CHAVE });

  const salvar = useMutation({
    mutationFn: async ({ id, form }: { id?: string; form: ConversaForm }) => {
      const campos = {
        data_conversa: form.data_conversa,
        tipo: form.tipo,
        resumo: form.resumo.trim() || null,
        proximos_passos: form.proximos_passos.trim() || null,
        proxima_conversa: form.proxima_conversa || null,
      };
      if (id) {
        const { error } = await supabase
          .from("rh_conversas")
          .update({ ...campos, updated_at: new Date().toISOString(), updated_by: user?.id ?? null })
          .eq("id", id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("rh_conversas").insert({
          ...campos,
          colaborador_id: form.colaborador_id,
          colaborador_nome: form.colaborador_nome,
          created_by: user?.id ?? null,
        });
        if (error) throw error;
      }
    },
    onSuccess: atualizar,
  });

  const apagar = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("rh_conversas")
        .update({ excluida_em: new Date().toISOString(), excluida_por: user?.id ?? null })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: atualizar,
  });

  return { salvar, apagar };
}
