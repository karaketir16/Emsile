import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  NotebookPen,
  PencilLine,
  Trash2,
} from "lucide-react";
import { passages } from "./data";
import { currentToken } from "./ibare";
import { Heading } from "./ui";
import styles from "./notebook.module.css";

const storageKey = "emsile:notebook:1";
const levels = ["Öğreniyorum", "Zorlanıyorum", "Öğrendim"] as const;
type Word = {
  passage: number;
  id: string;
  arabic: string;
  gloss: string;
  root?: string;
};
type Entry = Word & { status: (typeof levels)[number]; note: string };
type Notes = { words: Entry[]; notes: Record<number, string> };
const empty: Notes = { words: [], notes: {} };

function readNotes(): Notes {
  const parsed = JSON.parse(localStorage.getItem(storageKey) ?? "null");
  if (!parsed) return empty;
  if (
    !Array.isArray(parsed.words) ||
    !parsed.notes ||
    typeof parsed.notes !== "object"
  )
    throw Error("Defter okunamadı");
  const stored: Entry[] = parsed.words.filter(
    (w: Entry) =>
      w &&
      passages[w.passage - 1] &&
      typeof w.id === "string" &&
      typeof w.arabic === "string" &&
      typeof w.gloss === "string" &&
      typeof w.note === "string" &&
      (!w.root || typeof w.root === "string") &&
      levels.includes(w.status),
  );
  const mapped = new Map<string, Entry>();
  for (const w of stored) {
    const id = currentToken(w.id);
    const old = mapped.get(id);
    const next = id === w.id ? w : { ...w, passage: 42, id };
    if (old) {
      next.note = [...new Set([old.note, w.note].filter(Boolean))].join("\n");
      if (old.status === "Zorlanıyorum") next.status = old.status;
    }
    mapped.set(id, next);
  }
  const words = Array.from(mapped.values());
  const notes = Object.fromEntries(
    Object.entries(parsed.notes).filter(
      ([n, value]) => passages[Number(n) - 1] && typeof value === "string",
    ),
  );
  return { words, notes: notes as Record<number, string> };
}

export function savedWords(): { passage: number; id: string }[] {
  try {
    return readNotes().words.map(({ passage, id }) => ({ passage, id }));
  } catch {
    return [];
  }
}

export function useNotebook() {
  const [book, setBook] = useState(empty);
  const [error, setError] = useState("");
  useEffect(() => {
    function sync() {
      try {
        setBook(readNotes());
        setError("");
      } catch {
        setError("Defter bu tarayıcıda açılamadı.");
      }
    }
    function changed(e: StorageEvent) {
      if (!e.key || e.key === storageKey) sync();
    }
    sync();
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }, []);
  function write(change: (current: Notes) => Notes) {
    try {
      const next = change(readNotes());
      localStorage.setItem(storageKey, JSON.stringify(next));
      setBook(next);
      setError("");
    } catch {
      setError(
        "Değişiklik kaydedilemedi. Tarayıcının depolama alanını kontrol et.",
      );
    }
  }
  function saveWord(
    word: Word,
    patch: Partial<Pick<Entry, "note" | "status">> = {},
  ) {
    write((current) => {
      const existing = current.words.find((w) => sameWord(w, word));
      const words = existing
        ? current.words.map((w) => (sameWord(w, word) ? { ...w, ...patch } : w))
        : [
            { ...word, status: levels[0], note: "", ...patch },
            ...current.words,
          ];
      return { ...current, words };
    });
  }
  function removeWord(word: Word) {
    write((current) => ({
      ...current,
      words: current.words.filter((w) => !sameWord(w, word)),
    }));
  }
  function saveNote(number: number, text: string) {
    write((current) => {
      const notes = { ...current.notes };
      if (text) notes[number] = text;
      else delete notes[number];
      return { ...current, notes };
    });
  }
  return { ...book, error, saveWord, removeWord, saveNote };
}
type NotebookState = ReturnType<typeof useNotebook>;
function sameWord(a: Word, b: Word) {
  return a.id === b.id && a.passage === b.passage;
}

function Editor({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <details className={styles.editor}>
      <summary>
        <PencilLine size={16} />
        {label}
        {value && <Check size={15} />}
      </summary>
      <textarea
        aria-label={label}
        dir="auto"
        rows={3}
        placeholder="Notunu yaz…"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <small>Bu tarayıcıya otomatik kaydedilir.</small>
    </details>
  );
}

