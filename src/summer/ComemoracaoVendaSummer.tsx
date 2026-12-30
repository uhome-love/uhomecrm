import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useSummer } from "./useSummer";
import { useMuralSummer, type VendaMural } from "./useMuralSummer";
import { vendasNovas } from "./mural";
import { corDaEquipe, guardaSol } from "./config";
import { AvatarChapeu } from "./AvatarChapeu";
import "./summer.css";

const CHAVE = "summer-vendas-vistas";

/** Tela de comemoração quando entra uma venda nova na campanha. Sem valores, com fila. Respeita o botão de efeitos. */
export function ComemoracaoVendaSummer() {
  const { efeitos, movimento } = useSummer();
  const { data } = useMuralSummer();
  const [fila, setFila] = useState<VendaMural[]>([]);

  useEffect(() => {
    if (!data) return;
    let vistas: string[] | null = null;
    try { const s = localStorage.getItem(CHAVE); vistas = s ? JSON.parse(s) : null; } catch { /* ok */ }
    const r = vendasNovas(data.map((v) => v.negocio_id), vistas);
    try { localStorage.setItem(CHAVE, JSON.stringify(r.vistas)); } catch { /* ok */ }
    if (efeitos && r.novas.length) setFila((f) => [...f, ...data.filter((v) => r.novas.includes(v.negocio_id)).slice(0, 3)]);
  }, [data, efeitos]);

  const atual = fila[0];
  useEffect(() => {
    if (!atual) return;
    const t = setTimeout(() => setFila((f) => f.slice(1)), 7000);
    return () => clearTimeout(t);
  }, [atual]);

  if (!atual) return null;
  const nomes = atual.corretores.map((c) => c.nome.split(" ")[0]).join(" & ") || "O time";
  const primeiro = atual.corretores[0];
  return (
    <div role="status" className="summer-raios fixed inset-0 z-[100] flex items-center justify-center overflow-hidden p-4" onClick={() => setFila((f) => f.slice(1))}>
      {movimento && Array.from({ length: 34 }).map((_, i) => (
        <span key={i} aria-hidden className="summer-confete" style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 9) * 0.18}s` }} />
      ))}
      <div className="relative w-full max-w-md rounded-[28px] bg-white px-6 pb-8 pt-16 text-center shadow-2xl" style={{ color: "var(--summer-oceano)" }}>
        <button aria-label="Fechar" className="absolute right-3 top-3 rounded-full p-1 opacity-60 hover:opacity-100"><X className="h-5 w-5" /></button>
        <AvatarChapeu nome={primeiro?.nome ?? nomes} foto={primeiro?.foto} tamanho={128} colar />
        <p className="summer-titulo mt-12 text-2xl font-extrabold leading-tight">
          ☀️ {nomes} {atual.corretores.length > 1 ? "fecharam" : "fechou"} venda no {atual.empreendimento}
        </p>
        <p className="summer-titulo mt-4 flex items-center justify-center gap-2 text-lg font-extrabold" style={{ color: "var(--summer-azul)" }}>
          <img src={guardaSol(corDaEquipe(atual.gerente_id))} alt="" aria-hidden className="h-9 w-9" />
          Mais um guarda-sol no mural
        </p>
      </div>
    </div>
  );
}
