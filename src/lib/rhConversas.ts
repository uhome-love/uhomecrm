/** Regras de apresentação das Conversas 1:1 do RH (pastas por pessoa). */
export const TIPOS_CONVERSA = [
  { value: "feedback", label: "Feedback", classe: "border-blue-300 text-blue-700 bg-blue-50 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800" },
  { value: "pdi", label: "PDI", classe: "border-violet-300 text-violet-700 bg-violet-50 dark:bg-violet-950/40 dark:text-violet-300 dark:border-violet-800" },
  { value: "conflito", label: "Conflito", classe: "border-red-300 text-red-700 bg-red-50 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800" },
  { value: "onboarding", label: "Onboarding", classe: "border-emerald-300 text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800" },
  { value: "desligamento", label: "Desligamento", classe: "border-amber-300 text-amber-700 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800" },
  { value: "outro", label: "Outro", classe: "border-border text-muted-foreground bg-muted" },
] as const;

export const tipoInfo = (t: string) =>
  TIPOS_CONVERSA.find((x) => x.value === t) ?? TIPOS_CONVERSA[TIPOS_CONVERSA.length - 1];

export type AbaConversas = "corretores" | "gerentes";
export type FiltroPessoas = "ativos" | "desligados";

export interface Colaborador {
  id: string;
  nome: string;
  ativo: boolean;
  grupo: string; // gerente | corretor | outro
  equipe: string | null;
}

export interface ConversaResumo {
  id: string;
  colaborador_id: string;
  data_conversa: string; // yyyy-MM-dd
  tipo: string;
}

export interface Pasta<C extends ConversaResumo = ConversaResumo> {
  pessoa: Colaborador;
  conversas: C[]; // mais nova primeiro
  ultima: C | null;
}

/** Gerentes e diretoria ficam na aba Gerentes; os demais na aba Corretores. */
export const abaDaPessoa = (p: Colaborador): AbaConversas =>
  p.grupo === "gerente" ? "gerentes" : "corretores";

export function montarPastas<C extends ConversaResumo>(
  pessoas: Colaborador[],
  conversas: C[],
  opcoes: { aba: AbaConversas; filtro: FiltroPessoas; busca?: string },
): Pasta<C>[] {
  const porPessoa = new Map<string, C[]>();
  for (const c of conversas) {
    const lista = porPessoa.get(c.colaborador_id) ?? [];
    lista.push(c);
    porPessoa.set(c.colaborador_id, lista);
  }
  const busca = (opcoes.busca ?? "").trim().toLowerCase();
  return pessoas
    .filter((p) => abaDaPessoa(p) === opcoes.aba)
    .map((p) => {
      const lista = (porPessoa.get(p.id) ?? [])
        .slice()
        .sort((a, b) => b.data_conversa.localeCompare(a.data_conversa));
      return { pessoa: p, conversas: lista, ultima: lista[0] ?? null };
    })
    .filter((pasta) => {
      const temHistorico = pasta.conversas.length > 0;
      // Quem não é corretor nem gerente só ganha pasta se já tiver conversa.
      if (pasta.pessoa.grupo === "outro" && !temHistorico) return false;
      if (opcoes.filtro === "ativos") return pasta.pessoa.ativo;
      return !pasta.pessoa.ativo && temHistorico;
    })
    .filter((pasta) => !busca || pasta.pessoa.nome.toLowerCase().includes(busca))
    .sort((a, b) => a.pessoa.nome.localeCompare(b.pessoa.nome, "pt-BR"));
}

/** Dias corridos entre duas datas yyyy-MM-dd. */
export function diasEntre(de: string, ate: string): number {
  const ms = Date.parse(`${ate}T12:00:00Z`) - Date.parse(`${de}T12:00:00Z`);
  return Math.round(ms / 86_400_000);
}

export const dataBR = (d: string) => d.split("-").reverse().join("/");

export const iniciais = (nome: string) =>
  nome.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("") || "?";
