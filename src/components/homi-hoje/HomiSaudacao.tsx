import homiMascot from "@/assets/homi-mascot-3d.png";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useDailyMotivation } from "@/hooks/useCorretorDailyStats";

function saudacaoBRT() {
  const hora = Number(new Date().toLocaleTimeString("en-GB", { timeZone: "America/Sao_Paulo", hour: "2-digit", hour12: false }));
  return hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite";
}

export default function HomiSaudacao() {
  const { user } = useAuth();
  const { data: nome } = useQuery({
    queryKey: ["homi-hoje-nome", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("nome").eq("user_id", user!.id).maybeSingle();
      return data?.nome ?? null;
    },
  });
  const motivation = useDailyMotivation();
  const primeiroNome = (nome || "Corretor").split(" ")[0];
  const data = new Date().toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "long", day: "numeric", month: "long" });

  return (
    <section className="flex items-center gap-4 rounded-xl border border-homi-border bg-homi-soft p-4 md:p-5">
      <img src={homiMascot} alt="Homi" className="h-16 w-16 shrink-0 object-contain md:h-20 md:w-20" />
      <div className="min-w-0">
        <h1 className="text-xl font-bold leading-tight text-foreground md:text-2xl">{saudacaoBRT()}, {primeiroNome}!</h1>
        <p className="mt-1 line-clamp-2 text-sm italic text-homi-text">"{motivation}"</p>
        <p className="mt-1 text-xs capitalize text-muted-foreground">{data}</p>
      </div>
    </section>
  );
}