export function PassageNote({
  number,
  book,
}: {
  number: number;
  book: NotebookState;
}) {
  return (
    <Editor
      label="Pasaj notum"
      value={book.notes[number] ?? ""}
      onChange={(value) => book.saveNote(number, value)}
    />
  );
}

export function WordTools({
  book,
  word,
  inReader = false,
}: {
  book: NotebookState;
  word: Word;
  inReader?: boolean;
}) {
  const entry = book.words.find((w) => sameWord(w, word));
  const [confirm, setConfirm] = useState(false);
  return (
    <div className={styles.tools}>
      {book.error && <p role="alert">{book.error}</p>}
      {!entry ? (
        <button className="outline" onClick={() => book.saveWord(word)}>
          <NotebookPen size={16} />
          Deftere ekle
        </button>
      ) : (
        <>
          <div className={styles.inline}>
            <select
              aria-label="Öğrenme durumu"
              value={entry.status}
              onChange={(e) =>
                book.saveWord(word, {
                  status: e.target.value as Entry["status"],
                })
              }
            >
              {levels.map((level) => (
                <option key={level}>{level}</option>
              ))}
            </select>
            <button
              type="button"
              className="iconBtn"
              aria-label="Defterden çıkar"
              title="Defterden çıkar"
              onClick={() => setConfirm(true)}
            >
              <Trash2 size={17} />
            </button>
          </div>
          {confirm && (
            <div className={styles.confirm}>
              <div>
                {entry.note
                  ? "Kelime ve notu silinsin mi?"
                  : "Kelime defterden çıkarılsın mı?"}
              </div>
              <button
                className="outline"
                onClick={() => {
                  book.removeWord(word);
                  setConfirm(false);
                }}
              >
                Çıkar
              </button>
              <button className="outline" onClick={() => setConfirm(false)}>
                Vazgeç
              </button>
            </div>
          )}
          <Editor
            label="Kelime notum"
            value={entry.note}
            onChange={(note) => book.saveWord(word, { note })}
          />
        </>
      )}
      {inReader && (
        <a className={styles.link} href="#defter">
          Defterim <ArrowRight size={15} />
        </a>
      )}
    </div>
  );
}

function source(word: Word) {
  return "#ibare/" + word.passage + "/" + word.id;
}
function title(number: number) {
  return passages[number - 1].section + " · " + number + ". pasaj";
}

function Related({
  root,
  saved,
  book,
}: {
  root: string;
  saved: Entry[];
  book: NotebookState;
}) {
  const [related, setRelated] = useState<Word[]>();
  const [error, setError] = useState(false);
  async function load() {
    setError(false);
    try {
      const response = await fetch("/Emsile/passages/words.json");
      if (!response.ok) throw Error();
      const data: Omit<Word, "passage">[][] = await response.json();
      setRelated(
        data.flatMap((tokens, i) =>
          tokens
            .filter((t) => t.root === root)
            .map((t) => ({ ...t, passage: i + 1 })),
        ),
      );
    } catch {
      setError(true);
    }
  }
  const others = related?.filter((t) => !saved.some((w) => sameWord(w, t)));
  return (
    <details
      className={styles.related}
      onToggle={(event) => {
        if (event.currentTarget.open && !related) void load();
      }}
    >
      <summary>Aynı kökten diğer örnekler</summary>
      {error ? (
        <button className="outline" onClick={load}>
          Yeniden dene
        </button>
      ) : !others ? (
        <p>Örnekler yükleniyor…</p>
      ) : others.length ? (
        others.map((w) => (
          <div key={source(w)} className={styles.example}>
            <a href={source(w)}>
              <bdi dir="rtl" lang="ar">
                {w.arabic}
              </bdi>
              <span>
                {w.gloss}
                <small>{title(w.passage)}</small>
              </span>
            </a>
            <button
              className="iconBtn"
              title="Deftere ekle"
              aria-label={w.arabic + " kelimesini ekle"}
              onClick={() => book.saveWord(w)}
            >
              <NotebookPen size={18} />
            </button>
          </div>
        ))
      ) : (
        <p>Kitapta bu kökten başka örnek kalmadı.</p>
      )}
    </details>
  );
}

