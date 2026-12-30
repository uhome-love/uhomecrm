import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface SemanaQuiz {
  semana: number; tema: string; inicio: string; status: "fechado" | "aberto" | "encerrado";
  premio: string | null; total: number;
  meu: { enviado: boolean; acertos: number | null; total: number | null; tempo_ms: number | null } | null;
}
export interface EstadoQuiz { pode_gerir: boolean; semanas: SemanaQuiz[] }
export interface PerguntaQuiz { id: string; pergunta: string; opcoes: string[] }
export interface TentativaQuiz { semana: number; tema: string; iniciado_em: string; perguntas: PerguntaQuiz[] }
export interface ResultadoQuiz { acertos: number; total: number; tempo_ms: number; gabarito: { id: string; correta: string; sua: string | null }[] }
export interface LinhaRanking { posicao: number; nome: string; foto: string | null; acertos: number; total: number; tempo_ms: number; eu: boolean }

export function useQuizEstado(ativo: boolean) {
  return useQuery({
    queryKey: ["summer-quiz-estado"],
    enabled: ativo,
    staleTime: 15_000,
    refetchInterval: 30_000,
    queryFn: async (): Promise<EstadoQuiz> => {
      const { data, error } = await supabase.rpc("summer_quiz_estado");
      if (error) throw error;
      return (data ?? { pode_gerir: false, semanas: [] }) as unknown as EstadoQuiz;
    },
  });
}

export function useQuizRanking(semana: number | undefined, ativo: boolean) {
  return useQuery({
    queryKey: ["summer-quiz-ranking", semana],
    enabled: ativo && !!semana,
    staleTime: 10_000,
    refetchInterval: 20_000,
    queryFn: async (): Promise<LinhaRanking[]> => {
      const { data, error } = await supabase.rpc("summer_quiz_ranking", { p_semana: semana! });
      if (error) throw error;
      return (data ?? []) as LinhaRanking[];
    },
  });
}

/** Ações do quiz. Nota, tempo e gabarito vêm só do servidor. */
export function useQuizAcoes() {
  const qc = useQueryClient();
  const atualizar = () => Promise.all([
    qc.invalidateQueries({ queryKey: ["summer-quiz-estado"] }),
    qc.invalidateQueries({ queryKey: ["summer-quiz-ranking"] }),
  ]);
  const liberar = useMutation({
    mutationFn: async (v: { semana: number; premio: string }) => {
      const { error } = await supabase.rpc("summer_quiz_liberar", { p_semana: v.semana, p_premio: v.premio });
      if (error) throw error;
    },
    onSuccess: atualizar,
  });
  const premio = useMutation({
    mutationFn: async (v: { semana: number; premio: string }) => {
      const { error } = await supabase.rpc("summer_quiz_premio", { p_semana: v.semana, p_premio: v.premio });
      if (error) throw error;
    },
    onSuccess: atualizar,
  });
  const encerrar = useMutation({
    mutationFn: async (semana: number) => {
      const { error } = await supabase.rpc("summer_quiz_encerrar", { p_semana: semana });
      if (error) throw error;
    },
    onSuccess: atualizar,
  });
  const abrir = useMutation({
    mutationFn: async (semana: number): Promise<TentativaQuiz> => {
      const { data, error } = await supabase.rpc("summer_quiz_abrir", { p_semana: semana });
      if (error) throw error;
      return data as unknown as TentativaQuiz;
    },
  });
  const enviar = useMutation({
    mutationFn: async (v: { semana: number; respostas: Record<string, string> }): Promise<ResultadoQuiz> => {
      const { data, error } = await supabase.rpc("summer_quiz_enviar", { p_semana: v.semana, p_respostas: v.respostas });
      if (error) throw error;
      return data as unknown as ResultadoQuiz;
    },
    onSuccess: atualizar,
  });
  return { liberar, premio, encerrar, abrir, enviar };
}
