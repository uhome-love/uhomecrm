import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { todayBRT } from "@/lib/brtTime";
import { useSummer } from "../useSummer";
import { semanaDaCampanha, tempoCurto } from "../mural";
import { conteudo } from "./conteudo";
import { useQuizAcoes, useQuizEstado, useQuizRanking, type ResultadoQuiz, type SemanaQuiz, type TentativaQuiz } from "./useQuizSummer";

const SEM_PREMIO = "O prêmio será anunciado no treino";
const erroDe = (e: unknown) => (e as { message?: string })?.message || "Não deu certo. Tente de novo.";

function Ranking({ semana, ativo }: { semana: SemanaQuiz; ativo: boolean }) {
  const { data, isLoading } = useQuizRanking(semana.semana, ativo);
  const medalha = ["🥇", "🥈", "🥉"];
  return (
    <aside className="rounded-2xl border bg-card p-5">
      <h3 className="summer-titulo text-lg font-extrabold text-foreground">🏆 Ranking da semana</h3>
      {isLoading ? <div className="mt-3 h-24 animate-pulse rounded-xl bg-muted" /> : !data?.length ? (
        <p className="mt-2 text-sm text-muted-foreground">{semana.status === "fechado" ? "O ranking aparece quando o quiz for liberado." : "Ninguém respondeu ainda."}</p>
      ) : (
        <ol className="mt-2 divide-y">
          {data.map((l) => (
            <li key={`${l.posicao}-${l.nome}`} className={`flex items-center justify-between gap-2 py-2.5 text-sm ${l.eu ? "font-bold text-primary" : "text-foreground"}`}>
              <span className="min-w-0 truncate">{medalha[l.posicao - 1] ?? `${l.posicao}º`} {l.nome}{l.eu ? " (você)" : ""}</span>
              <span className="shrink-0 font-semibold">{l.acertos} de {l.total} · {tempoCurto(l.tempo_ms)}</span>
            </li>
          ))}
        </ol>
      )}
      <div className="summer-areia mt-4 rounded-xl p-4">
        <p className="text-xs font-semibold opacity-70">Prêmio desta semana</p>
        <p className="summer-titulo font-extrabold">{semana.premio || SEM_PREMIO}</p>
      </div>
      <p className="mt-3 text-[11px] text-muted-foreground">Mais acertos vence; no empate, o menor tempo. Gerente, diretora e admin respondem, mas não entram no ranking.</p>
    </aside>
  );
}