export function Notebook() {
  const book = useNotebook();
  // A saved entry is a snapshot. Always display the latest study spelling
  // and root, retaining the student's own notes, order and status.
  const [index, setIndex] = useState<Map<string, Word>>();
  const hasWords = book.words.length > 0;
  useEffect(() => {
    if (!hasWords) return;
    const controller = new AbortController();
    fetch("/Emsile/passages/words.json", { signal: controller.signal })
      .then((r) => r.json())
      .then((pages: Word[][]) =>
        setIndex(new Map(pages.flat().map((w) => [w.id, w]))),
      )
      .catch(() => {}); // Keep the local snapshot if the book is unavailable.
    return () => controller.abort();
  }, [hasWords]);
  const [filter, setFilter] = useState("");
  const [showNotes, setShowNotes] = useState(false);
  const groups = new Map<string, Entry[]>();
  for (const saved of book.words) {
    const current = index?.get(saved.id);
    const w = current
      ? {
          ...saved,
          root: current.root,
          arabic: current.arabic,
          gloss: current.gloss,
        }
      : saved;
    if (filter && w.status !== filter) continue;
    const root = w.root ?? "";
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root)!.push(w);
  }
  const [editing, setEditing] = useState<number>();
  const numbers = Object.keys(book.notes).map(Number);
  if (editing && !numbers.includes(editing)) numbers.push(editing);
  return (
    <>
      <Heading title="Kelime defterim" />
      {book.error && <p role="alert">{book.error}</p>}
      <div className={styles.head}>
        <div className="segments">
          <button aria-pressed={!showNotes} onClick={() => setShowNotes(false)}>
            Kelimeler ({book.words.length})
          </button>
          <button aria-pressed={showNotes} onClick={() => setShowNotes(true)}>
            Pasaj notları ({numbers.length})
          </button>
        </div>
        {!showNotes && book.words.length > 0 && (
          <a className="primary" href="#metin/defter">
            Kelimelerimi çalış <ArrowRight size={16} />
          </a>
        )}
      </div>
      {showNotes ? (
        numbers.length ? (
          numbers.map((n) => (
            <article
              key={n}
              className={"card " + styles.note}
              onFocus={() => setEditing(n)}
              onBlur={() => setEditing(undefined)}
            >
              <a className={styles.link} href={"#ibare/" + n}>
                {title(n)} <ArrowRight size={15} />
              </a>
              <p dir="auto">{book.notes[n]}</p>
              <PassageNote number={n} book={book} />
            </article>
          ))
        ) : (
          <Empty text="İbare okuyucuda “Pasaj notum” alanına eklediğin notlar burada görünür." />
        )
      ) : !book.words.length ? (
        <Empty text="İbarede bir kelimeye dokun ve tahlil panelinden “Deftere ekle”yi seç." />
      ) : (
        <>
          <select
            className={styles.filter}
            aria-label="Duruma göre filtrele"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">Tüm durumlar</option>
            {levels.map((level) => (
              <option key={level}>{level}</option>
            ))}
          </select>
          {!groups.size && <p>Bu durumda kelime yok.</p>}
          {[...groups.entries()].map(([root, entries]) => (
            <section key={root} className={"card " + styles.group}>
              <h2>
                {root ? (
                  <>
                    <span>Kök</span>
                    <bdi lang="ar" dir="rtl">
                      {root}
                    </bdi>
                  </>
                ) : (
                  "Kök bilgisi olmayanlar"
                )}
              </h2>
              {entries.map((w) => (
                <article className={styles.item} key={source(w)}>
                  <div>
                    <a href={source(w)} className={styles.link}>
                      {title(w.passage)} <ArrowRight size={15} />
                    </a>
                    <div className={styles.row}>
                      <bdi lang="ar" dir="rtl">
                        {w.arabic}
                      </bdi>
                      <strong>{w.gloss}</strong>
                    </div>
                    {w.note && <p dir="auto">{w.note}</p>}
                  </div>
                  <WordTools book={book} word={w} />
                </article>
              ))}
              {root && <Related root={root} saved={book.words} book={book} />}
            </section>
          ))}
        </>
      )}
    </>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className={"card " + styles.note}>
      <p>{text}</p>
      <a className="nextLink" href="#ibare">
        <BookOpen size={17} />
        İbareleri aç
      </a>
    </div>
  );
}
