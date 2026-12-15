import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { FolderOpen } from "lucide-react";
import { dataBR, diasEntre, iniciais, tipoInfo, type Pasta } from "@/lib/rhConversas";

interface Props {
  pastas: Pasta[];
  selecionada: string | null;
  hoje: string;
  onAbrir: (pessoaId: string) => void;
}

export function PastasLista({ pastas, selecionada, hoje, onAbrir }: Props) {
  if (pastas.length === 0) {
    return (
      <div className="rounded-xl border bg-card p-8 text-center">
        <FolderOpen className="mx-auto mb-2 h-10 w-10 text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground">Nenhuma pessoa encontrada</p>
      </div>
    );
  }
  return (
    <ul className="divide-y overflow-hidden rounded-xl border bg-card">
      {pastas.map(({ pessoa, conversas, ultima }) => {
        const ativa = pessoa.id === selecionada;
        return (
          <li key={pessoa.id}>
            <button
              type="button"
              onClick={() => onAbrir(pessoa.id)}
              aria-current={ativa ? "true" : undefined}
              className={cn(
                "flex min-h-[60px] w-full items-center gap-3 border-l-[3px] border-transparent px-3 py-2.5 text-left duration-short ease-move hover:bg-muted/50",
                ativa && "border-primary bg-primary/5",
              )}
            >
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                  ultima ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                )}
              >
                {iniciais(pessoa.nome)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-foreground">{pessoa.nome}</span>
                {ultima ? (
                  <span className="block truncate text-xs text-muted-foreground">
                    Última: {dataBR(ultima.data_conversa)} · {tipoInfo(ultima.tipo).label} · há{" "}
                    {Math.max(0, diasEntre(ultima.data_conversa, hoje))} dias
                  </span>
                ) : (
                  <span className="block text-xs text-amber-700 dark:text-amber-400">Sem conversa registrada</span>
                )}
              </span>
              <Badge variant="outline" className="shrink-0 tabular-nums">
                {conversas.length}
              </Badge>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
