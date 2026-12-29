import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Braces,
  EyeOff,
  PenLine,
  RotateCcw,
} from "lucide-react";
import { passages } from "./data";
import { useStudy } from "./progress";
import { irabDrills, terkipDrills } from "./grammar-drills";
import { Mahfuzat, memoryPassage } from "./mahfuzat";
import { loadLearning, recordAttempt } from "./learning";
import { Heading } from "./ui";
import { StudyText } from "./study-text";
import type { Phrase } from "./ibare";
import styles from "./passage-practice.module.css";

const activities = [
  {
    id: "irab",
    name: "İ‘rab",
    icon: PenLine,
    desc: "İşaretli kelimenin görevini veya i‘rab gerekçesini bul.",
  },
  {
    id: "terkip",
    name: "Terkip",
    icon: Braces,
    desc: "Yönergede tarif edilen grubu metinden seç.",
  },
  {
    id: "mahfuzat",
    name: "Mahfuzat",
    icon: EyeOff,
    desc: "Kelimeleri aşamalı olarak gizle, sonra hafızanı sına.",
  },
];
type Token = {
  id: string;
  arabic: string;
  punctuation?: string;
  gloss: string;
};
type Passage = { tokens: Token[]; phrases: Phrase[] };
const path = (mode: string, n: number) => "#ibare-pratik/" + mode + "/" + n;
const key = "emsile:ibare-round:1";
type Answer = {
  id: string;
  order: number[];
  picked: string[];
  checked: boolean;
};
function readAnswer() {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") as Answer | null;
  } catch {
    return null;
  }
}
function restore(id: string, tokens: Token[]): Answer {
  const previous = readAnswer();
  if (
    previous?.id === id &&
    typeof previous.checked === "boolean" &&
    Array.isArray(previous.order) &&
    previous.order.length === 3 &&
    previous.order.slice().sort().join() === "0,1,2" &&
    previous.order.every(Number.isInteger) &&
    Array.isArray(previous.picked) &&
    new Set(previous.picked).size === previous.picked.length &&
    (id.startsWith("irab/")
      ? previous.picked.length <= 1 &&
        previous.picked.every((v) => ["0", "1", "2"].includes(v))
      : previous.picked.every((v) => tokens.some((t) => t.id === v))) &&
    (!previous.checked || previous.picked.length)
  )
    return previous;
  return fresh(id);
}
function fresh(id: string): Answer {
  const order = [0, 1, 2];
  for (let i = 2; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { id, order, picked: [], checked: false };
}

function Grammar({
  n,
  mode,
  content,
}: {
  n: number;
  mode: string;
  content: Passage;
}) {
  const { tokens, phrases } = content;
  const { progress, update } = useStudy();
  const id = mode + "/" + n;
  const irab = mode === "irab" ? irabDrills[n - 1] : undefined;
  const question = irab ?? terkipDrills[n - 1];
  const phrase = irab
    ? undefined
    : phrases.find((g) => g.id === terkipDrills[n - 1].phrase);
  const [answer, set] = useState(() => restore(id, tokens));
  const [showAll, expand] = useState(false);
  const [failed, warn] = useState(false);
  if (!question || (!irab && !phrase))
    return (
      <p role="alert">
        Bu alıştırma yüklenemedi. <a href="#ibare-pratik">Pasaj seç</a>
      </p>
    );
  const { checked, picked } = answer;
  const target = irab ? [irab.token] : phrase!.tokenIds;
  const first = tokens.findIndex((t) => target.includes(t.id));
  const last = tokens.findLastIndex((t) => target.includes(t.id));
  const size = Math.max(14, last - first + 7);
  const start = showAll
    ? 0
    : Math.max(
        0,
        Math.min(
          tokens.length - size,
          Math.floor((first + last - size + 1) / 2),
        ),
      );
  const end = showAll ? tokens.length : start + size;
  const right = irab ? ["0"] : target;
  const correct =
    right.length === picked.length && right.every((t) => picked.includes(t));
  function change(next: Answer) {
    set(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      warn(true);
    }
  }
  function submit(value: string[]) {
    if (checked || !value.length) return;
    const ok =
      right.length === value.length && right.every((t) => value.includes(t));
    recordAttempt("grammar:" + mode, ok, id);
    update({
      attempts: progress.attempts + 1,
      correct: progress.correct + Number(ok),
    });
    change({ ...answer, picked: value, checked: true });
  }
  const correctText = irab
    ? irab.choices[0]
    : tokens
        .filter((t) => target.includes(t.id))
        .map((t) => t.arabic)
        .join(" ");
  return (
    <section className={"card " + styles.card}>
      <div className="eyebrow">
        {n}. pasaj · {passages[n - 1].section}
      </div>
      <h2>
        <StudyText>{question.prompt}</StudyText>
      </h2>
      <div
        className={styles.context}
        dir="rtl"
        lang="ar"
        aria-label="Pasaj metni"
      >
        {start > 0 && <span>…</span>}
        {tokens.slice(start, end).map((t) =>
          irab ? (
            <span key={t.id} data-target={t.id === irab.token}>
              {t.arabic}
              {t.punctuation}
            </span>
          ) : (
            <button
              key={t.id}
              disabled={checked}
              aria-pressed={picked.includes(t.id)}
              data-right={checked && target.includes(t.id)}
              data-wrong={
                checked && picked.includes(t.id) && !target.includes(t.id)
              }
              onClick={() =>
                change({
                  ...answer,
                  picked: picked.includes(t.id)
                    ? picked.filter((v) => v !== t.id)
                    : [...picked, t.id],
                })
              }
            >
              {t.arabic}
              {t.punctuation}
            </button>
          ),
        )}
        {end < tokens.length && <span>…</span>}
      </div>
      {tokens.length > size && (
        <button className="nextLink" onClick={() => expand(!showAll)}>
          {showAll ? "Soruya odaklan" : "Pasajın tamamını göster"}
        </button>
      )}
      {irab ? (
        <div className={styles.options}>
          {answer.order.map((i) => (
            <button
              className="outline"
              key={i}
              disabled={checked}
              aria-pressed={picked.includes(String(i))}
              data-right={checked && i === 0}
              data-wrong={checked && !correct && picked.includes(String(i))}
              onClick={() => submit([String(i)])}
            >
              <span>
                <StudyText>{irab.choices[i]}</StudyText>
              </span>
            </button>
          ))}
        </div>
      ) : (
        !checked && (
          <div className="actions">
            <button
              className="outline"
              disabled={!picked.length}
              onClick={() => change({ ...answer, picked: [] })}
            >
              Seçimi temizle ({picked.length})
            </button>
            <button
              disabled={!picked.length}
              className="primary"
              onClick={() => submit(picked)}
            >
              Kontrol et
            </button>
          </div>
        )
      )}
      {failed && <p role="alert">Tarayıcı bu soruyu kaydedemedi.</p>}
      {checked && (
        <>
          <div className={styles.result} data-ok={correct}>
            <strong role="status">
              {correct
                ? "Doğru!"
                : irab
                  ? "Bu seçenek doğru değil."
                  : "Seçtiğin kelime grubu farklı."}
            </strong>
            <p>
              <StudyText>{correctText}</StudyText>
            </p>
            <p>
              <StudyText>{question.explanation}</StudyText>
            </p>
            <a
              className="nextLink"
              href={
                "#ibare/" +
                n +
                "/" +
                tokens[first].id +
                "/" +
                (phrase?.id ?? "irab")
              }
            >
              <BookOpen size={16} />
              Tahlili aç
            </a>
          </div>
          <div className="actions">
            <button className="outline" onClick={() => change(fresh(id))}>
              <RotateCcw size={16} />
              Yeniden çöz
            </button>
            <a
              className="primary"
              href={n < passages.length ? path(mode, n + 1) : "#ibare-pratik"}
            >
              {n < passages.length ? "Sonraki pasaj" : "Çalışmalara dön"}
              <ArrowRight size={16} />
            </a>
          </div>
        </>
      )}
    </section>
  );
}

export function PassagePractice({
  mode,
  number,
}: {
  mode?: string;
  number: number;
}) {
  const current = activities.find((a) => a.id === mode);
  const fixed = !!passages[number - 1];
  const n = fixed ? number : 1;
  const [content, load] = useState<Passage>();
  const [failed, mark] = useState(false);
  const [refresh, retry] = useState(0);
  const [history] = useState(() => loadLearning().drills ?? {});
  useEffect(() => {
    if (!current) return;
    const controller = new AbortController();
    fetch("/Emsile/passages/" + passages[n - 1].file, {
      signal: controller.signal,
    })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(load)
      .catch(() => {
        if (!controller.signal.aborted) mark(true);
      });
    return () => controller.abort();
  }, [current, n, refresh]);
  const memory = memoryPassage();
  const pending = readAnswer();
  return (
    <div className={styles.wrapper}>
      <Heading
        title={current?.name ?? "İbare alıştırmaları"}
        back={current ? "ibare-pratik" : fixed ? "ibare/" + n : "pratik"}
        label={
          current ? "İbare alıştırmaları" : fixed ? n + ". pasaj" : "Pratik"
        }
      />
      {!current && (
        <p className={styles.lead}>
          Metnü’l-Binâ’nın 61 pasajında kelimelerin görevlerini, birbirleriyle
          ilişkilerini ve okunuşlarını çalış.
        </p>
      )}
      <div className={styles.bar}>
        <select
          aria-label="Çalışılacak pasaj"
          value={fixed ? n : ""}
          onChange={(e) =>
            (location.hash = e.target.value
              ? path(current?.id ?? "sec", Number(e.target.value))
              : "#ibare-pratik")
          }
        >
          {!current && <option value="">Tüm pasajlar · Sırayla çalış</option>}
          {passages.map((p, i) => (
            <option key={p.file} value={i + 1}>
              {i + 1}. pasaj · {p.section}
              {current && history[current.id + "/" + (i + 1)] !== undefined
                ? history[current.id + "/" + (i + 1)]
                  ? " ✓"
                  : " · Tekrar"
                : ""}
            </option>
          ))}
        </select>
        {current && (
          <a href={path("sec", n)} className="nextLink">
            Çalışmayı değiştir
          </a>
        )}
      </div>
      {!current ? (
        <div className={styles.modes}>
          {activities.map(({ id, name, desc, icon: Icon }) => {
            const answered = passages.map<boolean | undefined>(
              (_, i) => history[id + "/" + (i + 1)],
            );
            const studied = answered.filter((x) => x !== undefined).length;
            const wrong = answered.indexOf(false) + 1;
            const position =
              pending &&
              !pending.checked &&
              typeof pending.id === "string" &&
              pending.id.startsWith(id + "/")
                ? Number(pending.id.split("/")[1])
                : 0;
            const resume =
              id === "mahfuzat"
                ? memory
                : passages[position - 1]
                  ? position
                  : 0;
            const next = fixed
              ? n
              : resume || answered.indexOf(undefined) + 1 || wrong || 1;
            return (
              <section className={"card " + styles.mode} key={id}>
                <Icon size={24} />
                <h2>{name}</h2>
                <p>{desc}</p>
                {id !== "mahfuzat" && (
                  <small>
                    {studied} / {passages.length} pasaj ·{" "}
                    {answered.filter(Boolean).length} doğru
                  </small>
                )}
                <a className="primary" href={path(id, next)}>
                  {next}. pasaj{resume === next ? " · Devam et" : " · Başla"}{" "}
                  <ArrowRight size={16} />
                </a>
                {wrong > 0 && (
                  <a className="nextLink" href={path(id, wrong)}>
                    Tekrar et · {wrong}. pasaj
                  </a>
                )}
              </section>
            );
          })}
        </div>
      ) : failed ? (
        <button
          className="outline"
          onClick={() => {
            mark(false);
            retry(refresh + 1);
          }}
        >
          Pasaj yüklenemedi. Yeniden dene
        </button>
      ) : !content ? (
        <p role="status">Metin yükleniyor…</p>
      ) : current.id === "mahfuzat" ? (
        <Mahfuzat passage={n} tokens={content.tokens} />
      ) : (
        <Grammar mode={current.id} n={n} content={content} />
      )}
    </div>
  );
}
