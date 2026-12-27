import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, Check, Delete } from "lucide-react";
import { passages } from "./data";
import { savedWords } from "./notebook";
import { StudyText } from "./study-text";
import { currentToken } from "./ibare";
import { useStudy } from "./progress";
import {
  dueIds,
  formatReviewDate,
  recordAnswer,
  restoreSchedule,
  type Schedule,
} from "./schedule";
import { Heading } from "./ui";
import styles from "./text-practice.module.css";

const modes = {
  vowels: ["Harekeleme", "Kelimeye harekelerini ekle."],
  root: ["Kök bulma", "Bu kelimenin kökü hangisi?"],
  pattern: ["Vezin bulma", "Bu kelimenin vezni hangisi?"],
  gloss: ["Anlam", "Bu kelimenin ibaredeki anlamı hangisi?"],
};
type Mode = keyof typeof modes;
const modeKeys = Object.keys(modes) as Mode[];
type Word = {
  id: string;
  arabic: string;
  gloss: string;
  kind?: string;
  root?: string;
  pattern?: string;
  passage: number;
  position: number;
};
type Card = Schedule[number] & { mode: Mode };
type Cards = Record<string, Card>;
type Question = { word: Word; mode: Mode; choices: string[] };

// These forms require an explicit choice of analysis. Keep the answer in
// the passage and supply only the instruction and distinct alternatives here.
const patternLesson: Record<string, [string, ...string[]]> = {
  p52_t40a: [
    "Muzâri fiilin başındaki tâ harfini koru. İ‘lâlden önceki vezni bul.",
    "يَفْعُلُ",
    "تَفْعِلُ",
    "تَفْعَلُ",
  ],
  p56_t5: [
    "Başındaki tarif edatını ve sondaki i‘rab harekesini ayır.",
    "مُفْتَعِل",
    "مُنْفَعَل",
    "مُفَعِّل",
  ],
  p57_t28: [
    "İsm-i fâilin idğamdan önceki veznini bul. Tenvini hesaba katma.",
    "مُفْتَعَل",
    "مُنْفَعِل",
    "مُفَاعِل",
  ],
  p59_t2: [
    "İsm-i mef‘ûlün veznini bul. Tenvini hesaba katma.",
    "مُفَاعِل",
    "مُفَعَّل",
    "مُفْعَل",
  ],
  p61_t65: [
    "İsm-i tafdilin sonundaki i‘rab harekesini ayır.",
    "أَفْعُل",
    "فَعِيل",
    "فَاعِل",
  ],
};
const beforeMerge = [
  "Meczûm fiilin idğamdan önceki veznini bul.",
  "يَفْعِلْ",
  "يَفْعَلْ",
  "يَفْعُلُ",
];
function patternGuide(id: string) {
  return id === "p60_t38" || id === "p60_t44" ? beforeMerge : patternLesson[id];
}

const storageKey = "emsile:word-review:1";
function cardKey(token: string, mode: Mode) {
  return token + ":" + mode;
}

function loadCards(): Cards {
  const cards: Cards = {};
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
    for (const [key, card] of Object.entries(raw as Cards)) {
      if (!card || !modeKeys.includes(card.mode)) continue;
      const checked = restoreSchedule({ 0: card })[0];
      // Older cards were keyed by token alone. Keep their mode, due date and level.
      const id = cardKey(currentToken(key.split(":")[0]), card.mode);
      if (checked && (!cards[id] || checked.due < cards[id].due))
        cards[id] = { ...checked, mode: card.mode };
    }
  } catch {
    // Reading and the current round still work when browser storage is unavailable.
  }
  return cards;
}
// V2.9 treats the letter names and the disputed origin of "six" as
// explanations. Keep their old records, but don't count unanswerable cards.
const retired = new Set([
  "p7_t23:pattern",
  "p7_t23:root",
  "p7_t29:root",
  "p18_t21:root",
]);
function dueCards(cards: Cards) {
  const ids = Object.keys(cards).filter((id) => !retired.has(id));
  return dueIds(ids.map((id) => cards[id])).map((i) => ids[i]);
}
export function dueWordCount() {
  return dueCards(loadCards()).length;
}

