import "./summer.css";

/** Carregamento de verão: Homi de óculos e colar. */
export function CarregandoSummer() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20" role="status" aria-label="Carregando">
      <img src="/summer/homi_verao.webp" alt="" className="summer-flutua h-32 w-32 object-contain" />
      <p className="summer-titulo text-xl font-extrabold text-primary">Carregando…</p>
      <div className="summer-barra-trilho h-1.5 w-48 overflow-hidden rounded-full">
        <div className="summer-carregando h-full w-1/3 rounded-full" style={{ background: "var(--summer-sol)" }} />
      </div>
    </div>
  );
}
