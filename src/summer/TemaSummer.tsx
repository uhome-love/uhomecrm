import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import "./summer.css";
import { useSummer } from "./useSummer";
import { diasAteFim, previaLigada, setPrevia } from "./config";
import { useUserRole } from "@/hooks/useUserRole";

/** Faixa listrada no topo durante o Summer. */
export function FaixaSummer() {
  const { efeitos } = useSummer();
  if (!efeitos) return null;
  return <div aria-hidden className="summer-faixa" />;
}

/** Símbolo "Summer 2027" ao lado do logo no menu. */
export function SimboloSummer({ className = "", texto = true }: { className?: string; texto?: boolean }) {
  const { efeitos } = useSummer();
  if (!efeitos) return null;
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`} title="Campanha Summer Uhome 2027">
      <img src="/summer/simbolo_cor.svg" alt="" aria-hidden className="h-7 w-auto select-none" />
      {texto && (
        <span className="summer-titulo text-[10px] font-extrabold uppercase leading-[1.05] tracking-[0.14em] text-primary">
          Summer<br />2027
        </span>
      )}
    </span>
  );
}

/**
 * Prévia antes de 04/01: `?summer=previa` liga e `?summer=off` desliga, só para admin e só neste aparelho.
 * Para qualquer outro papel, o aparelho é limpo a cada carregamento.
 */
export function PreviaSummer() {
  const [params] = useSearchParams();
  const { roles, loading } = useUserRole();
  const pedido = params.get("summer");
  const admin = roles.includes("admin");
  useEffect(() => {
    if (loading || roles.length === 0) return; // papel ainda desconhecido: não mexe
    if (!admin) {
      if (previaLigada()) setPrevia(false);
      return;
    }
    if (pedido === "previa" && !previaLigada()) setPrevia(true);
    if (pedido === "off" && previaLigada()) setPrevia(false);
  }, [pedido, admin, loading, roles.length]);
  return null;
}

/** Homi de verão na saudação. O pai define posição e tamanho. */
export function HomiSummer({ className = "" }: { className?: string }) {
  const { efeitos } = useSummer();
  if (!efeitos) return null;
  return <img src="/summer/homi_verao.webp" alt="" aria-hidden className={`pointer-events-none select-none object-contain ${className}`} />;
}

/** Chip "Faltam N dias para 28/02". */
export function ChipDiasSummer({ className = "" }: { className?: string }) {
  const { efeitos } = useSummer();
  if (!efeitos) return null;
  return <span className={`summer-chip rounded-full px-2.5 py-0.5 text-[11px] font-bold ${className}`}>☀️ Faltam {diasAteFim()} dias para 28/02</span>;
}
