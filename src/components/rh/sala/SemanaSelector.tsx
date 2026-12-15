import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex"];
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

interface Props {
  semana: string[]; // 5 datas yyyy-MM-dd
  selecionada: string;
  hoje: string;
  /** Reservas não canceladas por dia. */
  contagem: Record<string, number>;
  onDia: (data: string) => void;
  onSemana: (passo: -1 | 1) => void;
  onHoje: () => void;
}

export function SemanaSelector({ semana, selecionada, hoje, contagem, onDia, onSemana, onHoje }: Props) {
  const [, mi, di] = semana[0].split("-");
  const [, mf, df] = semana[4].split("-");
  const titulo = mi === mf
    ? `${Number(di)} a ${Number(df)} de ${MESES[Number(mf) - 1]}`
    : `${Number(di)}/${mi} a ${Number(df)}/${mf}`;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" className="h-10 w-10" aria-label="Semana anterior" onClick={() => onSemana(-1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-semibold text-foreground">Semana de {titulo}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="h-10" onClick={onHoje}>Hoje</Button>
          <Button variant="outline" size="icon" className="h-10 w-10" aria-label="Próxima semana" onClick={() => onSemana(1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {semana.map((d, i) => {
          const ativo = d === selecionada;
          const n = contagem[d] ?? 0;
          return (
            <button
              key={d}
              type="button"
              onClick={() => onDia(d)}
              aria-pressed={ativo}
              aria-label={`${DIAS[i]} ${Number(d.slice(8))}, ${n === 0 ? "livre" : `${n} reservas`}`}
              className={cn(
                "rounded-xl border bg-card px-1 py-2 text-center duration-short ease-move hover:bg-muted/50",
                ativo && "border-primary bg-primary text-primary-foreground hover:bg-primary",
                !ativo && d === hoje && "border-primary/50",
              )}
            >
              <span className="block text-[10px] font-semibold uppercase opacity-80">{DIAS[i]}</span>
              <span className="block text-lg font-bold tabular-nums">{d.slice(8)}</span>
              <span className={cn("block text-[11px]", !ativo && (n === 0 ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"))}>
                {n === 0 ? "Livre" : <>{n}<span className="hidden sm:inline"> {n === 1 ? "reserva" : "reservas"}</span></>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
