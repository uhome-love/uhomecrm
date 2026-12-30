import { useEffect, useState } from "react";
import { EVENTO_SUMMER, efeitosLigados, isSummer } from "./config";

function prefereMenosMovimento(): boolean {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

/** ativo = período (ou prévia do admin); efeitos = ativo + usuário não desligou; movimento = efeitos + sem "reduzir movimento". */
export function useSummer() {
  const [ativo, setAtivo] = useState(() => isSummer());
  const [ligado, setLigado] = useState(efeitosLigados);
  const [menosMovimento, setMenosMovimento] = useState(prefereMenosMovimento);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const atualizar = () => setMenosMovimento(media.matches);
    atualizar();
    media.addEventListener("change", atualizar);
    return () => media.removeEventListener("change", atualizar);
  }, []);
  useEffect(() => {
    const h = () => { setLigado(efeitosLigados()); setAtivo(isSummer()); };
    window.addEventListener(EVENTO_SUMMER, h);
    h(); // a prévia pode ter mudado entre a primeira renderização e este efeito
    return () => window.removeEventListener(EVENTO_SUMMER, h);
  }, []);
  const efeitos = ativo && ligado;
  return { ativo, efeitos, movimento: efeitos && !menosMovimento };
}
