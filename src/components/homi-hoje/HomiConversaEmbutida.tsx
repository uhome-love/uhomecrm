import { useEffect, useRef, useState } from "react";
import { Mic, Send } from "lucide-react";
import homiMascot from "@/assets/homi-mascot-3d.png";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saudacaoBRT, usePrimeiroNome } from "./useHomiSaudacao";

// Fase 1 do protótipo: respostas fixas, sem IA e sem chamar o servidor.
interface Msg { de: "homi" | "eu"; texto: string }

const SUGESTOES = ["Quero marcar duas visitas hoje", "O que está desatualizado?", "Me mostra os leads novos"];

function respostaFixa(pergunta: string): string {
  const p = pergunta.toLowerCase();
  if (p.includes("visita")) return "Bora! Para marcar duas visitas hoje: 1) registre a visita da Mariana de ontem, 2) ligue para a Fernanda, que chegou há 40 min, 3) tente a Juliana, que está há 9 dias sem contato.";
  if (p.includes("desatualiz")) return "Tu tens 8 leads desatualizados. Os mais urgentes: Juliana Costa (9 dias sem ação) e Roberto Alves (retorno atrasado desde ontem). Quer que eu te lembre deles depois do almoço?";
  if (p.includes("novo")) return "Chegaram 3 leads novos. A Fernanda Lima entrou há 40 min e ainda não teve contato — começa por ela enquanto está quente.";
  if (p.includes("roleta")) return "Falta 1 visita realizada para tu te credenciares na Roleta. Confirma a visita do Carlos às 15h.";
  return "Sugiro começar pela lista \"Por onde começar\" aqui embaixo: primeiro registra a visita pendente, depois fala com os leads novos.";
}

function Numero({ children }: { children: React.ReactNode }) {
  return <strong className="font-bold text-homi-text">{children}</strong>;
}

export default function HomiConversaEmbutida() {
  const primeiroNome = usePrimeiroNome();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [texto, setTexto] = useState("");
  const fimRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (msgs.length) fimRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [msgs]);

  const enviar = (valor: string) => {
    const t = valor.trim();
    if (!t) return;
    setMsgs((m) => [...m, { de: "eu", texto: t }, { de: "homi", texto: respostaFixa(t) }]);
    setTexto("");
  };

  return (
    <section aria-labelledby="conversa-titulo" className="rounded-2xl border border-homi-border bg-card p-4 shadow-sm md:p-6">
      <h2 id="conversa-titulo" className="sr-only">Conversa com o HOMI</h2>
      <div className="max-h-[26rem] space-y-3 overflow-y-auto pr-1">
        <div className="flex items-start gap-3">
          <img src={homiMascot} alt="" className="h-9 w-9 shrink-0 object-contain" />
          <p className="rounded-2xl rounded-tl-sm bg-homi-soft px-4 py-3 text-base leading-relaxed text-foreground">
            {saudacaoBRT()}, {primeiroNome}! Hoje tu tens <Numero>6 tarefas</Numero>, <Numero>2 visitas</Numero> para realizar,{" "}
            <Numero>1</Numero> para registrar, <Numero>3 leads novos</Numero> e <Numero>8 desatualizados</Numero>. Por onde a gente começa?
          </p>
        </div>
        {msgs.map((m, i) => m.de === "eu" ? (
          <p key={i} className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground">{m.texto}</p>
        ) : (
          <div key={i} className="flex items-start gap-3">
            <img src={homiMascot} alt="" className="h-9 w-9 shrink-0 object-contain" />
            <p className="max-w-[85%] rounded-2xl rounded-tl-sm bg-homi-soft px-4 py-2.5 text-sm leading-relaxed text-foreground">{m.texto}</p>
          </div>
        ))}
        <div ref={fimRef} />
      </div>
      <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); enviar(texto); }}>
        <Input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Fala com o HOMI..." aria-label="Pergunte ao HOMI" className="h-11 rounded-xl" />
        <Button type="button" variant="outline" disabled aria-label="Áudio em breve" className="h-11 shrink-0 gap-1 rounded-xl px-3">
          <Mic className="h-4 w-4" /><span className="hidden text-xs sm:inline">em breve</span>
        </Button>
        <Button type="submit" size="icon" aria-label="Enviar" className="h-11 w-11 shrink-0 rounded-xl"><Send className="h-4 w-4" /></Button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">
        {SUGESTOES.map((s) => (
          <button key={s} type="button" onClick={() => enviar(s)}
            className="rounded-full border border-homi-border bg-homi-soft px-3 py-1.5 text-xs font-medium text-homi-text transition-colors duration-fast hover:bg-homi-border/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {s}
          </button>
        ))}
      </div>
      <p className="mt-3 text-[11px] text-muted-foreground">Protótipo: respostas de exemplo. Áudio em breve.</p>
    </section>
  );
}
