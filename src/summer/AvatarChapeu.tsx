import { iniciais } from "./missao";

/** Foto (ou iniciais) do corretor com chapéu de palha; `colar` põe o colar havaiano em volta. */
export function AvatarChapeu({ nome, foto, tamanho = 112, colar = false }: { nome: string; foto?: string | null; tamanho?: number; colar?: boolean }) {
  return (
    <div className="relative mx-auto" style={{ width: tamanho, height: tamanho }}>
      {colar && <img src="/summer/colar.svg" alt="" aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 max-w-none -translate-x-1/2 -translate-y-1/2 select-none" style={{ width: tamanho * 1.55 }} />}
      {foto
        ? <img src={foto} alt="" className="relative h-full w-full rounded-full border-4 border-white object-cover shadow-md" />
        : (
          <div className="summer-ceu summer-titulo relative flex h-full w-full items-center justify-center rounded-full border-4 border-white font-extrabold shadow-md"
            style={{ fontSize: tamanho * 0.32, color: "var(--summer-azul)" }}>
            {iniciais(nome)}
          </div>
        )}
      <img src="/summer/chapeu.svg" alt="" aria-hidden className="pointer-events-none absolute left-1/2 max-w-none -translate-x-1/2 select-none" style={{ width: tamanho * 0.98, top: -tamanho * 0.3 }} />
    </div>
  );
}
