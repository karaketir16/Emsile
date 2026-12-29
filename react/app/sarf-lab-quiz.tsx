import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, RotateCcw } from "lucide-react";
import { useStudy } from "./progress";
import { recordAttempt } from "./learning";
import { Heading } from "./ui";
import { StudyText } from "./study-text";
import {
  caseById,
  cases,
  ruleNames,
  type Rule,
  type LabCase,
} from "./sarf-lab-data";
import styles from "./sarf-lab.module.css";

const key = "emsile:sarf-round:1";
type Round = {
  start: string;
  ids: string[];
  order: number[][];
  picks: number[];
  step: number;
};
function shuffled<T>(items: T[]) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function begin(start: string, items: LabCase[]): Round {
  return {
    start,
    ids: items.map((c) => c.id),
    order: items.map(() => shuffled([0, 1, 2])),
    picks: [],
    step: 0,
  };
}
export function newLabRound(first?: LabCase) {
  const ordered = shuffled(Object.keys(ruleNames) as Rule[]).filter(
    (k) => k !== first?.rule,
  );
  const items = first ? [first] : [];
  for (const topic of ordered) {
    const options = cases.filter((c) => c.rule === topic);
    const other = options.filter(
      (c) => !items.some((item) => item.verb === c.verb),
    );
    items.push(shuffled(other.length ? other : options)[0]);
  }
  return begin(first?.id ?? "", items);
}
export function readLabRound(): Round | undefined {
  try {
    const r: Round = JSON.parse(localStorage.getItem(key) ?? "null");
    if (
      !r ||
      !(r.start === "" || caseById.has(r.start)) ||
      !Array.isArray(r.ids) ||
      r.ids.length < 1 ||
      r.ids.length > 5 ||
      new Set(r.ids).size !== r.ids.length ||
      !r.ids.every((id) => caseById.has(id)) ||
      !Array.isArray(r.order) ||
      r.order.length !== r.ids.length ||
      !r.order.every(
        (row) =>
          Array.isArray(row) &&
          row.length === 3 &&
          [0, 1, 2].every((n) => row.includes(n)),
      ) ||
      !Number.isInteger(r.step) ||
      r.step < 0 ||
      r.step >= r.ids.length ||
      !Array.isArray(r.picks) ||
      ![r.step, r.step + 1].includes(r.picks.length) ||
      !r.picks.every((n) => [0, 1, 2].includes(n))
    )
      return;
    return r;
  } catch {
    return;
  }
}
function Explanation({ item }: { item: LabCase }) {
  return (
    <div className={styles.explanation}>
      <p>
        <bdi lang="ar">{item.final}</bdi> · {item.meaning}
      </p>
      {item.changes.length ? (
        item.changes.map((c) => (
          <p key={c.name}>
            <StudyText>{c.why}</StudyText>
          </p>
        ))
      ) : (
        <p>
          <StudyText>
            {item.verb.root +
              " kökünü " +
              item.pattern +
              " veznine yerleştir. İkinci kök harfinin harekesini vezindeki ع harfinden al."}
          </StudyText>
        </p>
      )}
    </div>
  );
}
export function LabQuiz({ start }: { start?: LabCase }) {
  const { progress, update } = useStudy();
  const [round, set] = useState(() => {
    const saved = readLabRound();
    return saved && (!start || saved.start === start.id)
      ? saved
      : newLabRound(start);
  });
  const [warning, warn] = useState(false);
  useEffect(() => {
    if (round.step === 0 && !round.picks.length) {
      try {
        localStorage.setItem(key, JSON.stringify(round));
      } catch {
        warn(true);
      }
    }
  }, [round]);
  const { ids, order, picks, step } = round;
  const item = caseById.get(ids[step]);
  const answer = picks[step];
  const done = answer !== undefined;
  const errors = ids
    .filter((_, i) => picks[i] !== 0)
    .map((id) => caseById.get(id)!);
  function save(next: Round) {
    set(next);
    try {
      if (next.step === next.ids.length) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(next));
    } catch {
      warn(true);
    }
  }
  function score(n: number) {
    if (!item || done) return;
    recordAttempt("lab:" + item.rule, n === 0);
    update({
      attempts: progress.attempts + 1,
      correct: progress.correct + Number(n === 0),
    });
    save({ ...round, picks: [...picks, n] });
  }
  const home = "sarf" + (round.start ? "/" + round.start : "");
  return (
    <div className={styles.quiz}>
      <Heading title="Kendini sına" back={home} label="Sarf Laboratuvarı" />
      {warning && <p role="alert">Bu tarayıcı turu kaydedemedi.</p>}
      {item ? (
        <section className={"card " + styles.work}>
          <div className={styles.line}>
            <strong>
              Soru {step + 1} / {ids.length}
            </strong>
            <span>
              {item.variant === "iftial"
                ? "İftiâl"
                : item.variant === "mazi"
                  ? "Mâzi"
                  : item.variant === "ben"
                    ? "Muzâri · Ben"
                    : "Muzâri"}
            </span>
          </div>
          <progress max={ids.length} value={step + Number(done)} />
          <div className={styles.forms}>
            <div>
              <small>Kök</small>
              <bdi lang="ar">{item.verb.root}</bdi>
            </div>
            <div>
              <small>Başlangıç kalıbı</small>
              <bdi lang="ar">{item.pattern}</bdi>
            </div>
          </div>
          {item.changes.length > 0 && (
            <p className={styles.base}>
              Takdirî biçim <bdi lang="ar">{item.base}</bdi>
            </p>
          )}
          <h2>
            <StudyText>{item.question.prompt}</StudyText>
          </h2>
          <div className={styles.choices}>
            {order[step].map((i) => (
              <button
                key={i}
                className="outline"
                disabled={done}
                data-right={done && i === 0}
                data-wrong={done && i === answer && i !== 0}
                onClick={() => score(i)}
              >
                <span>
                  <StudyText>{item.question.choices[i]}</StudyText>
                </span>
              </button>
            ))}
          </div>
          {done && (
            <>
              <strong role="status">
                {answer === 0 ? "Doğru!" : "Doğru cevap · "}
                <StudyText>
                  {answer === 0 ? "" : item.question.choices[0]}
                </StudyText>
              </strong>
              <Explanation item={item} />
              <div className={styles.actions}>
                <a className="nextLink" href={"#sarf/" + item.id}>
                  <BookOpen size={16} />
                  Adımları incele
                </a>
                <button
                  className="primary"
                  onClick={() => save({ ...round, step: step + 1 })}
                >
                  {step + 1 === ids.length ? "Sonucu gör" : "Sonraki soru"}{" "}
                  <ArrowRight size={16} />
                </button>
              </div>
            </>
          )}
          <button
            className="nextLink"
            onClick={() => {
              try {
                localStorage.removeItem(key);
              } catch {
                warn(true);
              }
              location.hash = home;
            }}
          >
            Turu bırak
          </button>
        </section>
      ) : (
        <section className={"card " + styles.work}>
          <h2>
            İlk denemede {ids.length - errors.length} / {ids.length} doğru
          </h2>
          <p>
            {errors.length
              ? "Tekrar etmek istediğin örneğin adımlarını açabilirsin."
              : "Tur tamamlandı. Yeni örneklerle devam edebilirsin."}
          </p>
          {errors.map((c) => (
            <a key={c.id} className={styles.example} href={"#sarf/" + c.id}>
              <strong>{ruleNames[c.rule]}</strong>
              <bdi lang="ar">{c.final}</bdi>
              <ArrowRight size={16} />
            </a>
          ))}
          <div className={styles.actions}>
            {!!errors.length && (
              <button
                className="primary"
                onClick={() => save(begin(round.start, errors))}
              >
                Yanlışları tekrar çalış
              </button>
            )}
            <button
              className="outline"
              onClick={() => save(newLabRound(start))}
            >
              <RotateCcw size={15} />
              Yeni tur
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
