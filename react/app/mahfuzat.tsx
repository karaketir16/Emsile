"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { recordAttempt } from "./learning";
import { useStudy } from "./progress";
import styles from "./mahfuzat.module.css";

type Token = {
  id: string;
  arabic: string;
  punctuation?: string;
  gloss: string;
};
const key = "emsile:memory:1";
const stages = [
  "Oku",
  "Hatırla",
  "Ezberden söyle",
  "Kontrol",
  "Sonuç",
] as const;
type Progress = {
  passage: number;
  round: number;
  part: number;
  stage: number;
  hints: number[];
  answers: number[];
  layout: number[];
};

function split(tokens: Token[]) {
  const parts: Token[][] = [];
  let start = 0;
  while (tokens.length - start > 10) {
    const remaining = tokens.length - start;
    const ideal = Math.round(remaining / Math.ceil(remaining / 9));
    let size = ideal;
    for (let n = Math.min(10, remaining - 4); n >= 5; n--) {
      if (tokens[start + n - 1].punctuation && Math.abs(n - ideal) <= 2) {
        size = n;
        break;
      }
    }
    parts.push(tokens.slice(start, start + size));
    start += size;
  }
  parts.push(tokens.slice(start));
  return parts;
}

function hidden(stage: number, i: number) {
  return stage === 2 || (stage === 1 && i % 2 === 1);
}

function read(): Progress | undefined {
  try {
    const p: Progress = JSON.parse(localStorage.getItem(key) ?? "null");
    const valid = (n: number, max: number) =>
      Number.isSafeInteger(n) && n >= 0 && n <= max;
    if (
      !p ||
      !valid(p.passage, 61) ||
      !p.passage ||
      !valid(p.round, 1_000_000) ||
      !valid(p.stage, 4) ||
      !Array.isArray(p.layout) ||
      !p.layout.length ||
      p.layout.length > 61 ||
      !p.layout.every((n) => valid(n, 10) && n >= 3) ||
      !valid(p.part, p.layout.length - 1) ||
      !Array.isArray(p.hints) ||
      !Array.isArray(p.answers)
    )
      return;
    const { part, stage, hints, answers, layout } = p;
    if (stage === 4 && part !== layout.length - 1) return;
    if (
      new Set(hints).size !== hints.length ||
      !hints.every((i) => valid(i, layout[part] - 1) && hidden(stage, i))
    )
      return;
    if (
      answers.length !== part + Number(stage === 4) &&
      !(stage === 3 && answers.length === part + 1)
    )
      return;
    if (!answers.every((i) => valid(i, layout.reduce((a, b) => a + b, 0) - 1)))
      return;
    return p;
  } catch {
    return;
  }
}

export function memoryPassage(): number | undefined {
  const saved = read();
  return saved?.stage === 4 ? undefined : saved?.passage;
}

function question(
  tokens: Token[],
  words: Token[],
  part: number,
  round: number,
  passage: number,
) {
  const seed = passage * 17 + part * 7 + round;
  const target = (seed + 1) % words.length;
  const answer = words[target];
  const choices: Token[] = [];
  const seen = new Set([answer.arabic.normalize()]);
  const offset = (target + 1 + part) % words.length;
  for (const token of [
    ...words.slice(offset),
    ...words.slice(0, offset),
    ...tokens,
  ]) {
    const word = token.arabic.normalize();
    if (seen.has(word)) continue;
    choices.push(token);
    seen.add(word);
    if (choices.length === 2) break;
  }
  choices.splice(seed % (choices.length + 1), 0, answer);
  return { target, answer, choices: choices.map((t) => tokens.indexOf(t)) };
}

