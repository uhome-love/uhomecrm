import { Switch } from "@/components/ui/switch";
import { setEfeitos } from "./config";
import { useSummer } from "./useSummer";

/** Botão discreto em Configurações. Só aparece no período do Summer. */
export function EfeitosSummerToggle() {
  const { ativo, efeitos } = useSummer();
  if (!ativo) return null;
  return (
    <div className="flex items-center justify-between rounded-xl border bg-card p-4">
      <div>
        <p className="text-sm font-semibold">☀️ Efeitos do Summer: {efeitos ? "ligado" : "desligado"}</p>
        <p className="text-xs text-muted-foreground">Faixa do topo, Homi de verão, sol e comemorações. Vale só neste aparelho.</p>
      </div>
      <Switch checked={efeitos} onCheckedChange={setEfeitos} aria-label="Efeitos do Summer" />
    </div>
  );
}
