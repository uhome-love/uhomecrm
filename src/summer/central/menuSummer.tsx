import { Sun } from "lucide-react";
import type { ReactNode } from "react";
import { isSummer } from "../config";
import "../summer.css";

export const ROTA_SUMMER = "/campanha-summer";

interface Item { label: string; path: string; icon: ReactNode; badge?: string | number }
interface Grupo { title: string; items: Item[] }

/** Põe "Campanha Summer 2027" no primeiro grupo do menu (logo após o 1º item) durante a campanha. RH não vê. */
export function withSummerMenu<G extends Grupo>(grupos: G[], role: string): G[] {
  if (role === "rh" || !isSummer()) return grupos;
  if (grupos.some((g) => g.items.some((i) => i.path === ROTA_SUMMER))) return grupos;
  return grupos.map((g, idx) => {
    if (idx !== 0) return g;
    const item: Item = { label: "Campanha Summer 2027", path: ROTA_SUMMER, icon: <Sun size={15} strokeWidth={1.75} className="text-current" /> };
    return { ...g, items: [g.items[0], item, ...g.items.slice(1)].filter(Boolean) };
  });
}
