import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

export function saudacaoBRT() {
  const hora = Number(new Date().toLocaleTimeString("en-GB", { timeZone: "America/Sao_Paulo", hour: "2-digit", hour12: false }));
  return hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite";
}

// Só leitura do nome do próprio corretor (mesma fonte da Minha Rotina).
export function usePrimeiroNome() {
  const { user } = useAuth();
  const { data: nome } = useQuery({
    queryKey: ["homi-hoje-nome", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("nome").eq("user_id", user!.id).maybeSingle();
      return data?.nome ?? null;
    },
  });
  return (nome || "Corretor").split(" ")[0];
}
