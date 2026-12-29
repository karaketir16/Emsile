import { useState } from "react";
import {
  ArrowRight,
  CalendarClock,
  BookOpenText,
  Check,
  ChevronRight,
  ListChecks,
  Layers,
  Grid2X2,
  ListRestart,
  Shuffle,
} from "lucide-react";
import {
  modes,
  entries,
  categoryById,
  availableCategories,
  verbById,
  group,
  forms,
  labelVoice,
  grammarLabel,
  pronouns,
  type Form,
} from "./data";
import { Heading, Segments } from "./ui";
import { Filter, Grid } from "./sarf";
import { useStudy } from "./progress";
import { recordAttempt } from "./learning";
import {
  dueIds,
  formatReviewDate,
  nextReviewDate,
  recordAnswer,
  reviewId,
} from "./schedule";

const quizLength = 10;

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
      verb: "",
      voice: p.kind,
      broken: false,
    })),
];

export type Round = {
  questionVersion?: number;
  verb?: string;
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
  wrongAnswer?: string;
  missedSlots?: number[];
  mismatch?: [number, number];
  matchType: string;
  placed: Record<number, number>;
  questions: {
    formId?: number;
    prompt: string;
    options: string[];
    answer: string;
    arabic: boolean;
  }[];
};
function isQuiz(mode: string | undefined) {
  return mode === "secim" || mode === "tekrar" || mode === "aralikli";
}
export function finished(round: Round) {
  return isQuiz(round.mode)
    ? round.cursor === round.questions.length
    : Object.keys(round.placed).length === round.order.length;
}
function question(form: Form, items: Form[], arabic = Math.random() < 0.5) {
  const from = arabic ? "arabic" : "meaning";
  const to = arabic ? "meaning" : "arabic";
  const equivalent = items.filter((f) => f[from] === form[from]);
  const valid = new Set(equivalent.map((f) => f[to]));
  // The same Turkish gloss may stand for both grammatical genders.
  const qualifiers = [];
  if (!arabic) {
    const different = equivalent.filter((f) => f.arabic !== form.arabic);
    if (
      form.gender !== "common" &&
      different.some((f) => f.gender !== form.gender)
    )
      qualifiers.push(form.gender === "masculine" ? "müzekker" : "müennes");
    if (different.some((f) => f.broken !== form.broken))
      qualifiers.push(form.broken ? "kırık çoğul" : "düzenli çoğul");
  }
  const prompt = qualifiers.length
    ? form.meaning + " (" + qualifiers.join(", ") + ")"
    : form[from];
  const alternatives = shuffle(items.filter((f) => !valid.has(f[to])));
  // Prefer a single grammatical difference, without duplicating valid answers.
  const similarity = (f: Form) =>
    Number(f.person === form.person) +
    Number(f.gender === form.gender) +
    Number(f.number === form.number);
  alternatives.sort((a, b) => similarity(b) - similarity(a));
  const wrong = Array.from(new Set(alternatives.map((f) => f[to])));
  return {
    formId: form.id,
    prompt,
    answer: form[to],
    arabic,
    options: shuffle([form[to], ...wrong.slice(0, 4)]),
  };
}

// Retain the form, direction and place in a saved quiz when its glosses change.
const questionVersion = 2;
export function refreshQuestions(round: Round): Round {
  if (!isQuiz(round.mode) || round.questionVersion === questionVersion)
    return round;
  const questions = round.questions.map((previous, i) => {
    const form = forms[previous.formId ?? round.order[i]];
    const items = group(form.category, form.voice, form.verb).items;
    const pool =
      round.mode === "secim"
        ? items.filter((item) => round.order.includes(item.id))
        : items;
    const refreshed = question(
      form,
      pool.length >= 2 ? pool : items,
      previous.arabic,
    );
    return refreshed.options.length >= 2
      ? refreshed
      : question(form, items, !previous.arabic);
  });
  const wrongAnswer = questions[round.cursor]?.options.includes(
    round.wrongAnswer ?? "",
  )
    ? round.wrongAnswer
    : undefined;
  return { ...round, questions, questionVersion, wrongAnswer };
}

