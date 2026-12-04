/**
 * Imprime só um pedaço da tela, fora do shell do CRM (menu, abas e a área com
 * rolagem de altura fixa, que cortava o PDF em 1 página). Copia o conteúdo para
 * o fim do <body>, esconde o resto com display:none e imprime.
 */
const CSS = `@media print{
  body.imprimir-somente > *:not(.imprimir-somente-raiz){display:none !important;}
  body.imprimir-somente, html{height:auto !important;overflow:visible !important;}
  .imprimir-somente-raiz .rx-noprint,.imprimir-somente-raiz .rg-noprint{display:none !important;}
}
.imprimir-somente-raiz{display:none;}
@media print{.imprimir-somente-raiz{display:block;}}`;

export function imprimirSomente(alvo: HTMLElement | null) {
  if (!alvo) { window.print(); return; }
  const estilo = document.createElement("style");
  estilo.textContent = CSS;
  const raiz = document.createElement("div");
  raiz.className = "imprimir-somente-raiz";
  raiz.appendChild(alvo.cloneNode(true));
  document.head.appendChild(estilo);
  document.body.appendChild(raiz);
  document.body.classList.add("imprimir-somente");
  let limpo = false;
  const limpar = () => {
    if (limpo) return;
    limpo = true;
    document.body.classList.remove("imprimir-somente");
    raiz.remove();
    estilo.remove();
    window.removeEventListener("afterprint", limpar);
  };
  window.addEventListener("afterprint", limpar);
  window.print();
  setTimeout(limpar, 1500);
}