export function Mahfuzat({
  passage,
  tokens,
}: {
  passage: number;
  tokens: Token[];
}) {
  const parts = split(tokens);
  const { progress, update: score } = useStudy();
  const layout = parts.map((words) => words.length);
  const questions = (round: number) =>
    parts.map((words, i) => question(tokens, words, i, round, passage));
  const initial: Progress = {
    passage,
    layout,
    part: 0,
    stage: 0,
    round: 0,
    hints: [],
    answers: [],
  };
  const [state, setState] = useState(() => {
    const saved = read();
    if (saved?.passage !== passage || saved.layout.join() !== layout.join())
      return initial;
    const quiz = questions(saved.round);
    return saved.answers.every((a, i) => quiz[i].choices.includes(a))
      ? saved
      : initial;
  });
  const heading = useRef<HTMLHeadingElement>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const { part, stage, round, hints, answers } = state;
  // Move focus with the new step, before a learner can focus a word in it.
  const previous = useRef({ part, stage });
  useLayoutEffect(() => {
    if (previous.current.stage !== stage || previous.current.part !== part) {
      previous.current = { part, stage };
      heading.current?.focus();
    }
  }, [part, stage]);
  const words = parts[part];
  const quiz = questions(round);
  const { target, answer, choices } = quiz[part];
  const selected = tokens[answers[part]];
  const finished = stage === 4;
  const last = part === parts.length - 1;
  const missed = quiz.filter((q, i) => tokens[answers[i]] !== q.answer);

  function update(next: Progress) {
    setState(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }

  function choose(index: number) {
    if (selected) return;
    update({ ...state, answers: [...answers, index] });
    recordAttempt("grammar:mahfuzat", tokens[index] === answer);
    score({
      attempts: progress.attempts + 1,
      correct: progress.correct + Number(tokens[index] === answer),
    });
  }

  return (
    <section
      className={`card ${styles.study}`}
      dir="ltr"
      aria-label="Mahfuzat çalışması"
    >
      <div className={styles.meta}>
        <span>
          Bölüm {part + 1} / {parts.length}
        </span>
        <span>{finished ? "Tamamlandı" : `Adım ${stage + 1} / 4`}</span>
      </div>
      <progress
        aria-label="Pasaj ilerlemesi"
        max={parts.length * 4}
        value={part * 4 + stage + Number(stage === 3 && !!selected)}
      />
      <h2 ref={heading} tabIndex={-1}>
        {stages[stage]}
      </h2>
      {finished ? (
        <>
          <strong>
            {parts.length} soruda {parts.length - missed.length} doğru
          </strong>
          {missed.length ? (
            <>
              <p>Tekrar ederken bu kelimelere dikkat et.</p>
              <ul className={styles.review}>
                {quiz.map(
                  (q, i) =>
                    missed.includes(q) && (
                      <li key={i}>
                        <small>{i + 1}. bölüm</small>
                        <bdi lang="ar" dir="rtl">
                          {q.answer.arabic}
                        </bdi>
                        <span>{q.answer.gloss}</span>
                      </li>
                    ),
                )}
              </ul>
            </>
          ) : (
            <p>Bütün boşlukları doğru tamamladın.</p>
          )}
          <button
            className={styles.primary}
            onClick={() =>
              update({ ...initial, round: (round + 1) % 1_000_001 })
            }
          >
            Pasajı tekrar çalış
          </button>
        </>
      ) : (
        <>
          <p>
            {
              [
                "Bölümü sesli oku. Kelimelerin sırasına dikkat et.",
                "Boşlukları sesli tamamla. İpucu için gizli kelimeye dokun.",
                "Bölümü baştan sona söyle. Takıldığın kelimeyi dokunarak aç.",
                "Boşluğa hangi kelime gelir?",
              ][stage]
            }
          </p>
          <div className={styles.text} lang="ar" dir="rtl">
            {words.map((token, i) => (
              <span key={token.id}>
                {hidden(stage, i) && !hints.includes(i) ? (
                  <button
                    lang="tr"
                    className={styles.blank}
                    aria-label={`${i + 1}. kelimeyi aç`}
                    onClick={() => update({ ...state, hints: [...hints, i] })}
                  >
                    •••
                  </button>
                ) : stage === 3 && i === target ? (
                  <mark>{selected ? answer.arabic : "؟"}</mark>
                ) : hints.includes(i) ? (
                  <mark>{token.arabic}</mark>
                ) : (
                  token.arabic
                )}
                {token.punctuation}
              </span>
            ))}
          </div>
          {stage === 3 && (
            <>
              <div className={styles.choices} dir="rtl">
                {choices.map((index) => (
                  <button
                    key={index}
                    lang="ar"
                    disabled={!!selected}
                    aria-pressed={tokens[index] === selected}
                    data-correct={!!selected && tokens[index] === answer}
                    onClick={() => choose(index)}
                  >
                    {tokens[index].arabic}
                  </button>
                ))}
              </div>
              <div role="status" className={styles.feedback}>
                {selected && (
                  <>
                    {selected === answer ? (
                      <strong>Doğru!</strong>
                    ) : (
                      <>
                        Seçtiğin{" "}
                        <bdi lang="ar" dir="rtl">
                          {selected.arabic}
                        </bdi>{" "}
                        ({selected.gloss}) bu boşluğa gelmiyor. Metinde{" "}
                        {target + 1}. kelime
                      </>
                    )}{" "}
                    <bdi lang="ar" dir="rtl">
                      {answer.arabic}
                    </bdi>{" "}
                    ({answer.gloss}).
                  </>
                )}
              </div>
            </>
          )}
          <button
            className={styles.primary}
            disabled={stage === 3 && !selected}
            onClick={() =>
              update({
                ...state,
                hints: [],
                part: stage === 3 && !last ? part + 1 : part,
                stage: stage === 3 && !last ? 0 : stage + 1,
              })
            }
          >
            {
              [
                "Bazı kelimeleri gizle",
                "Tümünü gizle",
                "Kendini sına",
                last ? "Sonucu gör" : "Sonraki bölüm",
              ][stage]
            }
          </button>
        </>
      )}
      {saveFailed && (
        <small role="alert">İlerleme bu cihazda kaydedilemedi.</small>
      )}
    </section>
  );
}