function Gestao({ semana }: { semana: SemanaQuiz }) {
  const { liberar, premio, encerrar } = useQuizAcoes();
  const [texto, setTexto] = useState(semana.premio ?? "");
  useEffect(() => setTexto(semana.premio ?? ""), [semana.semana, semana.premio]);
  const rodar = (p: Promise<unknown>, ok: string) => p.then(() => toast.success(ok)).catch((e) => toast.error(erroDe(e)));
  return (
    <div className="rounded-2xl border border-dashed bg-card p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Gestão do quiz · semana {semana.semana}</p>
      <label htmlFor="premio-quiz" className="mt-2 block text-sm font-semibold">Prêmio da semana (oferecido pela construtora)</label>
      <div className="mt-1 flex flex-wrap gap-2">
        <Input id="premio-quiz" value={texto} maxLength={200} placeholder="Ex.: Vale-jantar para dois" className="min-w-[200px] flex-1"
          onChange={(e) => setTexto(e.target.value)} disabled={semana.status === "encerrado"} />
        {semana.status !== "encerrado" && (
          <Button variant="outline" disabled={premio.isPending || texto === (semana.premio ?? "")}
            onClick={() => rodar(premio.mutateAsync({ semana: semana.semana, premio: texto }), "Prêmio salvo.")}>Salvar prêmio</Button>
        )}
      </div>
      <p className="mt-1 text-[11px] text-muted-foreground">Sem prêmio preenchido, a tela mostra “{SEM_PREMIO}”.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {semana.status === "fechado" && (
          <AlertDialog>
            <AlertDialogTrigger asChild><Button disabled={liberar.isPending}>Liberar quiz</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Liberar o quiz da semana {semana.semana}?</AlertDialogTitle>
                <AlertDialogDescription>Depois de liberado, todos podem responder uma vez. Libere só depois do treino. Não dá para voltar atrás.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={() => rodar(liberar.mutateAsync({ semana: semana.semana, premio: texto }), "Quiz liberado.")}>Liberar quiz</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
        {semana.status === "aberto" && (
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="destructive" disabled={encerrar.isPending}>Encerrar</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Encerrar o quiz da semana {semana.semana}?</AlertDialogTitle>
                <AlertDialogDescription>Ninguém mais poderá enviar respostas e o ranking fica fechado. Quem abriu e não enviou fica sem nota.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={() => rodar(encerrar.mutateAsync(semana.semana), "Quiz encerrado.")}>Encerrar</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
        {semana.status === "encerrado" && <p className="text-sm font-semibold text-muted-foreground">Quiz encerrado.</p>}
      </div>
    </div>
  );
}

function Resultado({ acertos, total, tempo }: { acertos: number; total: number; tempo: number }) {
  return (
    <div className="summer-ceu rounded-2xl p-5 text-center">
      <p className="text-sm font-semibold opacity-80">Sua resposta foi registrada</p>
      <p className="summer-titulo mt-1 text-3xl font-extrabold">{acertos} de {total}</p>
      <p className="text-sm font-semibold">em {tempoCurto(tempo)}</p>
    </div>
  );
}

function Jogo({ semana }: { semana: SemanaQuiz }) {
  const { abrir, enviar } = useQuizAcoes();
  const [tentativa, setTentativa] = useState<TentativaQuiz | null>(null);
  const [respostas, setRespostas] = useState<Record<string, string>>({});
  const [indice, setIndice] = useState(0);
  const [resultado, setResultado] = useState<ResultadoQuiz | null>(null);

  useEffect(() => { setTentativa(null); setRespostas({}); setIndice(0); setResultado(null); }, [semana.semana]);

  if (resultado && tentativa) {
    return (
      <div className="space-y-4">
        <Resultado acertos={resultado.acertos} total={resultado.total} tempo={resultado.tempo_ms} />
        <ol className="space-y-2">
          {tentativa.perguntas.map((p, i) => {
            const g = resultado.gabarito.find((x) => x.id === p.id);
            const certo = !!g && g.sua === g.correta;
            return (
              <li key={p.id} className="rounded-xl border p-3 text-sm">
                <p className="font-semibold text-foreground">{i + 1}. {p.pergunta}</p>
                <p className={`mt-1 flex items-center gap-1.5 ${certo ? "text-emerald-600 dark:text-emerald-400" : "text-destructive"}`}>
                  {certo ? <Check className="h-4 w-4" aria-hidden /> : <X className="h-4 w-4" aria-hidden />}Sua resposta: {g?.sua ?? "em branco"}
                </p>
                {!certo && <p className="text-muted-foreground">Resposta certa: {g?.correta}</p>}
              </li>
            );
          })}
        </ol>
      </div>
    );
  }
  if (semana.meu?.enviado) return <Resultado acertos={semana.meu.acertos ?? 0} total={semana.meu.total ?? semana.total} tempo={semana.meu.tempo_ms ?? 0} />;
  if (semana.status === "fechado") return <p className="rounded-xl bg-muted/50 p-5 text-sm text-muted-foreground">O quiz desta semana será liberado no fim do treino. Fica de olho ☀️</p>;
  if (semana.status === "encerrado") return <p className="rounded-xl bg-muted/50 p-5 text-sm text-muted-foreground">Este quiz já foi encerrado.</p>;

  if (!tentativa) {
    return (
      <div className="rounded-xl bg-muted/50 p-5">
        <p className="summer-titulo text-lg font-extrabold text-foreground">Pronto para o quiz?</p>
        <p className="mt-1 text-sm text-muted-foreground">São {semana.total} perguntas. Você tem uma tentativa e o relógio começa quando você clicar em começar.</p>
        <Button className="mt-4" disabled={abrir.isPending}
          onClick={() => abrir.mutateAsync(semana.semana).then(setTentativa).catch((e) => toast.error(erroDe(e)))}>
          {abrir.isPending ? "Abrindo..." : semana.meu ? "Continuar quiz" : "Começar quiz"}
        </Button>
      </div>
    );
  }

  const p = tentativa.perguntas[indice];
  const ultima = indice === tentativa.perguntas.length - 1;
  const escolhida = respostas[p.id];
  const avancar = () => {
    if (!ultima) { setIndice((i) => i + 1); return; }
    enviar.mutateAsync({ semana: semana.semana, respostas }).then(setResultado).catch((e) => toast.error(erroDe(e)));
  };
  return (
    <div>
      <p className="text-sm font-bold text-primary">Quiz da semana {semana.semana} · {semana.tema} · pergunta {indice + 1} de {tentativa.perguntas.length}</p>
      <h3 className="summer-titulo mt-2 text-2xl font-extrabold leading-tight text-foreground">{p.pergunta}</h3>
      <div role="radiogroup" aria-label={p.pergunta} className="mt-4 space-y-2.5">
        {p.opcoes.map((o) => (
          <button key={o} type="button" role="radio" aria-checked={escolhida === o}
            onClick={() => setRespostas((r) => ({ ...r, [p.id]: o }))}
            className={`w-full rounded-xl border-2 px-4 py-3.5 text-left text-base font-bold transition-colors ${escolhida === o ? "border-primary bg-primary/10 text-foreground" : "border-border bg-card text-foreground hover:bg-muted"}`}>
            {o}
          </button>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">Uma tentativa. O tempo conta no desempate.</p>
        <Button size="lg" disabled={!escolhida || enviar.isPending} onClick={avancar}>
          {enviar.isPending ? "Enviando..." : ultima ? "Enviar respostas" : "Responder"}
        </Button>
      </div>
    </div>
  );
}

/** Aba Treino e quiz: treino da semana, quiz com uma tentativa e ranking. */
export function AbaQuiz() {
  const { ativo } = useSummer();
  const { data, isLoading, isError } = useQuizEstado(ativo);
  const [escolhida, setEscolhida] = useState<number | null>(null);
  if (isLoading) return <div className="h-64 animate-pulse rounded-3xl bg-muted" />;
  if (isError || !data?.semanas.length) return <p className="rounded-2xl border bg-card p-6 text-sm text-destructive">Não foi possível carregar o quiz. Tente de novo em instantes.</p>;
  const aberta = data.semanas.find((s) => s.status === "aberto");
  const padrao = aberta?.semana ?? semanaDaCampanha(todayBRT());
  const semana = data.semanas.find((s) => s.semana === (escolhida ?? padrao)) ?? data.semanas[0];
  const treino = conteudo.semanas[semana.semana - 1];
  const rotulo = { fechado: "a liberar", aberto: "aberto", encerrado: "encerrado" } as const;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Semanas do quiz">
        {data.semanas.map((s) => (
          <button key={s.semana} type="button" role="tab" aria-selected={s.semana === semana.semana} onClick={() => setEscolhida(s.semana)}
            className={`rounded-full border px-3 py-1.5 text-xs font-bold ${s.semana === semana.semana ? "border-primary bg-primary text-primary-foreground" : "bg-card text-foreground hover:bg-muted"}`}>
            Semana {s.semana}{s.status === "aberto" ? " · aberto" : ""}
          </button>
        ))}
      </div>

      <div className="summer-ceu rounded-2xl p-4">
        <p className="text-xs font-bold uppercase tracking-wide opacity-70">Treino da semana {semana.semana}{treino ? ` · ${treino.periodo}` : ""}</p>
        <p className="summer-titulo text-lg font-extrabold">{semana.tema}</p>
        {treino && <p className="text-sm font-semibold">Treino com {treino.treino_parceiro} · {treino.treino_produto}</p>}
        {treino && <p className="text-sm">Foco: {treino.tema} · {treino.disparo}</p>}
        <p className="mt-1 text-xs opacity-80">Treinamento com a construtora, quiz no final e prêmio oferecido pela construtora para o vencedor. Quiz: {rotulo[semana.status]}.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          <section className="rounded-2xl border bg-card p-5" aria-label="Quiz da semana">
            <Jogo semana={semana} />
            {data.pode_gerir && semana.status === "aberto" && !semana.meu?.enviado && (
              <p className="mt-3 text-xs text-muted-foreground">Você pode responder, mas não entra no ranking.</p>
            )}
          </section>
          {data.pode_gerir && <Gestao semana={semana} />}
        </div>
        <Ranking semana={semana} ativo={ativo} />
      </div>
    </div>
  );
}
