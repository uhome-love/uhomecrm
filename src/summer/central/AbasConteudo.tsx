import { Copy, Download, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { conteudo, FORMATOS, urlDoCard, type TextoSummer } from "./conteudo";
import { baixarCard, copiarTexto, mandarNoWhatsApp } from "./compartilhar";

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

/** Aba Mensagens: textos prontos para copiar. */
export function AbaMensagens() {
  return (
    <div className="space-y-5">
      <Aviso />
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
