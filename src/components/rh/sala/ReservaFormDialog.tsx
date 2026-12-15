import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CampoDataBR } from "@/components/filtros/CampoDataBR";
import { cn } from "@/lib/utils";
import { HORARIOS_SALA, STATUS_RESERVA, horaCurta, proximaHora } from "@/lib/salaReuniao";
import type { ReservaForm, SalaReserva } from "@/hooks/useSalaReservas";

interface Props {
  aberto: boolean;
  onFechar: () => void;
  reserva?: SalaReserva | null;
  dataInicial: string;
  horaInicial?: string;
  responsavelPadrao: string;
  salvando: boolean;
  onSalvar: (form: ReservaForm) => void;
}

export function ReservaFormDialog({ aberto, onFechar, reserva, dataInicial, horaInicial, responsavelPadrao, salvando, onSalvar }: Props) {
  const [form, setForm] = useState<ReservaForm | null>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!aberto) return;
    setErro("");
    const inicio = horaInicial ?? "09:00";
    setForm(
      reserva
        ? {
            data: reserva.data,
            hora_inicio: horaCurta(reserva.hora_inicio),
            hora_fim: horaCurta(reserva.hora_fim),
            responsavel: reserva.responsavel,
            assunto: reserva.assunto ?? "",
            status: reserva.status,
            observacao: reserva.observacao ?? "",
          }
        : { data: dataInicial, hora_inicio: inicio, hora_fim: proximaHora(inicio), responsavel: responsavelPadrao, assunto: "", status: "agendada", observacao: "" },
    );
  }, [aberto, reserva, dataInicial, horaInicial, responsavelPadrao]);

  if (!form) return null;
  const muda = (campos: Partial<ReservaForm>) => setForm((f) => (f ? { ...f, ...campos } : f));
  // Reservas antigas podem ter horário fora da grade: mantém a opção visível.
  const opcoes = (atual: string) => (HORARIOS_SALA.includes(atual) ? HORARIOS_SALA : [...HORARIOS_SALA, atual].sort());

  const enviar = () => {
    if (!form.responsavel.trim()) { setErro("Informe o responsável."); return; }
    if (form.hora_inicio >= form.hora_fim) { setErro("O horário de fim deve ser depois do início."); return; }
    onSalvar(form);
  };

  return (
    <Dialog open={aberto} onOpenChange={(o) => !o && onFechar()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{reserva ? "Editar reserva" : "Nova reserva"}</DialogTitle>
          <DialogDescription>Sala de reunião</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <CampoDataBR id="res-data" label="Data" value={form.data} onChange={(v) => muda({ data: v })} />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="res-inicio">Início</Label>
              <Select value={form.hora_inicio} onValueChange={(v) => muda({ hora_inicio: v, hora_fim: form.hora_fim > v ? form.hora_fim : proximaHora(v) })}>
                <SelectTrigger id="res-inicio" className="h-10"><SelectValue /></SelectTrigger>
                <SelectContent className="max-h-[220px]">{opcoes(form.hora_inicio).map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="res-fim">Fim</Label>
              <Select value={form.hora_fim} onValueChange={(v) => muda({ hora_fim: v })}>
                <SelectTrigger id="res-fim" className="h-10"><SelectValue /></SelectTrigger>
                <SelectContent className="max-h-[220px]">{opcoes(form.hora_fim).map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="res-resp">Responsável</Label>
            <Input id="res-resp" value={form.responsavel} onChange={(e) => muda({ responsavel: e.target.value })} className="h-10" />
          </div>
          <div className="space-y-1">
            <Label htmlFor="res-assunto">Assunto (opcional)</Label>
            <Input id="res-assunto" value={form.assunto} onChange={(e) => muda({ assunto: e.target.value })} className="h-10" />
          </div>
          <div className="space-y-1">
            <Label>Situação</Label>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Situação">
              {STATUS_RESERVA.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  aria-pressed={form.status === s.value}
                  onClick={() => muda({ status: s.value })}
                  className={cn(
                    "h-9 rounded-full border px-3 text-xs font-semibold duration-short ease-move",
                    form.status === s.value ? s.classe : "border-border bg-background text-muted-foreground hover:bg-muted",
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="res-obs">Observação (opcional)</Label>
            <Textarea id="res-obs" value={form.observacao} onChange={(e) => muda({ observacao: e.target.value })} className="min-h-[64px]" />
          </div>
          {erro && <p role="alert" className="text-sm text-destructive">{erro}</p>}
        </div>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" className="h-10" onClick={onFechar}>Cancelar</Button>
          <Button className="h-10" onClick={enviar} disabled={salvando}>{salvando ? "Salvando..." : "Salvar"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
