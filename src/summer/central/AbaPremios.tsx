import kit from "../kit_verao_cliente.png.asset.json";
import { DEGRAUS, TEXTO_CONQUISTADO } from "../config";
import { brlCurto } from "../missao";

const ESTILO = ["bg-card border text-foreground", "summer-azul", "summer-oceano"];
const VALOR = ["R$ 500 mil", "R$ 1 milhão", "R$ 2 milhões"];

/** Prêmios e regras da campanha. vgv = VGV assinado de quem está vendo (só corretor). */
export function AbaPremios({ vgv }: { vgv?: number }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-3">
        {DEGRAUS.map((d, i) => (
          <article key={d.vgv} className={`rounded-2xl p-5 ${ESTILO[i]}`}>
            <p className="summer-titulo text-2xl font-extrabold">{VALOR[i]}</p>
            <p className="summer-titulo mt-1 font-bold">{d.emoji} {d.curto}</p>
            <p className="mt-2 text-xs opacity-80">{d.premio}</p>
            {vgv !== undefined && vgv >= d.vgv && <p className="summer-chip mt-3 inline-block rounded-full px-2.5 py-1 text-[11px] font-bold">✓ {TEXTO_CONQUISTADO}</p>}
            {vgv !== undefined && vgv < d.vgv && <p className="mt-3 text-[11px] font-semibold opacity-80">Faltam {brlCurto(d.vgv - vgv)}</p>}
          </article>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr]">
        <article className="rounded-2xl border bg-card p-5">
          <h3 className="summer-titulo text-base font-extrabold text-foreground">Como funciona</h3>
          <ul className="mt-2 divide-y text-sm font-semibold text-foreground">
            <li className="py-2.5">Prêmio liberado quando a comissão entra</li>
            <li className="py-2.5">Vale venda assinada de 04/01 a 28/02, de qualquer produto</li>
            <li className="py-2.5">Os degraus valem para o VGV de cada corretor na campanha</li>
            <li className="py-2.5">Bateu R$ 20 milhões: Churrasco Uhome</li>
            <li className="py-2.5">Toda semana: treino com uma construtora, quiz no final e prêmio oferecido pela construtora para o vencedor</li>
            <li className="py-2.5">Toda sexta: call do time, com picolé e energético</li>
            <li className="py-2.5">Cada venda: guarda-sol no mural, colar havaiano, chapéu e foto</li>
            <li className="py-2.5">Cada equipe pode ter prêmios próprios, criados pelo gerente</li>
          </ul>
        </article>
        <article className="summer-areia flex flex-col justify-between rounded-2xl p-5">
          <div>
            <h3 className="summer-titulo text-base font-extrabold">🎁 Kit Verão do cliente</h3>
            <p className="mt-1 text-sm opacity-80">Sacola, bebida e copos da Uhome para quem compra.</p>
          </div>
          <img src={kit.url} alt="Kit Verão Uhome: sacola, bebida e dois copos" loading="lazy" className="mt-3 max-h-52 self-end object-contain" />
        </article>
      </div>
    </div>
  );
}
