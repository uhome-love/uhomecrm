import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, ShoppingBag, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { fmtMoney } from "@/lib/fmtMoney";
import { formatBRT } from "@/lib/brtTime";
import { valorSugerido } from "@/lib/jornadaNegocio";
import { ETAPAS_NOVA_COMPRA, negociacaoAberta, podeIniciarNovaCompra, resumoCompra, vendasAssinadas, type CompraCliente } from "@/lib/novaCompra";
import { JornadaNegocioForm } from "./JornadaNegocioForm";

interface Props { leadId: string; compras: CompraCliente[]; etapaTipo?: string | null; onChanged: () => void }

/** Lista as compras do cliente e concentra as duas ações de quem já comprou: abrir nova compra e encerrar a negociação em andamento. */
export function ComprasDoCliente({ leadId, compras, etapaTipo, onChanged }: Props) {
  const cache = useQueryClient();
  const [abrindo, setAbrindo] = useState(false);
  const [etapa, setEtapa] = useState<{ id: string; tipo: string } | null>(null);
  const [encerrar, setEncerrar] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const vendas = vendasAssinadas(compras);
  const aberta = negociacaoAberta(compras);
  const podeAbrir = etapaTipo === "venda" && podeIniciarNovaCompra(compras);
  const etapas = useQuery({
    queryKey: ["etapas-nova-compra"], enabled: abrindo, staleTime: 300_000,
    queryFn: async () => {
      const r = await supabase.from("pipeline_stages").select("id,tipo").eq("pipeline_tipo", "leads").eq("ativo", true).in("tipo", ETAPAS_NOVA_COMPRA.map(e => e.tipo));
      if (r.error) throw r.error;
      return r.data ?? [];
    },
  });
  if (!vendas.length) return null;

  async function confirmarEncerramento() {
    setSalvando(true); setErro("");
    const r = await supabase.rpc("encerrar_nova_negociacao", { p_lead_id: leadId, p_motivo: motivo.trim() });
    setSalvando(false);
    if (r.error) { setErro(r.error.message); return; }
    toast.success("Negociação encerrada. O cliente voltou para Ganho.");
    setEncerrar(false); setMotivo("");
    await Promise.all([cache.invalidateQueries({ queryKey: ["jornada-negocio", leadId] }), cache.invalidateQueries({ queryKey: ["negocios-board"] })]);
    window.dispatchEvent(new CustomEvent("pipeline-reload"));
    onChanged();
  }

  if (abrindo && etapa) return <section className="space-y-3 border-t border-border pt-4">
    <JornadaNegocioForm key={etapa.id} leadId={leadId} etapaId={etapa.id} tipo={etapa.tipo} novaCompra
      onCancel={() => setEtapa(null)} onSaved={() => { setAbrindo(false); setEtapa(null); onChanged(); }} />
  </section>;

  return <section className="space-y-3 border-t border-border pt-4">
    <h3 className="flex items-center gap-2 text-sm font-semibold"><ShoppingBag className="size-4 text-primary" />Compras deste cliente</h3>
    <ul className="space-y-2">{compras.map(c => <li key={c.id} className="flex items-start justify-between gap-3 rounded-lg border border-border bg-muted/40 p-3 text-sm">
      <div className="min-w-0"><p className="break-words font-medium">{resumoCompra(c)}</p>
        <p className="text-xs text-muted-foreground">{[valorSugerido(c) ? fmtMoney(valorSugerido(c), "exact") : null, c.data_assinatura ? `assinada em ${formatBRT(`${c.data_assinatura}T12:00:00-03:00`, "dd/MM/yyyy")}` : null].filter(Boolean).join(" · ") || "Valor a definir"}</p></div>
      <Badge variant={c.fase === "ganho" ? "secondary" : "outline"} className="shrink-0">{c.fase === "ganho" ? "Ganho" : "Em andamento"}</Badge>
    </li>)}</ul>

    {podeAbrir && !abrindo && <Button variant="outline" className="w-full" onClick={() => setAbrindo(true)}><Plus className="mr-2 size-4" />Registrar nova compra</Button>}
    {podeAbrir && abrindo && <div className="space-y-2 rounded-lg border border-border p-3">
      <p className="text-sm font-medium">Em que etapa está a nova compra?</p>
      <p className="text-xs text-muted-foreground">A venda já assinada continua em Vendas e no Financeiro. A nova compra terá a própria intermediação e o próprio comprovante.</p>
      {etapas.isPending ? <Loader2 className="size-4 animate-spin text-primary" /> : etapas.error ? <p role="alert" className="text-sm text-destructive">Não foi possível carregar as etapas.</p> :
        <div className="flex flex-wrap gap-2">{ETAPAS_NOVA_COMPRA.map(e => { const s = etapas.data?.find(x => x.tipo === e.tipo); return s ? <Button key={e.tipo} variant="outline" size="sm" className="min-h-10" onClick={() => setEtapa({ id: s.id, tipo: s.tipo })}>{e.label}</Button> : null; })}</div>}
      <Button variant="ghost" size="sm" onClick={() => setAbrindo(false)}>Cancelar</Button>
    </div>}

    {aberta && <Button variant="outline" className="w-full text-destructive" onClick={() => { setErro(""); setEncerrar(true); }}><XCircle className="mr-2 size-4" />Encerrar esta negociação</Button>}

    <Dialog open={encerrar} onOpenChange={o => { if (!salvando) setEncerrar(o); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>Encerrar esta negociação</DialogTitle>
          <DialogDescription>{aberta ? resumoCompra(aberta) : ""} será marcada como perdida e o cliente volta para Ganho com a venda anterior. Nada muda na venda já assinada.</DialogDescription></DialogHeader>
        <div className="space-y-1.5"><Label htmlFor="encerrar-motivo">Motivo</Label>
          <Textarea id="encerrar-motivo" value={motivo} onChange={e => setMotivo(e.target.value)} rows={3} maxLength={1000} placeholder="Ex: cliente desistiu da segunda unidade" /></div>
        {erro && <p role="alert" className="text-sm text-destructive">{erro}</p>}
        <DialogFooter><Button variant="outline" disabled={salvando} onClick={() => setEncerrar(false)}>Cancelar</Button>
          <Button variant="destructive" disabled={salvando || motivo.trim().length < 10} onClick={() => void confirmarEncerramento()}>{salvando && <Loader2 className="mr-2 size-4 animate-spin" />}Encerrar negociação</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  </section>;
}