const marks = [
  ["َ", "Fetha"],
  ["ِ", "Kesre"],
  ["ُ", "Damme"],
  ["ْ", "Cezim"],
  ["ّ", "Şedde"],
  ["ً", "İki fetha"],
  ["ٍ", "İki kesre"],
  ["ٌ", "İki damme"],
];
function bare(word: string) {
  return word.replace(/[\u064b-\u0652]/gu, "");
}
// Only final fatḥatan with a supporting alif has these two accepted placements.
function spelling(value: string) {
  return value.normalize().replace(/اً$/u, "ًا").normalize();
}
function mismatch(target: string, input: string) {
  const letters = (text: string) => spelling(text).match(/\P{M}\p{M}*/gu) ?? [];
  const typed = letters(input);
  return letters(target).findIndex((letter, i) => letter !== typed[i]);
}
function answer(word: Word, mode: Mode) {
  if (mode === "vowels") return word.arabic;
  return word[mode] ?? "";
}
function eligible(word: Word, mode: Mode) {
  if (mode === "vowels")
    return (
      bare(word.arabic).length >= 2 &&
      /[\u064b-\u0652]/u.test(word.arabic) &&
      !word.arabic.includes("ٰ")
    );
  const value = answer(word, mode);
  if (mode === "gloss") return !!value;
  return !!value && /^[\u0621-\u063a\u0641-\u0652 ]+$/u.test(value);
}
function shuffle<T>(values: T[]) {
  const result = values.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function proximity(word: Word, candidate: Word, mode: Mode) {
  if (mode === "pattern") {
    const target = bare(word.pattern!),
      other = bare(candidate.pattern!);
    if (target === other) return 20;
    return (
      (word.kind === candidate.kind ? 5 : 0) +
      (target[0] === other[0] ? 2 : 0) -
      Math.abs(target.length - other.length)
    );
  }
  if (mode === "root") {
    const root = word.root!.split(" "),
      other = candidate.root!.split(" ");
    const shared = root.filter((letter) => other.includes(letter)).length;
    return (
      shared * 2 +
      (root[0] === other[0] ? 3 : 0) +
      (root.length === other.length ? 4 : 0)
    );
  }
  return (
    (word.kind === candidate.kind ? 10 : 0) +
    (word.pattern && word.pattern === candidate.pattern ? 3 : 0) -
    Math.min(
      4,
      Math.abs(
        word.gloss.split(" ").length - candidate.gloss.split(" ").length,
      ),
    )
  );
}
function makeQuestion(word: Word, mode: Mode, all: Word[]): Question {
  if (mode === "vowels") return { word, mode, choices: [] };
  const guide = mode === "pattern" && patternGuide(word.id);
  if (guide)
    return { word, mode, choices: shuffle([word.pattern!, ...guide.slice(1)]) };
  const simplePast = ["فَعَلَ", "فَعِلَ", "فَعُلَ"];
  if (mode === "pattern" && simplePast.includes(word.pattern!))
    return { word, mode, choices: shuffle(simplePast) };
  // A spelling may have different glosses in different passages. Never offer
  // another recorded interpretation of this same word as a distractor.
  const target = spelling(word.arabic);
  const same = all.filter((w) => spelling(w.arabic) === target);
  const excluded = new Set(same.map((w) => spelling(answer(w, mode))));
  const others = shuffle(all.filter((w) => eligible(w, mode)))
    .map((w) => ({ word: w, score: proximity(word, w, mode) }))
    .sort((a, b) => b.score - a.score);
  const choices = [answer(word, mode)];
  for (const { word: candidate } of others) {
    const value = answer(candidate, mode);
    if (excluded.has(spelling(value))) continue;
    excluded.add(spelling(value));
    choices.push(value);
    if (choices.length === 4) break;
  }
  return { word, mode, choices: shuffle(choices) };
}

function Vowels({
  word,
  onGuess,
}: {
  word: Word;
  onGuess: (value: string) => void;
}) {
  const letters = Array.from(bare(word.arabic));
  const letterGroup = useRef<HTMLDivElement>(null);
  const [active, select] = useState(0);
  const [placed, put] = useState(() => letters.map(() => ""));
  const composed = letters.map((c, i) => c + placed[i]).join("");
  function place(mark: string) {
    const copy = placed.slice();
    const current = copy[active];
    if (mark === "ّ") {
      copy[active] = current.includes(mark)
        ? current.replace(mark, "")
        : mark + current;
    } else {
      copy[active] = (mark && current.includes("ّ") ? "ّ" : "") + mark;
      if (mark) select(Math.min(active + 1, letters.length - 1));
    }
    put(copy);
  }
  return (
    <>
      <p>
        Harfi seçip harekeye dokun. Şeddeyi önce ekle, harekesiz harfleri atla.
      </p>
      <div className={styles.word} lang="ar" dir="rtl" aria-live="polite">
        {composed}
      </div>
      <div
        className={styles.letters}
        ref={letterGroup}
        dir="rtl"
        role="group"
        aria-label="Harfler"
      >
        {letters.map((c, i) => (
          <button
            key={i}
            lang="ar"
            aria-label={i + 1 + ". harf " + c}
            aria-pressed={i === active}
            onClick={() => select(i)}
          >
            {c + placed[i]}
          </button>
        ))}
      </div>
      <div className={styles.pad} role="group" aria-label="Harekeler">
        {marks.map(([mark, name]) => (
          <button key={name} aria-label={name} onClick={() => place(mark)}>
            <span lang="ar">{"◌" + mark}</span>
            <small>{name}</small>
          </button>
        ))}
      </div>
      <div className={styles.actions}>
        <button className="outline" onClick={() => place("")}>
          <Delete size={17} />
          Harekeyi sil
        </button>
        <button
          className="primary"
          disabled={composed === letters.join("")}
          onClick={() => {
            const index = mismatch(word.arabic, composed);
            if (index >= 0) {
              select(index);
              letterGroup.current?.querySelectorAll("button")[index]?.focus();
            }
            onGuess(composed);
          }}
        >
          Kontrol et
          <Check size={16} />
        </button>
      </div>
    </>
  );
}

function hint(word: Word, mode: Mode, guess: string) {
  if (mode === "vowels") {
    const index = mismatch(word.arabic, guess);
    return (
      index +
      1 +
      ". harfin (" +
      bare(word.arabic)[index] +
      ") harekesini kontrol et."
    );
  }
  if (mode === "root") return "İlk kök harfi " + word.root![0] + ".";
  if (
    mode === "pattern" &&
    bare(word.pattern!) === "فعل" &&
    bare(word.arabic).length === 3
  )
    return (
      "Ortadaki " +
      bare(word.arabic)[1] +
      " harfinin harekesini vezindeki ع harfine taşı."
    );
  if (mode === "pattern")
    return (
      "Veznin başlangıcı " +
      Array.from(word.pattern!).slice(0, 2).join("") +
      "…"
    );
  return word.kind
    ? "Kelime türü: " + word.kind + "."
    : "Kelimenin öncesini ve sonrasını birlikte oku.";
}

function Exercise({
  question,
  context,
  last,
  onNext,
  onScore,
}: {
  question: Question;
  context: Word[];
  last: boolean;
  onNext: () => void;
  onScore: (ok: boolean) => Card;
}) {
  const { mode, word, choices } = question;
  const [wrong, setWrong] = useState("");
  const [attempt, setAttempt] = useState<Card>();
  const [done, finish] = useState<Card>();
  const [shown, reveal] = useState(false);
  const correct = answer(word, mode);
  function guess(value: string) {
    if (done) return;
    const ok = spelling(value) === spelling(correct);
    const card = onScore(ok);
    if (ok) finish(card);
    else {
      setAttempt(card);
      setWrong(value);
    }
  }
  const vowels = mode === "vowels";
  return (
    <section className={"card " + styles.exercise}>
      <h2>{modes[mode][1]}</h2>
      {mode === "pattern" && patternGuide(word.id) && (
        <p>{patternGuide(word.id)[0]}</p>
      )}
      <div className={styles.context} lang="ar" dir="rtl">
        {context
          .slice(Math.max(0, word.position - 3), word.position + 4)
          .map((w) => {
            const text =
              vowels && !done && bare(w.arabic) === bare(word.arabic)
                ? bare(w.arabic)
                : w.arabic;
            return w.id === word.id ? (
              <strong key={w.id}>{text}</strong>
            ) : (
              <span key={w.id}>{text}</span>
            );
          })}
      </div>
      {vowels && <p>{word.gloss}</p>}
      {done ? (
        <>
          <strong role="status">
            {shown ? (vowels ? "Öğretim okuması" : "Doğru cevap") : "Doğru!"}
          </strong>
          {vowels && word.id === "p54_t38" && (
            <p>
              Baskıda <bdi lang="ar">قَعَسَ</bdi> yazılıdır. Öğretim okumasının
              gerekçesi için <a href="#ibare/54">54. pasajdaki okuma farkına</a>{" "}
              bak.
            </p>
          )}
          <div className={styles.word} dir="rtl" lang="ar">
            {word.arabic}
          </div>
          <h3>{word.gloss}</h3>
          <div className={styles.analysis}>
            {word.kind && <span>{word.kind}</span>}
            {eligible(word, "root") && (
              <span>
                Kök <bdi lang="ar">{word.root}</bdi>
              </span>
            )}
            {eligible(word, "pattern") && (
              <span>
                Vezin <bdi lang="ar">{word.pattern}</bdi>
              </span>
            )}
          </div>
          <p>Sonraki tekrar {formatReviewDate(done.due)}</p>
          <div className={styles.actions}>
            <a
              href={"#ibare/" + word.passage + "/" + word.id}
              className="nextLink"
            >
              <BookOpen size={17} />
              Tahlili aç
            </a>
            <button className="primary" onClick={onNext}>
              {last ? "Sonucu gör" : "Sonraki soru"}
              <ArrowRight size={16} />
            </button>
          </div>
        </>
      ) : (
        <>
          {wrong && (
            <p className={styles.hint} role="status">
              Tekrar dene. <StudyText>{hint(word, mode, wrong)}</StudyText>
            </p>
          )}
          {vowels ? (
            <Vowels word={word} onGuess={guess} />
          ) : (
            <div className={styles.choices}>
              {choices.map((value) => (
                <button
                  key={value}
                  className="outline"
                  aria-pressed={wrong === value}
                  onClick={() => guess(value)}
                >
                  <span lang={mode === "gloss" ? "tr" : "ar"} dir="auto">
                    {value}
                  </span>
                </button>
              ))}
            </div>
          )}
          {attempt && (
            <button
              className="nextLink"
              onClick={() => {
                reveal(true);
                finish(attempt);
              }}
            >
              Cevabı göster
            </button>
          )}
        </>
      )}
    </section>
  );
}

export function TextPractice({ source }: { source?: string }) {
  const { progress, update } = useStudy();
  const [book, setBook] = useState<Word[][]>();
  const [error, setError] = useState(false);
  const [reload, retry] = useState(0);
  const [cards, setCards] = useState(loadCards);
  const [warning, warn] = useState(false);
  const [round, start] = useState<Question[]>([]);
  const [step, setStep] = useState(0);
  const [missed, miss] = useState<string[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/Emsile/passages/words.json", { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((data: Word[][]) => {
        if (!Array.isArray(data) || data.length !== passages.length)
          throw Error();
        setBook(
          data.map((words, i) =>
            words.map((word, position) => ({
              ...word,
              passage: i + 1,
              position,
            })),
          ),
        );
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [reload]);
  const review = source === "tekrar";
  const notebook = source === "defter";
  const page = Number(source);
  const single = !!passages[page - 1];
  const heading = (
    <Heading
      title={review ? "Kelime tekrarı" : "Metinden alıştırma"}
      back={notebook ? "defter" : single ? "ibare/" + page : "pratik"}
      label={notebook ? "Kelime defteri" : single ? page + ". pasaj" : "Pratik"}
    />
  );
  if (error)
    return (
      <>
        {heading}
        <button
          className="outline"
          onClick={() => {
            setError(false);
            retry(reload + 1);
          }}
        >
          Kelimeler yüklenemedi. Yeniden dene
        </button>
      </>
    );
  if (!book)
    return (
      <>
        {heading}
        <p role="status">Kelimeler yükleniyor…</p>
      </>
    );
  const all = book.flat();
  function begin(questions: Question[]) {
    setStep(0);
    miss([]);
    start(questions);
  }
  if (round.length) {
    const current = round[step];
    if (!current)
      return (
        <>
          {heading}
          <section className={"card " + styles.exercise}>
            <h2>
              İlk denemede {round.length - missed.length} / {round.length} doğru
            </h2>
            <p>
              {missed.length
                ? "Zorlandığın kelimeleri yarın tekrar çalışabilirsin."
                : "Kelimelerini tekrar takvimine ekledik."}
            </p>
            <button className="primary" onClick={() => begin([])}>
              Yeni çalışma
            </button>
            {!review && (
              <a className="nextLink" href="#metin/tekrar">
                Kelime tekrarına git
              </a>
            )}
          </section>
        </>
      );
    function score(ok: boolean) {
      const key = cardKey(current.word.id, current.mode);
      if (!ok && !missed.includes(key)) miss([...missed, key]);
      update({
        attempts: progress.attempts + 1,
        correct: progress.correct + Number(ok),
      });
      const latest = warning ? cards : loadCards();
      const schedule: Schedule = latest[key] ? { 0: latest[key] } : {};
      const card = { ...recordAnswer(schedule, 0, ok)[0], mode: current.mode };
      const next = { ...latest, [key]: card };
      setCards(next);
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        warn(true);
      }
      return card;
    }
    return (
      <>
        {heading}
        <div className={styles.summary}>
          <strong>
            {modes[current.mode][0]} · {current.word.passage}. pasaj
          </strong>
          <span>
            {step + 1} / {round.length}
          </span>
        </div>
        <progress value={step + 1} max={round.length} />
        {warning && <p role="alert">Tarayıcı tekrar planını kaydedemedi.</p>}
        <Exercise
          key={step}
          question={current}
          last={step + 1 === round.length}
          context={book[current.word.passage - 1]}
          onNext={() => setStep(step + 1)}
          onScore={score}
        />
      </>
    );
  }
  const saved = new Set(notebook ? savedWords().map((w) => w.id) : []);
  const pool = single
    ? book[page - 1]
    : notebook
      ? all.filter((w) => saved.has(w.id))
      : all;
  const byId = new Map(all.map((word) => [word.id, word]));
  const pending = dueCards(cards).flatMap((key) => {
    const word = byId.get(key.split(":")[0]);
    const mode = cards[key].mode;
    return word && eligible(word, mode) ? [{ word, mode }] : [];
  });
  const nextDate = Object.keys(cards)
    .filter((key) => !retired.has(key))
    .map((key) => cards[key].due)
    .sort()[0];
  return (
    <>
      {heading}
      <section className={"card " + styles.setup}>
        <label>
          Çalışma kaynağı
          <select
            aria-label="Çalışma kaynağı"
            value={single || notebook || review ? source : "all"}
            onChange={(e) =>
              (location.hash =
                e.target.value === "all" ? "metin" : "metin/" + e.target.value)
            }
          >
            <option value="all">Metnü’l-Binâ · Tüm pasajlar</option>
            <option value="defter">Kelime defterim</option>
            <option value="tekrar">Bugünkü tekrarlar ({pending.length})</option>
            {passages.map((p, i) => (
              <option key={p.file} value={i + 1}>
                {i + 1}. pasaj · {p.section}
              </option>
            ))}
          </select>
        </label>
        {review ? (
          <>
            <h2>
              {pending.length
                ? "Bugün " + pending.length + " alıştırma"
                : "Bugün bekleyen kelime yok"}
            </h2>
            {pending.length ? (
              <button
                className="primary"
                onClick={() =>
                  begin(
                    pending
                      .slice(0, 5)
                      .map(({ word, mode }) => makeQuestion(word, mode, all)),
                  )
                }
              >
                Tekrara başla
                <ArrowRight size={16} />
              </button>
            ) : (
              <>
                <p>
                  {nextDate
                    ? "Sonraki tekrar " + formatReviewDate(nextDate)
                    : "İlk alıştırmanı çözünce kelimeler ertesi gün burada görünür."}
                </p>
                <a className="primary" href="#metin">
                  Metinden çalış
                </a>
              </>
            )}
          </>
        ) : !pool.length ? (
          <>
            <p>Pasajda bir kelimeye dokunarak defterine ekleyebilirsin.</p>
            <a className="primary" href="#ibare">
              İbareleri aç
            </a>
          </>
        ) : (
          <>
            <p>
              Bir alıştırma seç. Her turda en fazla beş kelime çalışacaksın.
            </p>
            <div className={styles.modes}>
              {modeKeys.map((mode) => {
                const candidates = pool.filter((w) => eligible(w, mode));
                return (
                  <button
                    key={mode}
                    disabled={!candidates.length}
                    onClick={() => {
                      const unique = new Map<string, Word>();
                      for (const word of shuffle(candidates))
                        unique.set(spelling(word.arabic), word);
                      begin(
                        Array.from(unique.values())
                          .slice(0, 5)
                          .map((word) => makeQuestion(word, mode, all)),
                      );
                    }}
                  >
                    <strong>{modes[mode][0]}</strong>
                    <small>
                      {candidates.length
                        ? modes[mode][1]
                        : "Bu kaynakta uygun kelime yok."}
                    </small>
                  </button>
                );
              })}
            </div>
            {!single && !notebook && (
              <button
                className="outline"
                onClick={() =>
                  begin(
                    shuffle(Object.keys(patternLesson)).map((id) =>
                      makeQuestion(byId.get(id)!, "pattern", all),
                    ),
                  )
                }
              >
                Güncellenen 5 vezni çalış
              </button>
            )}
          </>
        )}
      </section>
      {!review && (
        <a href="#metin/tekrar" className="nextLink">
          Kelime tekrarı ({pending.length})<ArrowRight size={16} />
        </a>
      )}
    </>
  );
}
