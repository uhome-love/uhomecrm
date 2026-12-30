import { useState } from "react";
import { Copy, Download, Send } from "lucide-react";
import { todayBRT } from "@/lib/brtTime";
import { Button } from "@/components/ui/button";
import { conteudo, FORMATOS, urlDoCard, type TextoSummer } from "./conteudo";
import { baixarCard, copiarTexto, mandarNoWhatsApp } from "./compartilhar";
import { semanaDaCampanha } from "../mural";

function Aviso() {
  return <p className="summer-areia rounded-xl px-4 py-3 text-sm font-semibold">⚠️ {conteudo.aviso}</p>;
}

/** Aba Produtos: os 8 empreendimentos da campanha, com gancho e mensagem pronta. */
export function AbaProdutos() {
  return (
    <div className="space-y-4">
      <Aviso />
      <div className="grid gap-3 md:grid-cols-2">
        {conteudo.produtos.map((p) => (
          <article key={p.id} className="rounded-2xl border bg-card p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-primary">{p.construtora} · {p.bairro}</p>
            <h3 className="summer-titulo mt-0.5 text-lg font-extrabold text-foreground">{p.nome}</h3>
            <p className="text-sm text-muted-foreground">{p.resumo}</p>
            <p className="mt-2 text-sm font-semibold text-foreground">“{p.gancho}”</p>
            <p className="mt-3 whitespace-pre-line rounded-xl bg-muted/50 p-3 text-sm">{p.mensagem}</p>
            <Button size="sm" variant="outline" className="mt-3" onClick={() => copiarTexto(p.mensagem)}>
              <Copy className="mr-1.5 h-4 w-4" />Copiar mensagem
            </Button>
          </article>
        ))}
      </div>
    </div>
  );
}

/** Aba Cards: 3 imagens por produto, com baixar e mandar no WhatsApp. */
export function AbaCards() {
  return (
    <div className="space-y-6">
      {conteudo.produtos.map((p) => (
        <section key={p.id}>
          <h3 className="summer-titulo mb-2 text-base font-extrabold text-foreground">{p.nome}</h3>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {FORMATOS.map((f) => {
              const url = urlDoCard(p.cards[f.chave]);
              if (!url) return null;
              const nome = `${p.id}-${f.rotulo.toLowerCase()}.jpg`;
              return (
                <figure key={f.chave} className="overflow-hidden rounded-2xl border bg-card">
                  <img src={url} alt={`Card ${f.rotulo} do ${p.nome}`} loading="lazy" className="aspect-square w-full bg-muted object-contain" />
                  <figcaption className="space-y-2 p-3">
                    <p className="text-xs font-semibold text-muted-foreground">{f.rotulo}</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <Button size="sm" variant="outline" onClick={() => baixarCard(url, nome)} aria-label={`Baixar card ${f.rotulo} do ${p.nome}`}>
                        <Download className="mr-1.5 h-4 w-4" />Baixar
                      </Button>
                      <Button size="sm" onClick={() => mandarNoWhatsApp(url, nome, p.mensagem)} aria-label={`Mandar card ${f.rotulo} do ${p.nome} no WhatsApp`}>
                        <Send className="mr-1.5 h-4 w-4" />WhatsApp
                      </Button>
                    </div>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

function Texto({ t }: { t: TextoSummer }) {
  return (
    <article className="rounded-2xl border bg-card p-4">
      <h4 className="summer-titulo text-sm font-extrabold text-foreground">{t.titulo}</h4>
      <p className="text-xs text-muted-foreground">{t.quando}</p>
      <p className="mt-2 whitespace-pre-line rounded-xl bg-muted/50 p-3 text-sm">{t.texto}</p>
      <Button size="sm" variant="outline" className="mt-3" onClick={() => copiarTexto(t.texto)} aria-label={`Copiar mensagem: ${t.titulo}`}>
        <Copy className="mr-1.5 h-4 w-4" />Copiar
      </Button>
    </article>
  );
}

/** Disparo da semana: uma mensagem por produto, só para copiar (nenhum envio automático). */
function DisparoDaSemana() {
  const atual = semanaDaCampanha(todayBRT());
  const [semana, setSemana] = useState(atual);
  const info = conteudo.semanas[semana - 1];
  return (
    <section aria-label="Disparo da semana">
      <h3 className="summer-titulo text-base font-extrabold text-foreground">Disparo da semana</h3>
      <p className="mb-2 text-xs text-muted-foreground">Copie a mensagem e envie você mesmo no dia indicado. Nada é enviado automaticamente.</p>
      <div className="mb-3 flex flex-wrap gap-2" role="tablist" aria-label="Semanas do disparo">
        {conteudo.semanas.map((_, i) => (
          <button key={i} type="button" role="tab" aria-selected={i + 1 === semana} onClick={() => setSemana(i + 1)}
            className={`rounded-full border px-3 py-1.5 text-xs font-bold ${i + 1 === semana ? "border-primary bg-primary text-primary-foreground" : "bg-card text-foreground hover:bg-muted"}`}>
            Semana {i + 1}{i + 1 === atual ? " · atual" : ""}
          </button>
        ))}
      </div>
      {info && <p className="summer-ceu mb-3 rounded-xl px-4 py-2 text-sm font-semibold">Semana {semana} · {info.periodo} · {info.disparo}</p>}
      <div className="grid gap-3 md:grid-cols-2">
        {conteudo.produtos.map((p) => {
          const texto = p.disparos_semana?.[semana - 1];
          if (!texto) return null;
          return (
            <article key={p.id} className="rounded-2xl border bg-card p-4">
              <h4 className="summer-titulo text-sm font-extrabold text-foreground">{p.nome}</h4>
              <p className="text-xs text-muted-foreground">Dia do disparo: {p.dia_do_disparo}</p>
              <p className="mt-2 whitespace-pre-line rounded-xl bg-muted/50 p-3 text-sm">{texto}</p>
              <Button size="sm" variant="outline" className="mt-3" onClick={() => copiarTexto(texto)} aria-label={`Copiar disparo da semana ${semana}: ${p.nome}`}>
                <Copy className="mr-1.5 h-4 w-4" />Copiar
              </Button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

/** Aba Mensagens: textos prontos para copiar. */
export function AbaMensagens() {
  return (
    <div className="space-y-5">
      <Aviso />
      <DisparoDaSemana />
      <section>
        <h3 className="summer-titulo mb-2 text-base font-extrabold text-foreground">Mensagens da campanha</h3>
        <div className="grid gap-3 md:grid-cols-2">{conteudo.mensagens.map((t) => <Texto key={t.titulo} t={t} />)}</div>
      </section>
      <section>
        <h3 className="summer-titulo mb-2 text-base font-extrabold text-foreground">Para a base antiga</h3>
        <div className="grid gap-3 md:grid-cols-2">{conteudo.base_antiga.map((t) => <Texto key={t.titulo} t={t} />)}</div>
      </section>
    </div>
  );
}