function readings(items: Form[]) {
  return [
    ...new Set(
      items.map(
        (item) =>
          features(item).filter(Boolean).join(" · ") ||
          grammarLabel(item.label),
      ),
    ),
  ].join(" veya ");
}

function Contrast({
  selected,
  expected,
}: {
  selected: Form[];
  expected: Form[];
}) {
  return (
    <div className="mt-1 text-sm leading-relaxed">
      <p>
        <strong>Seçimin</strong> · {readings(selected)}
      </p>
      <p>
        <strong>Aranan</strong> · {readings(expected)}
      </p>
      {selected.length > 1 && (
        <p>Seçtiğin karşılık birden fazla çekimde kullanılır.</p>
      )}
    </div>
  );
}

function SpellingClue({ chosen, form }: { chosen: Form; form: Form }) {
  const letters = (item: Form) => item.arabic.match(/\p{L}\p{M}*/gu) ?? [];
  const a = letters(chosen);
  const b = letters(form);
  const last = a.at(-1) !== b.at(-1);
  const position = last ? -1 : a.findIndex((letter, i) => letter !== b[i]);
  if (!a.at(position) || !b.at(position) || a.at(position) === b.at(position))
    return null;
  return (
    <p>
      {last ? "Son" : `${position + 1}.`} harfe ve harekesine dikkat et. İlk
      örnekte{" "}
      <bdi lang="ar" dir="rtl">
        {a.at(position)}
      </bdi>
      , sorudaki örnekte{" "}
      <bdi lang="ar" dir="rtl">
        {b.at(position)}
      </bdi>{" "}
      var.
    </p>
  );
}

function Correction({
  form,
  wrong,
  arabic,
  answered,
}: {
  form: Form;
  wrong: string;
  arabic: boolean;
  answered: boolean;
}) {
  const { items } = group(form.category, form.voice, form.verb);
  const alternatives = items.filter(
    (f) => f[arabic ? "meaning" : "arabic"] === wrong,
  );
  // A shared Arabic spelling can represent different persons in the same tense.
  const expected = arabic
    ? items.filter((f) => f.arabic === form.arabic)
    : [form];
  const chosen =
    alternatives.find((f) => f.gender === form.gender) ?? alternatives[0];
  if (!chosen) return null;
  if (!answered)
    return <Contrast selected={alternatives} expected={expected} />;
  return (
    <section
      className="w-full rounded-xl border border-[var(--edge)] p-3 text-sm"
      aria-label="Cevap karşılaştırması"
    >
      <h3>İki çekimi karşılaştır</h3>
      <Contrast selected={alternatives} expected={expected} />
      <SpellingClue chosen={chosen} form={form} />
      {[chosen, form].map((item, i) => (
        <div key={item.id} className="mt-3">
          <strong>
            {i === 0
              ? alternatives.length > 1
                ? "Seçimine bir örnek"
                : "Senin seçimin"
              : expected.length > 1
                ? "Sorudaki çekime bir örnek"
                : "Sorudaki çekim"}
          </strong>
          <div lang="ar" dir="rtl">
            {item.arabic}
          </div>
          <p>
            {item.meaning} · {grammarLabel(item.label)}
          </p>
        </div>
      ))}
    </section>
  );
}

function features(form: Form) {
  const person = { first: "1. şahıs", second: "2. şahıs", third: "3. şahıs" }[
    form.person
  ];
  const gender = { masculine: "Müzekker", feminine: "Müennes" }[form.gender];
  const number = { singular: "Tekil", dual: "İkil", plural: "Çoğul" }[
    form.number
  ];
  return [person, form.broken ? "Kırık çoğul" : number, gender];
}

function formDetails(form: Form) {
  const category = categoryById(form.category);
  const verb = verbById(form.verb);
  const [person, number, gender] = features(form);
  const shared =
    form.person === "first" &&
    form.voice === "mechul" &&
    /^(emr|nehy)(Hazir|Gaib)$/.test(form.category);
  return [
    `${verb.bab}. bab`,
    shared
      ? form.category.startsWith("emr")
        ? "Mütekellim emri"
        : "Mütekellim nehyi"
      : category.title,
    !category.noun && labelVoice(form.voice),
    person,
    gender,
    number,
  ]
    .filter(Boolean)
    .join(" · ");
}

