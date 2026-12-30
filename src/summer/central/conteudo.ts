import bruto from "./conteudo.json";

export interface ProdutoSummer {
  id: string; nome: string; construtora: string; bairro: string; gancho: string; resumo: string; mensagem: string;
  cards: { post: string; story: string; whatsapp: string };
  /** Uma mensagem por semana da campanha (índice 0 = semana de 04/01). Só para copiar. */
  disparos_semana: string[];
  dia_do_disparo: string;
}
export interface TextoSummer { titulo: string; quando: string; texto: string }
export interface SemanaSummer { periodo: string; tema: string; disparo: string; treino_parceiro: string; treino_produto: string }

export const conteudo = bruto as {
  motivo: string; aviso: string; sexta: string;
  produtos: ProdutoSummer[]; mensagens: TextoSummer[]; base_antiga: TextoSummer[]; semanas: SemanaSummer[];
};

// Cards hospedados fora do repositório: um ponteiro .asset.json por imagem.
const ponteiros = import.meta.glob<{ url: string }>("../cards/*.asset.json", { eager: true, import: "default" });
const porArquivo = new Map(Object.entries(ponteiros).map(([caminho, p]) => [caminho.split("/").pop()!.replace(".asset.json", ""), p.url]));

/** URL de um card a partir do caminho usado no conteúdo ("cards/open-bosque_feed.jpg"). */
export const urlDoCard = (caminho: string): string | undefined => porArquivo.get(caminho.split("/").pop() ?? "");

export const FORMATOS: { chave: keyof ProdutoSummer["cards"]; rotulo: string }[] = [
  { chave: "post", rotulo: "Feed" }, { chave: "story", rotulo: "Story" }, { chave: "whatsapp", rotulo: "WhatsApp" },
];
