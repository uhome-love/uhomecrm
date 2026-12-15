import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { todayBRT } from "@/lib/brtTime";
import { abaDaPessoa, dataBR, montarPastas, type AbaConversas, type FiltroPessoas } from "@/lib/rhConversas";
import { useRhColaboradores, useRhConversaMutations, useRhConversas, type ConversaForm, type RhConversa } from "@/hooks/useRhConversas";
import { PastasLista } from "@/components/rh/conversas/PastasLista";
import { PastaAberta } from "@/components/rh/conversas/PastaAberta";
import { ConversaFormDialog } from "@/components/rh/conversas/ConversaFormDialog";

export default function RhConversas() {
  const [params, setParams] = useSearchParams();
  const aba: AbaConversas = params.get("aba") === "gerentes" ? "gerentes" : "corretores";
  const filtro: FiltroPessoas = params.get("filtro") === "desligados" ? "desligados" : "ativos";
  const busca = params.get("busca") ?? "";
  const pessoaId = params.get("pessoa");
  const muda = (campos: Record<string, string | null>) =>
    setParams((prev) => {
      const p = new URLSearchParams(prev);
      for (const [k, v] of Object.entries(campos)) v ? p.set(k, v) : p.delete(k);
      return p;
    }, { replace: true });

  const pessoasQ = useRhColaboradores();
  const conversasQ = useRhConversas();
  const { salvar, apagar } = useRhConversaMutations();
  const [form, setForm] = useState<{ aberto: boolean; conversa?: RhConversa | null; pessoaId?: string | null }>({ aberto: false });
  const [apagando, setApagando] = useState<RhConversa | null>(null);

  const pessoas = pessoasQ.data ?? [];
  const conversas = conversasQ.data ?? [];
  const hoje = todayBRT();
  const pastas = useMemo(() => montarPastas(pessoas, conversas, { aba, filtro, busca }), [pessoas, conversas, aba, filtro, busca]);
  const total = (a: AbaConversas) => montarPastas(pessoas, conversas, { aba: a, filtro }).length;
  const aberta = pastas.find((p) => p.pessoa.id === pessoaId) ?? null;
  const pessoasNovas = pessoas.filter((p) => p.ativo && p.grupo !== "outro" && abaDaPessoa(p) === aba);

  const aoSalvar = (dados: ConversaForm) =>
    salvar.mutate({ id: form.conversa?.id, form: dados }, {
      onSuccess: () => {
        toast.success(form.conversa ? "Conversa atualizada" : "Conversa registrada");
        if (!form.conversa) muda({ pessoa: dados.colaborador_id });
        setForm({ aberto: false });
      },
      onError: (e) => toast.error("Não foi possível salvar: " + e.message),
    });

  const aoApagar = () => {
    if (!apagando) return;
    apagar.mutate(apagando.id, {
      onSuccess: () => { toast.success("Conversa apagada"); setApagando(null); },
      onError: (e) => toast.error("Não foi possível apagar: " + e.message),
    });
  };

  const erro = pessoasQ.error ?? conversasQ.error;
  const carregando = pessoasQ.isLoading || conversasQ.isLoading;

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground">Conversas 1:1</h1>
          <p className="text-sm text-muted-foreground">Histórico de conversas do RH com cada pessoa</p>
        </div>
        <Button onClick={() => setForm({ aberto: true, pessoaId: aberta?.pessoa.id ?? null })} className="h-10 shrink-0 gap-1">
          <Plus className="h-4 w-4" /> Nova conversa
        </Button>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Tabs value={aba} onValueChange={(v) => muda({ aba: v === "gerentes" ? "gerentes" : null, pessoa: null })}>
          <TabsList className="grid w-full grid-cols-2 md:w-auto">
            <TabsTrigger value="corretores">Corretores · {total("corretores")}</TabsTrigger>
            <TabsTrigger value="gerentes">Gerentes · {total("gerentes")}</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex gap-2">
          <div className="relative flex-1 md:w-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input aria-label="Buscar pessoa" placeholder="Buscar pessoa..." value={busca} onChange={(e) => muda({ busca: e.target.value || null })} className="h-10 pl-9" />
          </div>
          <Select value={filtro} onValueChange={(v) => muda({ filtro: v === "desligados" ? v : null, pessoa: null })}>
            <SelectTrigger className="h-10 w-[130px]" aria-label="Ativos ou desligados"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ativos">Ativos</SelectItem>
              <SelectItem value="desligados">Desligados</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {erro ? (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          Não foi possível carregar as conversas: {erro.message}
        </p>
      ) : carregando ? (
        <p className="p-8 text-center text-sm text-muted-foreground">Carregando...</p>
      ) : (
        <div className="grid items-start gap-4 md:grid-cols-[340px_1fr]">
          <div className={cn(aberta && "hidden md:block")}>
            <PastasLista pastas={pastas} selecionada={pessoaId} hoje={hoje} onAbrir={(id) => muda({ pessoa: id })} />
          </div>
          {aberta ? (
            <PastaAberta
              pasta={aberta}
              onVoltar={() => muda({ pessoa: null })}
              onNova={() => setForm({ aberto: true, pessoaId: aberta.pessoa.id })}
              onEditar={(c) => setForm({ aberto: true, conversa: c })}
              onApagar={setApagando}
            />
          ) : (
            <div className="hidden rounded-xl border border-dashed bg-card p-12 text-center text-sm text-muted-foreground md:block">
              Escolha uma pasta para ver o histórico de conversas
            </div>
          )}
        </div>
      )}

      <ConversaFormDialog
        aberto={form.aberto}
        onFechar={() => setForm({ aberto: false })}
        conversa={form.conversa}
        pessoaId={form.pessoaId}
        pessoas={form.pessoaId ? pessoas : pessoasNovas}
        salvando={salvar.isPending}
        onSalvar={aoSalvar}
      />

      <AlertDialog open={!!apagando} onOpenChange={(o) => !o && setApagando(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apagar esta conversa?</AlertDialogTitle>
            <AlertDialogDescription>
              {apagando && `Conversa de ${dataBR(apagando.data_conversa)} com ${apagando.colaborador_nome}. Ela sai do histórico da pasta.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={aoApagar} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Apagar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
