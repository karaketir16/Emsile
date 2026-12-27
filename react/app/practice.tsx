import { useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronRight,
  ListChecks,
  Grid2X2,
  Shuffle,
} from "lucide-react";
import {
  modes,
  entries,
  categoryById,
  group,
  forms,
  labelVoice,
  pronouns,
  type Form,
} from "./data";
import { Heading, Segments } from "./ui";
import { Filter, Grid } from "./sarf";
import { useStudy } from "./progress";

function shuffle<T>(values: T[]) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
const all = [
  ...forms,
  ...pronouns
    .filter((p) => p.person !== "first" || p.number !== "dual")
    .map((p, i) => ({
      ...p,
      id: forms.length + i,
      label: p.labelTr,
      category: "zamirler",
      voice: p.kind,
      broken: false,
    })),
];

export type Round = {
  returnTo: string;
  category: string;
  voice: string;
  mode: string;
  title: string;
  order: number[];
  cursor: number;
  answers: number[];
  errors: number;
  answered?: boolean;
  matchType: string;
  placed: Record<number, number>;
  questions: {
    prompt: string;
    options: string[];
    answer: string;
    arabic: boolean;
  }[];
};
export function finished(round: Round) {
  return round.mode === "secim"
    ? round.cursor === round.questions.length
    : Object.keys(round.placed).length === round.order.length;
}
function question(form: Form, items: Form[]) {
  const arabic = Math.random() < 0.5;
  const from = arabic ? "arabic" : "meaning";
  const to = arabic ? "meaning" : "arabic";
  const valid = new Set(
    items.filter((f) => f[from] === form[from]).map((f) => f[to]),
  );
  const wrong = Array.from(
    new Set(items.map((f) => f[to]).filter((s) => !valid.has(s))),
  );
  return {
    prompt: form[from],
    answer: form[to],
    arabic,
    options: shuffle([form[to], ...shuffle(wrong).slice(0, 4)]),
  };
}
export function Practice({
  mode,
  category,
  voice,
}: {
  mode?: string;
  category?: string;
  voice?: string;
}) {
  const { progress, update } = useStudy();
  const [id, setId] = useState(categoryById(category).id);
  const [v, setVoice] = useState(voice);
  const [kind, setKind] = useState("forms");
  const [broken, setBroken] = useState(true);
  const [matchType, setMatch] = useState("meaning");
  const [choice, choose] = useState<number>();
  const [feedback, say] = useState("");
  const game = modes.find((m) => m.id === mode);
  const previous = progress.round;
  const round =
    previous &&
    previous.mode === mode &&
    (!category || previous.category === category) &&
    (!voice || previous.voice === voice)
      ? previous
      : undefined;
  const icons = [ListChecks, Shuffle, Grid2X2];
  if (!game)
    return (
      <>
        <Heading title="Pratik" />
        <div className="card rows">
          {modes.map(({ id, name, desc }, i) => {
            const Icon = icons[i];
            return (
              <a key={id} href={"#pratik/" + id} className="muRow">
                <div className="tile">
                  <Icon />
                </div>
                <div className="flex-1">
                  <h3>{name}</h3>
                  <p>
                    {previous?.mode === id
                      ? finished(previous)
                        ? "Sonucu gör"
                        : "Kaldığın yerden devam et"
                      : desc}
                  </p>
                </div>
                <ChevronRight />
              </a>
            );
          })}
        </div>
      </>
    );
  const matching = mode === "eslestir";
  const quiz = mode === "secim";
  const pronoun = !matching && !quiz && kind !== "forms";
  const { chosen, items } = group(id, v);
  const pool = pronoun
    ? all.filter((f) => f.category === "zamirler" && f.voice === kind)
    : items.filter((f) => broken || !f.broken);
  const heading = <Heading title={game.name} back="pratik" label="Pratik" />;
  function start() {
    const order = shuffle(
      matching ? entries.map((_, i) => i) : pool.map((f) => f.id),
    );
    const title = matching
      ? "Emsile-i Muhtelife"
      : pronoun
        ? kind === "attached"
          ? "Bitişik zamirler"
          : "Ayrı zamirler"
        : categoryById(id).title +
          (categoryById(id).noun ? "" : " · " + labelVoice(chosen));
    const questions = quiz
      ? order
          .slice(0, 10)
          .map((n) => question(all[n], pool))
          .filter((q) => q.options.length > 1)
      : [];
    const round = {
      returnTo: progress.last.startsWith("pratik/")
        ? (previous?.returnTo ?? "")
        : progress.last,
      category: pronoun ? "zamirler" : id,
      voice: pronoun ? kind : chosen,
      mode: game!.id,
      title,
      order,
      cursor: 0,
      answers: shuffle(order.slice(0, 5)),
      errors: 0,
      matchType,
      questions,
      placed: {},
    };
    update({ round, last: "pratik/" + mode });
    if (category) location.replace("#pratik/" + mode);
    say("");
    choose(undefined);
  }
  if (!round)
    return (
      <>
        {heading}
        <section className="card setup">
          <p>{game.desc}</p>
          {matching ? (
            <Segments
              options={[
                ["meaning", "Anlam"],
                ["label", "Sîga adı"],
                ["mix", "Karışık"],
              ]}
              value={matchType}
              onChange={setMatch}
            />
          ) : (
            <>
              {!quiz && (
                <Segments
                  options={[
                    ["forms", "Çekimler"],
                    ["independent", "Ayrı zamir"],
                    ["attached", "Bitişik zamir"],
                  ]}
                  value={kind}
                  onChange={setKind}
                />
              )}
              {!pronoun && (
                <>
                  <Filter
                    category={id}
                    voice={v}
                    onChange={(c, v) => {
                      setId(c);
                      setVoice(v);
                    }}
                  />
                  {items.some((f) => f.broken) && (
                    <label>
                      <input
                        type="checkbox"
                        checked={broken}
                        onChange={(e) => setBroken(e.target.checked)}
                      />{" "}
                      Kırık çoğulları dahil et
                    </label>
                  )}
                </>
              )}
            </>
          )}
          {progress.round && !finished(progress.round) && (
            <p>
              Yeni çalışma başlatırsan yarım kalan {progress.round.title} turu
              kapanır.
            </p>
          )}
          <button className="primary" onClick={start}>
            Başla
            <ArrowRight size={17} />
          </button>
        </section>
      </>
    );
  const { order, placed, cursor, answers, questions, errors } = round;
  const total = quiz ? questions.length : order.length;
  const count = quiz ? cursor : Object.keys(placed).length;
  const answered = round.answered === true;
  const reset = () => {
    update({
      round: undefined,
      last: progress.last.startsWith("pratik/")
        ? round.returnTo
        : progress.last,
    });
    say("");
    choose(undefined);
  };
  if (finished(round))
    return (
      <>
        {heading}
        <section className="card setup">
          <h2>Çalışma tamamlandı</h2>
          <p>
            {round.title} · {total} doğru · {errors} hata
          </p>
          <button className="primary" onClick={reset}>
            Yeni çalışma
          </button>
        </section>
      </>
    );
  function score(ok: boolean, patch: Partial<Round> = {}) {
    say(ok ? "Doğru!" : "Tekrar dene.");
    update({
      attempts: progress.attempts + 1,
      correct: progress.correct + Number(ok),
      round: { ...round!, ...patch, errors: errors + Number(!ok) },
      last: "pratik/" + mode,
    });
  }
  const q = questions[cursor];
  const five = order.slice(cursor, cursor + 5);
  function pair(right: number) {
    if (choice === undefined) return;
    if (choice !== right) {
      score(false);
      choose(undefined);
      return;
    }
    const next = { ...placed, [right]: right };
    const advance = five.every((i) => i in next);
    score(true, {
      placed: next,
      cursor: advance ? cursor + 5 : cursor,
      answers: advance
        ? shuffle(order.slice(cursor + 5, cursor + 10))
        : answers,
    });
    choose(undefined);
  }
  const used = Object.values(placed);
  function place(target: Form, picked = choice) {
    if (
      picked === undefined ||
      !order.includes(picked) ||
      used.includes(picked) ||
      target.id in placed
    )
      return;
    const chosen = all[picked];
    const ok =
      target.arabic === chosen.arabic ||
      (target.broken && chosen.broken && target.gender === chosen.gender);
    score(ok, ok ? { placed: { ...placed, [target.id]: picked } } : {});
    choose(undefined);
  }
  return (
    <>
      {heading}
      <div className="actions">
        <strong>
          {round.title} · {count} / {total}
        </strong>
        <button className="outline" onClick={reset}>
          Konuyu değiştir
        </button>
      </div>
      <progress value={count} max={total} />
      <div className="feedback" role="status">
        {feedback ||
          (answered
            ? "Doğru!"
            : matching
              ? "Önce sîgayı, sonra karşılığını seç."
              : "")}
      </div>
      {quiz ? (
        <div className="card quiz">
          <p>
            {q.arabic
              ? "Bu sîganın anlamı hangisi?"
              : "Bu anlama hangi sîga karşılık gelir?"}
          </p>
          <h2 lang={q.arabic ? "ar" : "tr"} dir="auto">
            {q.prompt}
          </h2>
          {q.options.map((option) => (
            <button
              key={option}
              className="outline"
              aria-pressed={answered && option === q.answer}
              disabled={answered}
              onClick={() => {
                const ok = q.answer === option;
                score(ok, { answered: ok });
              }}
            >
              <span lang={q.arabic ? "tr" : "ar"} dir="auto">
                {option}
              </span>
            </button>
          ))}
          {answered && (
            <button
              className="primary mt-4"
              onClick={() => {
                update({
                  round: { ...round, cursor: cursor + 1, answered: false },
                });
                say("");
              }}
            >
              {cursor + 1 === total ? "Sonucu gör" : "Sonraki soru"}
              <ArrowRight size={17} />
            </button>
          )}
        </div>
      ) : matching ? (
        <div className="pairs">
          <div>
            {five.map((i) => (
              <button
                key={i}
                className="outline"
                disabled={i in placed}
                aria-pressed={choice === i}
                onClick={() => choose(i)}
              >
                <span lang="ar" dir="rtl">
                  {entries[i].arabic}
                </span>
                {i in placed && <Check size={15} />}
              </button>
            ))}
          </div>
          <div>
            {answers.map((i) => (
              <button
                key={i}
                className="outline"
                disabled={i in placed || choice === undefined}
                onClick={() => pair(i)}
              >
                {round.matchType === "label" ||
                (round.matchType === "mix" && order.indexOf(i) % 2)
                  ? entries[i].label
                  : entries[i].meaning}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <p>Önce kelimeye, sonra hücreye dokun veya kelimeyi sürükle.</p>
          <div className="pool">
            {order
              .filter((n) => !used.includes(n))
              .map((n) => (
                <button
                  key={n}
                  className="outline"
                  aria-pressed={choice === n}
                  onClick={() => choose(n)}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", String(n));
                    choose(n);
                  }}
                >
                  <span lang="ar" dir="rtl">
                    {all[n].arabic}
                  </span>
                </button>
              ))}
          </div>
          <Grid
            items={order.map((n) => all[n])}
            noun={categoryById(all[order[0]].category).noun}
            render={(f) => (
              <button
                aria-label={f.label}
                disabled={f.id in placed}
                onClick={() => place(f)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  place(f, parseInt(e.dataTransfer.getData("text/plain"), 10));
                }}
              >
                {f.id in placed ? (
                  <span lang="ar" dir="rtl">
                    {all[placed[f.id]].arabic} ✓
                  </span>
                ) : (
                  f.label
                )}
              </button>
            )}
          />
        </>
      )}
    </>
  );
}
