import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Plus, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { todayBRT } from "@/lib/brtTime";
import { useAuth } from "@/hooks/useAuth";
import { horaCurta, semanaDe, somarDias, statusInfo } from "@/lib/salaReuniao";
import { useSalaReservaMutations, useSalaReservas, type ReservaForm, type SalaReserva } from "@/hooks/useSalaReservas";
import { SemanaSelector } from "@/components/rh/sala/SemanaSelector";
import { AgendaDia } from "@/components/rh/sala/AgendaDia";
import { ReservaFormDialog } from "@/components/rh/sala/ReservaFormDialog";

const DIAS = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];
const dataValida = (s: string | null) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null);

export default function RhSalaReuniao() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const hoje = todayBRT();
  const data = dataValida(params.get("data")) ?? hoje;
  const irPara = (d: string) =>
    setParams((prev) => {
      const p = new URLSearchParams(prev);
      d === hoje ? p.delete("data") : p.set("data", d);
      return p;
    }, { replace: true });

  const semana = useMemo(() => semanaDe(data), [data]);
  // Inclui o fim de semana para a reserva feita num sábado ou domingo aparecer no dia.
  const reservasQ = useSalaReservas(semana[0], somarDias(semana[0], 6));
  const { salvar, mudarStatus, apagar } = useSalaReservaMutations();
  const [form, setForm] = useState<{ aberto: boolean; reserva?: SalaReserva | null; hora?: string }>({ aberto: false });
  const [apagando, setApagando] = useState<SalaReserva | null>(null);

  const reservas = reservasQ.data ?? [];
  const doDia = reservas.filter((r) => r.data === data);
  const contagem = useMemo(() => {
    const c: Record<string, number> = {};
    for (const r of reservas) if (r.status !== "cancelada") c[r.data] = (c[r.data] ?? 0) + 1;
    return c;
  }, [reservas]);

  const mensagemErro = (e: Error) =>
    e.message.includes("nesse horário") ? "Já existe reserva da sala nesse horário." : "Não foi possível salvar: " + e.message;

  const aoSalvar = (dados: ReservaForm) =>
    salvar.mutate({ id: form.reserva?.id, form: dados }, {
      onSuccess: () => {
        toast.success(form.reserva ? "Reserva atualizada" : "Reserva criada");
        setForm({ aberto: false });
        if (dados.data !== data) irPara(dados.data);
      },
      onError: (e) => toast.error(mensagemErro(e)),
    });

  const aoStatus = (r: SalaReserva, status: string) =>
    mudarStatus.mutate({ id: r.id, status }, {
      onSuccess: () => toast.success(`Reserva marcada como: ${statusInfo(status).label}`),
      onError: (e) => toast.error(mensagemErro(e)),
    });

  const aoApagar = () => {
    if (!apagando) return;
    apagar.mutate(apagando.id, {
      onSuccess: () => { toast.success("Reserva apagada"); setApagando(null); },
      onError: (e) => toast.error("Não foi possível apagar: " + e.message),
    });
  };

  const [a, m, d] = data.split("-").map(Number);
  const tituloDia = `${DIAS[new Date(Date.UTC(a, m - 1, d, 12)).getUTCDay()]}, ${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}`;
  const responsavelPadrao = (user?.user_metadata?.nome as string | undefined) ?? "";

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <PageHeader
        title="Sala de reunião"
        subtitle="Agenda e reservas da sala"
        icon={<Video size={18} strokeWidth={1.5} />}
        actions={
          <Button onClick={() => setForm({ aberto: true })} className="h-10 gap-1">
            <Plus size={14} /> Nova reserva
          </Button>
        }
      />

      <SemanaSelector
        semana={semana}
        selecionada={data}
        hoje={hoje}
        contagem={contagem}
        onDia={irPara}
        onSemana={(passo) => irPara(somarDias(semana[0], passo * 7))}
        onHoje={() => irPara(hoje)}
      />

      <section className="rounded-xl border bg-card p-3 sm:p-4" aria-label={`Agenda de ${tituloDia}`}>
        <h2 className="mb-3 text-sm font-semibold text-foreground">{tituloDia}</h2>
        {reservasQ.error ? (
          <p role="alert" className="text-sm text-destructive">Não foi possível carregar a agenda: {reservasQ.error.message}</p>
        ) : reservasQ.isLoading ? (
          <p className="p-6 text-center text-sm text-muted-foreground">Carregando...</p>
        ) : (
          <AgendaDia
            reservas={doDia}
            onReservar={(hora) => setForm({ aberto: true, hora })}
            onEditar={(r) => setForm({ aberto: true, reserva: r })}
            onApagar={setApagando}
            onStatus={aoStatus}
          />
        )}
      </section>

      <ReservaFormDialog
        aberto={form.aberto}
        onFechar={() => setForm({ aberto: false })}
        reserva={form.reserva}
        dataInicial={data}
        horaInicial={form.hora}
        responsavelPadrao={responsavelPadrao}
        salvando={salvar.isPending}
        onSalvar={aoSalvar}
      />

      <AlertDialog open={!!apagando} onOpenChange={(o) => !o && setApagando(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apagar esta reserva?</AlertDialogTitle>
            <AlertDialogDescription>
              {apagando && `${apagando.responsavel}, ${horaCurta(apagando.hora_inicio)} a ${horaCurta(apagando.hora_fim)}. A reserva some da agenda. Para manter o registro, use Cancelar.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar</AlertDialogCancel>
            <AlertDialogAction onClick={aoApagar} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Apagar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
