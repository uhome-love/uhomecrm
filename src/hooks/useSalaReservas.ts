import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { Tables } from "@/integrations/supabase/types";

export type SalaReserva = Tables<"sala_reuniao_reservas">;

export interface ReservaForm {
  data: string;
  hora_inicio: string;
  hora_fim: string;
  responsavel: string;
  assunto: string;
  status: string;
  observacao: string;
}

const CHAVE = "sala-reservas";

/** Reservas de um intervalo de datas (a semana aberta na tela). */
export function useSalaReservas(de: string, ate: string) {
  return useQuery({
    queryKey: [CHAVE, de, ate],
    queryFn: async (): Promise<SalaReserva[]> => {
      const { data, error } = await supabase
        .from("sala_reuniao_reservas")
        .select("*")
        .gte("data", de)
        .lte("data", ate)
        .order("data")
        .order("hora_inicio");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useSalaReservaMutations() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const atualizar = () => qc.invalidateQueries({ queryKey: [CHAVE] });

  const salvar = useMutation({
    mutationFn: async ({ id, form }: { id?: string; form: ReservaForm }) => {
      const campos = {
        data: form.data,
        hora_inicio: form.hora_inicio,
        hora_fim: form.hora_fim,
        responsavel: form.responsavel.trim(),
        assunto: form.assunto.trim() || null,
        status: form.status,
        observacao: form.observacao.trim() || null,
      };
      const { error } = id
        ? await supabase.from("sala_reuniao_reservas").update(campos).eq("id", id)
        : await supabase.from("sala_reuniao_reservas").insert({ ...campos, created_by: user?.id ?? null });
      if (error) throw error;
    },
    onSuccess: atualizar,
  });

  const mudarStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("sala_reuniao_reservas").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: atualizar,
  });

  const apagar = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("sala_reuniao_reservas").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: atualizar,
  });

  return { salvar, mudarStatus, apagar };
}
