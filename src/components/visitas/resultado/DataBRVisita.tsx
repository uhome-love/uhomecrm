import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import { ptBR } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { withinDateBounds } from "@/lib/dateBounds";

export function dataBRParaISO(texto: string): string | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
  if (!m) return null;
  const [, d, mes, a] = m;
  const iso = `${a}-${mes}-${d}`;
  const data = new Date(`${iso}T12:00:00-03:00`);
  return Number.isFinite(data.getTime()) && data.toISOString().slice(0, 10) === iso ? iso : null;
}

/** Calendário dentro da própria janela: nunca abre atrás do bloqueio de visita. */
export function DataBRVisita({ label, value, onChange, min, max }: { label: string; value: string; onChange: (iso: string) => void; min?: string; max?: string }) {
  const [texto, setTexto] = useState("");
  const [aberto, setAberto] = useState(false);
  useEffect(() => setTexto(value ? value.split("-").reverse().join("/") : ""), [value]);
  const data = value ? new Date(`${value}T12:00:00-03:00`) : undefined;
  return <div className="min-w-0 space-y-2">
    <div className="flex min-w-0 items-center gap-1 rounded-lg border border-input bg-background">
      <input aria-label={label} inputMode="numeric" placeholder="dd/mm/aaaa" value={texto} maxLength={10} onChange={e => {
        const digits = e.target.value.replace(/\D/g, "").slice(0, 8);
        const novo = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)].filter(Boolean).join("/");
        setTexto(novo);
        const iso = dataBRParaISO(novo);
        onChange(iso && withinDateBounds(iso, min, max) ? iso : "");
      }} className="h-11 w-full min-w-0 rounded-lg bg-background px-3 text-base sm:text-sm" />
      <Button variant="ghost" size="icon" aria-label={`Calendário: ${label}`} title="Escolher data" className="shrink-0" onClick={() => setAberto(v => !v)}><CalendarDays className="size-4" /></Button>
    </div>
    {texto && !value && <p className="text-xs text-destructive">Informe uma data válida dentro do prazo permitido.</p>}
    {aberto && <Calendar mode="single" locale={ptBR} selected={data} defaultMonth={data} disabled={[...(min ? [{ before: new Date(`${min}T12:00:00-03:00`) }] : []), ...(max ? [{ after: new Date(`${max}T12:00:00-03:00`) }] : [])]} onSelect={d => {
      if (!d) return;
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      if (withinDateBounds(iso, min, max)) { onChange(iso); setAberto(false); }
    }} className="w-full" />}
  </div>;
}