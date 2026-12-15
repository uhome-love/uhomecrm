import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { HORARIOS_SALA, STATUS_RESERVA, horaCurta, reservaNoHorario, statusInfo } from "@/lib/salaReuniao";
import type { SalaReserva } from "@/hooks/useSalaReservas";

interface Props {
  reservas: SalaReserva[];
  onReservar: (hora: string) => void;
  onEditar: (r: SalaReserva) => void;
  onApagar: (r: SalaReserva) => void;
  onStatus: (r: SalaReserva, status: string) => void;
}

function CartaoReserva({ r, onEditar, onApagar, onStatus }: { r: SalaReserva } & Omit<Props, "reservas" | "onReservar">) {
  const s = statusInfo(r.status);
  return (
    <div className={cn("flex-1 space-y-2 rounded-lg border px-3 py-2.5", s.cartao)}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">
            {r.responsavel}{r.assunto ? ` · ${r.assunto}` : ""}
          </p>
          <p className="text-xs text-muted-foreground">
            {horaCurta(r.hora_inicio)} a {horaCurta(r.hora_fim)}
            {r.observacao ? ` · ${r.observacao}` : ""}
          </p>
        </div>
        <Badge variant="outline" className={s.classe}>{s.label}</Badge>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Situação da reunião">
          {STATUS_RESERVA.filter((o) => o.value !== r.status).map((o) => (
            <Button key={o.value} variant="outline" size="sm" className="h-9 bg-background text-xs" onClick={() => onStatus(r, o.value)}>
              {o.value === "cancelada" ? "Cancelar" : o.label}
            </Button>
          ))}
        </div>
        <div className="flex gap-1.5">
          <Button variant="outline" size="sm" className="h-9 gap-1 bg-background" onClick={() => onEditar(r)}>
            <Pencil className="h-3.5 w-3.5" /> Editar
          </Button>
          <Button variant="outline" size="sm" className="h-9 gap-1 bg-background text-destructive hover:text-destructive" onClick={() => onApagar(r)}>
            <Trash2 className="h-3.5 w-3.5" /> Apagar
          </Button>
        </div>
      </div>
    </div>
  );
}

export function AgendaDia({ reservas, onReservar, ...acoes }: Props) {
  const canceladas = reservas.filter((r) => r.status === "cancelada");
  // O último horário da grade só serve de fim de reserva.
  const linhas = HORARIOS_SALA.slice(0, -1);
  return (
    <div className="space-y-1.5">
      {linhas.map((hora) => {
        const r = reservaNoHorario(reservas, hora);
        const inicio = r && horaCurta(r.hora_inicio) === hora;
        // Reserva que começou antes da grade aparece na primeira linha.
        const primeira = r && !inicio && hora === linhas[0];
        if (r && !inicio && !primeira) return null;
        return (
          <div key={hora} className="flex items-stretch gap-2 sm:gap-3">
            <span className="w-11 shrink-0 pt-2.5 font-mono text-xs text-muted-foreground">{hora}</span>
            {r ? (
              <CartaoReserva r={r} {...acoes} />
            ) : (
              <button
                type="button"
                onClick={() => onReservar(hora)}
                className="min-h-[40px] flex-1 rounded-lg border border-dashed px-3 text-left text-xs text-muted-foreground duration-short ease-move hover:border-primary/50 hover:bg-primary/5 hover:text-foreground"
              >
                Disponível · toque para reservar
              </button>
            )}
          </div>
        );
      })}
      {canceladas.length > 0 && (
        <div className="space-y-1.5 pt-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Canceladas</p>
          {canceladas.map((r) => (
            <div key={r.id} className="flex items-stretch gap-2 sm:gap-3">
              <span className="w-11 shrink-0 pt-2.5 font-mono text-xs text-muted-foreground">{horaCurta(r.hora_inicio)}</span>
              <CartaoReserva r={r} {...acoes} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
