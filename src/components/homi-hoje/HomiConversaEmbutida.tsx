import { useState } from "react";
import { Mic, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Fase 1 do protótipo: respostas fixas, sem IA e sem chamar o servidor.
interface Msg { de: "homi" | "eu"; texto: string }

function respostaFixa(pergunta: string): string {
  const p = pergunta.toLowerCase();
  if (p.includes("visita")) return "Para marcar duas visitas hoje, comece pela Mariana (registre a visita de ontem) e ligue para a Fernanda, que chegou há 40 min. Depois, tente a Juliana: está há 9 dias sem contato.";
  if (p.includes("roleta")) return "Falta 1 visita realizada para você se credenciar na Roleta. Confirme a visita do Carlos às 15h.";
  return "Sugiro começar pela lista \"Por onde começar\": primeiro registre a visita pendente, depois faça contato com os leads novos.";
}

export default function HomiConversaEmbutida() {
  const [msgs, setMsgs] = useState<Msg[]>([{ de: "homi", texto: "Oi! Me pergunte algo, por exemplo: \"quero marcar duas visitas hoje, por onde começo?\"" }]);
  const [texto, setTexto] = useState("");

  const enviar = () => {
    const t = texto.trim();
    if (!t) return;
    setMsgs((m) => [...m, { de: "eu", texto: t }, { de: "homi", texto: respostaFixa(t) }]);
    setTexto("");
  };

  return (
    <section aria-labelledby="conversa-titulo" className="rounded-xl border border-homi-border bg-card p-3 md:p-4">
      <h2 id="conversa-titulo" className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Conversa com o HOMI</h2>
      <div className="mb-3 max-h-72 space-y-2 overflow-y-auto">
        {msgs.map((m, i) => (
          <p key={i} className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${m.de === "eu" ? "ml-auto bg-primary text-primary-foreground" : "bg-homi-soft text-foreground"}`}>{m.texto}</p>
        ))}
      </div>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); enviar(); }}>
        <Input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Pergunte ao HOMI..." aria-label="Pergunte ao HOMI" />
        <Button type="button" variant="outline" size="icon" disabled title="Áudio em breve" aria-label="Áudio em breve"><Mic className="h-4 w-4" /></Button>
        <Button type="submit" size="icon" aria-label="Enviar"><Send className="h-4 w-4" /></Button>
      </form>
      <p className="mt-1 text-[11px] text-muted-foreground">Protótipo: respostas de exemplo. Áudio em breve.</p>
    </section>
  );
}