function hint(form: Form) {
  if (form.category === "masdarMerre")
    return "İş kaç kez yapılıyor? Masdar-ı merre işin tekrar sayısını bildirir.";
  if (form.category === "masdarNev")
    return "İş kaç farklı biçimde yapılıyor? Masdar-ı nev‘ işin yapılış tarzını bildirir.";
  if (form.broken) return "Kırık çoğulda kelimenin iç yapısı değişir.";
  if (form.number === "dual")
    return "Bu biçim tam iki kişiyi veya varlığı anlatır.";
  if (form.number === "plural")
    return "Çoğul bir karşılık ara. Kelimenin sonundaki eklere dikkat et.";
  return "Tekil bir karşılık ara. Kelimenin sonundaki harekeye dikkat et.";
}

function practiceTitle(id: string, voice: string, kind: string, past: string) {
  if (kind === "attached") return "Bitişik zamirler";
  if (kind === "independent") return "Ayrı zamirler";
  const category = categoryById(id);
  return [past, category.title, !category.noun && labelVoice(voice)]
    .filter(Boolean)
    .join(" · ");
}
export function Practice({
  mode,
  category,
  voice,
  verb,
}: {
  mode?: string;
  category?: string;
  voice?: string;
  verb?: string;
}) {
  const { progress, update } = useStudy();
  const previous = progress.round;
  const matching = mode === "eslestir";
  const review = mode === "tekrar";
  const spaced = mode === "aralikli";
  const quiz = isQuiz(mode);
  const due = dueIds(progress.schedule);
  const next = nextReviewDate(progress.schedule);
  const round =
    previous &&
    previous.mode === mode &&
    (!category || previous.category === category) &&
    (!voice || previous.voice === voice) &&
    (!(verb || category) || (previous.verb ?? "nasara") === (verb ?? "nasara"))
      ? previous
      : undefined;
  const [verbId, setVerbId] = useState(verb ?? round?.verb);
  const selectedVerb = verbById(verbId);
  const [id, setId] = useState(() => {
    const categories = availableCategories(selectedVerb.id);
    return (
      categories.find((c) => c.id === (category ?? round?.category)) ??
      categories[0]
    ).id;
  });
  const [v, setVoice] = useState(voice ?? round?.voice);
  const [kind, setKind] = useState(
    round?.category === "zamirler" ? round.voice : "forms",
  );
  const [broken, setBroken] = useState(true);
  const [matchType, setMatch] = useState("meaning");
  const [choice, choose] = useState<number>();
  const [feedback, say] = useState("");
  const game = modes.find((m) => m.id === mode);
  const icons = [ListChecks, Shuffle, Grid2X2, ListRestart, CalendarClock];
  if (!game)
    return (
      <>
        <Heading title="Pratik" />
        <a className="card feature mb-5" href="#metin">
          <BookOpenText size={26} />
          <div className="flex-1">
            <h3>İbare alıştırmaları</h3>
            <p>Harekeleme, kök, vezin ve anlam soruları</p>
          </div>
          <ChevronRight size={18} />
        </a>
        <div className="card rows">
          <a href="#plan" className="muRow">
            <div className="tile">
              <CalendarClock />
            </div>
            <div className="flex-1">
              <h3>Günlük çalışma</h3>
              <p>Bugünün çalışma planını gör.</p>
            </div>
            <ChevronRight />
          </a>
          <a href="#ibare-pratik" className="muRow">
            <div className="tile">
              <BookOpenText />
            </div>
            <div className="flex-1">
              <h3>İ‘rab, terkip ve mahfuzat</h3>
              <p>İbarelerde cümle yapısı ve ezber çalış.</p>
            </div>
            <ChevronRight />
          </a>
          <a href="#sarf/sina" className="muRow">
            <div className="tile">
              <Layers />
            </div>
            <div className="flex-1">
              <h3>Sarf Laboratuvarı</h3>
              <p>Beş soruda kelimelerin nasıl oluştuğunu bul.</p>
            </div>
            <ChevronRight />
          </a>
          {modes.map(({ id, name, desc }, i) => {
            const Icon = icons[i];
            let description = desc;
            if (id === "aralikli") {
              if (due.length)
                description = `Bugün ${due.length} çekim seni bekliyor.`;
              else if (next)
                description = `Sonraki tekrar ${formatReviewDate(next)}.`;
            } else if (id === "tekrar" && progress.review.length) {
              description =
                progress.review.length + " çekim tekrarını bekliyor.";
            }
            if (previous?.mode === id) {
              if (!finished(previous)) description = "Kaldığın yerden devam et";
              else if (id !== "aralikli") description = "Sonucu gör";
            }
            return (
              <a key={id} href={"#pratik/" + id} className="muRow">
                <div className="tile">
                  <Icon />
                </div>
                <div className="flex-1">
                  <h3>{name}</h3>
                  <p>{description}</p>
                </div>
                <ChevronRight />
              </a>
            );
          })}
        </div>
      </>
    );
  const pronoun = !matching && !quiz && kind !== "forms";
  const { chosen, items } = group(id, v, selectedVerb.id);
  const pool = pronoun
    ? all.filter((f) => f.category === "zamirler" && f.voice === kind)
    : items.filter((f) => broken || !f.broken);
  const heading = <Heading title={game.name} back="pratik" label="Pratik" />;
  if (spaced && !round && !due.length)
    return (
      <>
        {heading}
        <section className="card setup">
          <CalendarClock size={30} />
          <h2>
            {next ? "Bugünkü tekrarların tamamlandı" : "İlk tekrarını planla"}
          </h2>
          <p>
            {next
              ? `Sonraki tekrarın ${formatReviewDate(next)}.`
              : "Çoktan seçmeli bir soru çöz. Çalıştığın çekim yarın burada görünecek."}
          </p>
          <p>
            Doğru yanıtlarla tekrar aralığı 1, 3, 7, 14 ve 30 güne çıkar. Yanlış
            yanıtladığın çekimi ertesi gün tekrar görürsün.
          </p>
          <a className="primary" href="#pratik/secim">
            Çoktan seçmeli çalış
            <ArrowRight size={17} />
          </a>
        </section>
      </>
    );
  if (review && !round && !progress.review.length)
    return (
      <>
        {heading}
        <section className="card setup">
          <h2>Tekrar listen boş</h2>
          <p>
            Çoktan seçmeli sorularda yanlış yanıtladığın çekimler burada
            birikir.
          </p>
          <a className="primary" href="#pratik/secim">
            Çoktan seçmeli çalış
            <ArrowRight size={17} />
          </a>
        </section>
      </>
    );
  function start() {
    const order = spaced
      ? due.slice(0, quizLength)
      : review
        ? shuffle(progress.review).slice(0, quizLength)
        : shuffle(matching ? entries.map((_, i) => i) : pool.map((f) => f.id));
    const title =
      review || spaced
        ? game!.name
        : matching
          ? "Emsile-i Muhtelife"
          : practiceTitle(id, chosen, kind, selectedVerb.past);
    const questions = quiz
      ? order
          .slice(0, quizLength)
          .map((n) => {
            const form = forms[n];
            // A review can span several groups, even when it contains just one form.
            const choices =
              review || spaced
                ? group(form.category, form.voice, form.verb).items
                : pool;
            return question(form, choices);
          })
          .filter((q) => q.options.length > 1)
      : [];
    const round = {
      questionVersion,
      returnTo: progress.last.startsWith("pratik/")
        ? (previous?.returnTo ?? "")
        : progress.last,
      category: pronoun ? "zamirler" : id,
      verb: selectedVerb.id,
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
    if (category || verb) location.replace("#pratik/" + mode);
    say("");
    choose(undefined);
  }
  if (!round)
    return (
      <>
        {heading}
        <section className="card setup">
          <p>{game.desc}</p>
          {spaced ? (
            <>
              <h2>Bugün {due.length} çekim</h2>
              <p>
                Bu turda {Math.min(quizLength, due.length)} soru çözeceksin. İlk
                denemede hatırladığın çekimleri daha seyrek, zorlandıklarını
                yarın yeniden göreceksin.
              </p>
            </>
          ) : review ? (
            <p>
              Listende {progress.review.length} çekim var. Bu turda{" "}
              {Math.min(quizLength, progress.review.length)} soru çözeceksin.
              Doğru yanıtladığın çekimler listeden çıkar.
            </p>
          ) : matching ? (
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
                    verb={selectedVerb.id}
                    onVerbChange={(nextVerb) => {
                      const categories = availableCategories(nextVerb);
                      const category =
                        categories.find((c) => c.id === id) ?? categories[0];
                      setVerbId(nextVerb);
                      setId(category.id);
                      setVoice(group(category.id, chosen, nextVerb).chosen);
                    }}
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
          {quiz && next && !due.length && (
            <p>Sonraki tekrarın {formatReviewDate(next)}.</p>
          )}
          {spaced && !due.length && (
            <p>Bugün için planlanan tüm çekimleri tamamladın.</p>
          )}
          {quiz &&
            due.length > 0 &&
            (spaced ? (
              <button className="primary" onClick={start}>
                Kalan çekimleri çalış ({due.length})<ArrowRight size={17} />
              </button>
            ) : (
              <a className="outline" href="#pratik/aralikli">
                Bugünkü tekrarları çalış ({due.length})<ArrowRight size={17} />
              </a>
            ))}
          {review && !progress.review.length && (
            <p>Tekrar listendeki tüm çekimleri doğru yanıtladın.</p>
          )}
          {review && progress.review.length > 0 && (
            <button className="primary" onClick={start}>
              Tekrara devam et ({progress.review.length})
              <ArrowRight size={17} />
            </button>
          )}
          {(mode === "secim" || spaced) && progress.review.length > 0 && (
            <a className="primary" href="#pratik/tekrar">
              Yanlışlarımı çalış ({progress.review.length})
              <ArrowRight size={17} />
            </a>
          )}
          {review || spaced ? (
            <a className="outline" href="#pratik">
              Pratiğe dön
            </a>
          ) : (
            <button className="primary" onClick={reset}>
              Yeni çalışma
            </button>
          )}
        </section>
      </>
    );
  function score(
    ok: boolean,
    patch: Partial<Round> = {},
    reviewIds = progress.review,
  ) {
    say(ok ? "Doğru!" : "Tekrar dene.");
    update({
      attempts: progress.attempts + 1,
      correct: progress.correct + Number(ok),
      review: reviewIds,
      ...(quiz && { schedule: recordAnswer(progress.schedule, cardId, ok) }),
      round: { ...round!, ...patch, errors: errors + Number(!ok) },
      last: "pratik/" + mode,
    });
  }
  const q = questions[cursor];
  // Quizzes saved before review support stored the form id only in the shuffled order.
  const form = forms[q?.formId ?? order[cursor]];
  const cardId = reviewId(q?.formId ?? order[cursor]);
  function answer(option: string) {
    const ok = option === q.answer;
    if (!answered && round?.wrongAnswer === undefined)
      recordAttempt(`form:${form.category}:${form.voice}:${form.verb}`, ok);
    let ids = progress.review;
    if (ok && review) ids = ids.filter((id) => id !== cardId);
    if (!ok && !ids.includes(cardId)) ids = [...ids, cardId];
    score(
      ok,
      { answered: ok, wrongAnswer: ok ? round?.wrongAnswer : option },
      ids,
    );
  }
  const five = order.slice(cursor, cursor + 5);
  // Store positions so a change in the pronoun ID offset preserves first tries.
  function firstTry(id: number, ok: boolean) {
    const slot = order.indexOf(id);
    const missed = round!.missedSlots ?? [];
    if (missed.includes(slot)) return missed;
    recordAttempt(`practice:${mode}`, ok);
    return ok ? missed : [...missed, slot];
  }
  function pair(right: number) {
    if (choice === undefined) return;
    const missedSlots = firstTry(choice, choice === right);
    if (choice !== right) {
      score(false, {
        missedSlots,
        mismatch: [order.indexOf(choice), order.indexOf(right)],
      });
      choose(undefined);
      return;
    }
    const next = { ...placed, [right]: right };
    const advance = five.every((i) => i in next);
    score(true, {
      mismatch: undefined,
      missedSlots,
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
    score(ok, {
      missedSlots: firstTry(target.id, ok),
      mismatch: ok
        ? undefined
        : [order.indexOf(picked), order.indexOf(target.id)],
      placed: ok ? { ...placed, [target.id]: picked } : placed,
    });
    choose(undefined);
  }
  const [left, right] = round.mismatch?.map((slot) => order[slot]) ?? [];
  return (
    <>
      {heading}
      <div className="actions">
        <strong>
          {round.title} · {count} / {total}
        </strong>
        <button className="outline" onClick={reset}>
          {review || spaced ? "Turu bitir" : "Konuyu değiştir"}
        </button>
      </div>
      <progress value={count} max={total} />
      <div className="feedback" role="status">
        {feedback ||
          (answered
            ? "Doğru!"
            : round.wrongAnswer || round.mismatch
              ? "Tekrar dene."
              : matching
                ? "Önce sîgayı, sonra karşılığını seç."
                : "")}
      </div>
      {!quiz && left !== undefined && right !== undefined && (
        <section
          className="card mb-3 text-center text-sm"
          aria-label="Eşleşme açıklaması"
          aria-live="polite"
        >
          {matching ? (
            [left, right].map((id, i) => (
              <p key={id}>
                {i === 0 ? "Seçtiğin sîga" : "İşaretlediğin karşılığın sîgası"}{" "}
                ·{" "}
                <bdi lang="ar" dir="rtl">
                  {entries[id].arabic}
                </bdi>{" "}
                <strong>{entries[id].label}</strong> · {entries[id].meaning}
              </p>
            ))
          ) : (
            <>
              <bdi lang="ar" dir="rtl">
                {all[left].arabic}
              </bdi>{" "}
              <strong>{grammarLabel(all[right].label)}</strong> hücresine uymaz.
              <Contrast
                selected={order
                  .map((id) => all[id])
                  .filter((item) => item.arabic === all[left].arabic)}
                expected={[all[right]]}
              />
            </>
          )}
        </section>
      )}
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
          {!answered && round.wrongAnswer && (
            <div className="text-sm text-amber-900" aria-live="polite">
              <strong>İpucu</strong> · {hint(form)}{" "}
              {!review && "Yanlışlarım listene eklendi."}
              <Correction
                form={form}
                wrong={round.wrongAnswer}
                arabic={q.arabic}
                answered={false}
              />
            </div>
          )}
          {q.options.map((option) => (
            <button
              key={option}
              className="outline"
              aria-pressed={answered && option === q.answer}
              disabled={answered}
              onClick={() => answer(option)}
            >
              <span lang={q.arabic ? "tr" : "ar"} dir="auto">
                {option}
              </span>
              {option === round.wrongAnswer && (
                <span className="text-red-800" aria-hidden>
                  ×
                </span>
              )}
            </button>
          ))}
          {answered && (
            <>
              {round.wrongAnswer && (
                <Correction
                  form={form}
                  wrong={round.wrongAnswer}
                  arabic={q.arabic}
                  answered
                />
              )}
              <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-950">
                {formDetails(form)}
                {progress.schedule[cardId] && (
                  <span className="block">
                    Sonraki tekrar{" "}
                    {formatReviewDate(progress.schedule[cardId].due)}
                  </span>
                )}
                {review && (
                  <span className="block">
                    Bu çekim tekrar listenden çıktı.
                  </span>
                )}
              </p>
              <button
                className="primary mt-4"
                onClick={() => {
                  update({
                    round: {
                      ...round,
                      cursor: cursor + 1,
                      answered: false,
                      wrongAnswer: undefined,
                    },
                  });
                  say("");
                }}
              >
                {cursor + 1 === total ? "Sonucu gör" : "Sonraki soru"}
                <ArrowRight size={17} />
              </button>
            </>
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
                aria-label={grammarLabel(f.label)}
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
                  grammarLabel(f.label)
                )}
              </button>
            )}
          />
        </>
      )}
    </>
  );
}
