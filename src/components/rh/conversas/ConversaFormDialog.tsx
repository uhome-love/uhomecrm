import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CampoDataBR } from "@/components/filtros/CampoDataBR";
import { TIPOS_CONVERSA, type Colaborador } from "@/lib/rhConversas";
import { todayBRT } from "@/lib/brtTime";
import type { ConversaForm, RhConversa } from "@/hooks/useRhConversas";

interface Props {
  aberto: boolean;
  onFechar: () => void;
  /** Conversa em edição; ausente = nova conversa. */
  conversa?: RhConversa | null;
  /** Pessoa já escolhida (pasta aberta). */
  pessoaId?: string | null;
  pessoas: Colaborador[];
  salvando: boolean;
  onSalvar: (form: ConversaForm) => void;
}

const vazio = (pessoaId?: string | null): ConversaForm => ({
  colaborador_id: pessoaId ?? "",
  colaborador_nome: "",
  data_conversa: todayBRT(),
  tipo: "feedback",
  resumo: "",
  proximos_passos: "",
  proxima_conversa: "",
});

export function ConversaFormDialog({ aberto, onFechar, conversa, pessoaId, pessoas, salvando, onSalvar }: Props) {
  const [form, setForm] = useState<ConversaForm>(vazio(pessoaId));
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!aberto) return;
    setErro("");
    setForm(
      conversa
        ? {
            colaborador_id: conversa.colaborador_id,
            colaborador_nome: conversa.colaborador_nome,
            data_conversa: conversa.data_conversa,
            tipo: conversa.tipo,
            resumo: conversa.resumo ?? "",
            proximos_passos: conversa.proximos_passos ?? "",
            proxima_conversa: conversa.proxima_conversa ?? "",
          }
        : vazio(pessoaId),
    );
  }, [aberto, conversa, pessoaId]);

  const muda = (campos: Partial<ConversaForm>) => setForm((f) => ({ ...f, ...campos }));
  const pessoa = pessoas.find((p) => p.id === form.colaborador_id);
  const nomeFixo = conversa?.colaborador_nome ?? (pessoaId ? pessoa?.nome : null);

  const enviar = () => {
    if (!form.colaborador_id) { setErro("Escolha a pessoa."); return; }
    if (!form.resumo.trim()) { setErro("Escreva o resumo da conversa."); return; }
    onSalvar({ ...form, colaborador_nome: conversa?.colaborador_nome ?? pessoa?.nome ?? "" });
  };

  return (
    <Dialog open={aberto} onOpenChange={(o) => !o && onFechar()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{conversa ? "Editar conversa" : "Nova conversa 1:1"}</DialogTitle>
          <DialogDescription>{nomeFixo ? `Pasta de ${nomeFixo}` : "Escolha a pessoa e registre a conversa."}</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          {!nomeFixo && (
            <div className="space-y-1">
              <Label htmlFor="conv-pessoa">Pessoa</Label>
              <Select value={form.colaborador_id} onValueChange={(v) => muda({ colaborador_id: v })}>
                <SelectTrigger id="conv-pessoa" className="h-10"><SelectValue placeholder="Selecionar..." /></SelectTrigger>
                <SelectContent className="max-h-[260px]">
                  {pessoas.map((p) => <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <CampoDataBR id="conv-data" label="Data" value={form.data_conversa} onChange={(v) => muda({ data_conversa: v })} />
            <div className="space-y-1">
              <Label htmlFor="conv-tipo">Tipo</Label>
              <Select value={form.tipo} onValueChange={(v) => muda({ tipo: v })}>
                <SelectTrigger id="conv-tipo" className="h-10"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TIPOS_CONVERSA.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="conv-resumo">Resumo da conversa</Label>
            <Textarea id="conv-resumo" value={form.resumo} onChange={(e) => muda({ resumo: e.target.value })} className="min-h-[110px]" placeholder="O que foi conversado..." />
          </div>
          <div className="space-y-1">
            <Label htmlFor="conv-combinados">Combinados (opcional)</Label>
            <Textarea id="conv-combinados" value={form.proximos_passos} onChange={(e) => muda({ proximos_passos: e.target.value })} className="min-h-[70px]" placeholder="O que ficou combinado..." />
          </div>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <CampoDataBR id="conv-proxima" label="Próxima conversa (opcional)" value={form.proxima_conversa} onChange={(v) => muda({ proxima_conversa: v })} />
            </div>
            {form.proxima_conversa && (
              <Button type="button" variant="ghost" className="h-10" onClick={() => muda({ proxima_conversa: "" })}>Limpar</Button>
            )}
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
