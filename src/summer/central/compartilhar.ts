import { toast } from "sonner";

/** Baixa o card para o aparelho. */
export async function baixarCard(url: string, nome: string) {
  try {
    const blob = await (await fetch(url)).blob();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = nome;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 4000);
    toast.success("Card baixado.");
  } catch {
    window.open(url, "_blank", "noopener");
  }
}

/** Manda no WhatsApp: no celular compartilha a imagem; no computador baixa a imagem e abre o WhatsApp com o texto. */
export async function mandarNoWhatsApp(url: string, nome: string, texto: string) {
  try {
    const blob = await (await fetch(url)).blob();
    const arquivo = new File([blob], nome, { type: blob.type || "image/jpeg" });
    if (navigator.canShare?.({ files: [arquivo] })) {
      await navigator.share({ files: [arquivo], text: texto });
      return;
    }
  } catch (e) {
    if ((e as DOMException)?.name === "AbortError") return;
  }
  await baixarCard(url, nome);
  window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
  toast.message("Anexe a imagem baixada na conversa do WhatsApp.");
}

export async function copiarTexto(texto: string) {
  try {
    await navigator.clipboard.writeText(texto);
    toast.success("Mensagem copiada.");
  } catch {
    toast.error("Não foi possível copiar. Selecione o texto e copie manualmente.");
  }
}
