import { useState, useEffect, useRef, type CSSProperties } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Check,
  X,
  Minus,
  Plus,
} from "lucide-react";
import { book, passages } from "./data";
import { StudyText } from "./study-text";
import {
  Parts,
  WordFields,
  type WordPart,
  type Analysis,
} from "./word-analysis";
import { sourcePage, wordLinks, type Phrase } from "./ibare";
import { BookmarkButton, Complete, Heading } from "./ui";
import { useStudy } from "./progress";
import { WordTools, PassageNote, useNotebook } from "./notebook";
import { ReadingControls } from "./reading-controls";
import { Report } from "./about";
import { labForWord } from "./sarf-lab-data";
import { textRoundHref } from "./text-round";
import notebookStyles from "./notebook.module.css";
import styles from "./reader.module.css";

const settingsKey = "emsile:reader:1";
const defaults = { vowels: true, gloss: false, translation: false, scale: 1 };
const scales = [0.85, 1, 1.15, 1.3, 1.45];

function useReaderSettings() {
  const [settings, setSettings] = useState(defaults);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(settingsKey) ?? "null");
      if (!saved) return;
      setSettings({
        vowels: saved.vowels !== false,
        gloss: saved.gloss === true,
        translation: saved.translation === true,
        scale: scales.includes(saved.scale) ? saved.scale : defaults.scale,
      });
    } catch {
      // Reading also works with browser storage disabled.
    }
  }, []);
  function change(patch: Partial<typeof defaults>) {
    const next = { ...settings, ...patch };
    setSettings(next);
    try {
      localStorage.setItem(settingsKey, JSON.stringify(next));
    } catch {
      // Keep the current settings in memory.
    }
  }
  return { settings, change };
}

type Passage = {
  phrases?: Phrase[];
  title?: string;
  subtitle?: string;
  translation: string;
  notes?: { label: string; text: string }[];
  editorialCorrection?: string;
  tokens: {
    id: string;
    arabic: string;
    printedArabic?: string;
    punctuation?: string;
    gloss: string;
    analysis: Analysis;
    parts?: WordPart[];
  }[];
};

// Follow the sarf tables' tanwin spelling in study mode. In print mode the
// original placement and the book's own vowels must survive verbatim.
function studySpelling(word: string) {
  return word.replaceAll("ًا", "اً");
}

export function Reader({
  index,
  tokenId,
  origin,
}: {
  index: number;
  tokenId?: string;
  origin?: string;
}) {
  const {
    progress: { read },
  } = useStudy();
  const { settings, change } = useReaderSettings();
  const { vowels, gloss, translation, scale } = settings;
  const sizeIndex = scales.indexOf(scale);
  if (!passages[index])
    return (
      <>
        <Heading title="İbare" />
        <h2>{book.title}</h2>
        <p className="mb-6 mt-2">
          Bir kelime seç. Terkip görünümünde önce kelime grubunu, ardından
          cümledeki görevini incele. Tahliller yapay zekâ desteğiyle
          hazırlanmıştır, yanlışlar olabilir.{" "}
          <a href="#hakkinda" className="underline">
            Hakkında ve Kaynaklar
          </a>
        </p>
        <a href="#ibare-pratik" className="outline mb-5">
          İ‘rab, terkip ve mahfuzat <ArrowRight size={16} />
        </a>
        <div className="card rows">
          {book.sections.map((s) => (
            <div key={s.id} className="chapter">
              <h3>{s.title}</h3>
              <div className="flex gap-2 flex-wrap">
                {s.passages.map((file) => {
                  const n =
                    passages.findIndex((p) => file.endsWith("/" + p.file)) + 1;
                  return (
                    <a key={file} className="outline" href={"#ibare/" + n}>
                      {read.includes(n) && <Check size={15} />}
                      {n}. pasaj
                      <ChevronRight size={14} />
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </>
    );
  const number = index + 1;
  return (
    <>
      <Heading
        title={passages[index].section}
        back="ibare"
        label={book.shortTitle}
      >
        <BookmarkButton
          place={"ibare/" + number + (tokenId ? "/" + tokenId : "")}
        />
      </Heading>
      <div className={styles.controls}>
        <select
          aria-label="Pasaj"
          value={number}
          onChange={(e) => (location.hash = "ibare/" + e.target.value)}
        >
          {passages.map((p, i) => (
            <option key={p.file} value={i + 1}>
              {i + 1} / {passages.length} · {p.section}
            </option>
          ))}
        </select>
        <div
          className={styles.sizing}
          role="group"
          aria-label="Arapça yazı boyutu"
        >
          <button
            aria-label="Yazıyı küçült"
            disabled={sizeIndex === 0}
            onClick={() => change({ scale: scales[sizeIndex - 1] })}
          >
            <Minus size={16} />
          </button>
          <span aria-live="polite">%{Math.round(scale * 100)}</span>
          <button
            aria-label="Yazıyı büyüt"
            disabled={sizeIndex === scales.length - 1}
            onClick={() => change({ scale: scales[sizeIndex + 1] })}
          >
            <Plus size={16} />
          </button>
        </div>
        <div className={styles.toggles}>
          <button
            className="outline"
            aria-pressed={vowels}
            title="Baskı yazımı ile öğretim okuması arasında geçiş yap"
            onClick={() => change({ vowels: !vowels })}
          >
            Harekeler
          </button>
          <button
            className="outline"
            aria-pressed={gloss}
            onClick={() => change({ gloss: !gloss })}
          >
            Kırık mana
          </button>
          <button
            className="outline"
            aria-pressed={translation}
            onClick={() => change({ translation: !translation })}
          >
            Tercüme
          </button>
        </div>
      </div>
      <Text
        key={index}
        index={index}
        tokenId={tokenId}
        origin={origin}
        settings={settings}
      />
      <div className="actions">
        {index > 0 && (
          <a className="nextLink" href={"#ibare/" + index}>
            <ArrowLeft size={17} />
            Önceki
          </a>
        )}
        {number < passages.length && (
          <a className="nextLink ml-auto" href={"#ibare/" + (number + 1)}>
            Sonraki
            <ArrowRight size={17} />
          </a>
        )}
      </div>
    </>
  );
}
function groupsFor(content: Passage, id: string) {
  return (content.phrases ?? [])
    .filter((g) => g.tokenIds.includes(id))
    .sort((a, b) => a.tokenIds.length - b.tokenIds.length);
}
function Text({
  index,
  tokenId,
  origin,
  settings,
}: {
  index: number;
  tokenId?: string;
  origin?: string;
  settings: typeof defaults;
}) {
  const { vowels, gloss, translation, scale } = settings;
  const notebook = useNotebook();
  const [content, setContent] = useState<Passage>();
  const [selected, select] = useState(0);
  const [layer, setLayer] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const detailsBox = useRef<HTMLDivElement>(null);
  const activeWord = useRef<HTMLButtonElement>(null);
  function showWord(i: number) {
    setLayer((old) => (old === null ? null : 0));
    select(i);
    setOpen(true);
  }
  function closePanel() {
    setExpanded(false);
    setLayer(null);
    setOpen(false);
    activeWord.current?.focus({ preventScroll: true });
  }
  useEffect(() => {
    if (!content) return;
    const match = content.tokens.findIndex((t) => t.id === tokenId);
    const layerIndex =
      origin && tokenId
        ? groupsFor(content, tokenId).findIndex((g) => g.id === origin)
        : -1;
    setLayer(layerIndex < 0 ? null : layerIndex);
    select(match >= 0 ? match : 0);
    setOpen(match >= 0);
  }, [content, tokenId, origin]);
  useEffect(() => {
    if (detailsBox.current) detailsBox.current.scrollTop = 0;
  }, [selected]);
  useEffect(() => {
    if (!open) return;
    const active = activeWord.current;
    const analysisPanel = panel.current;
    if (!active || !analysisPanel) return;
    function revealWord() {
      if (!active?.isConnected || !analysisPanel) return;
      const word = active.getBoundingClientRect();
      const lowerEdge =
        getComputedStyle(analysisPanel).position === "fixed"
          ? analysisPanel.getBoundingClientRect().top
          : window.innerHeight;
      if (word.top < 10 || word.bottom > lowerEdge - 10) {
        window.scrollBy(
          0,
          word.top - Math.max(10, (lowerEdge - word.height) / 2),
        );
      }
    }
    if (expanded) return;
    revealWord();
    document.fonts.addEventListener("loadingdone", revealWord);
    return () => document.fonts.removeEventListener("loadingdone", revealWord);
  }, [open, selected, scale, vowels, gloss, expanded]);
  const [error, setError] = useState(false);
  const [retry, refresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/Emsile/passages/" + passages[index].file, {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw Error();
        return res.json();
      })
      .then((data) => {
        if (!data?.tokens?.length) throw Error();
        setContent(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [index, retry]);
  if (error)
    return (
      <button
        className="outline"
        onClick={() => {
          setError(false);
          refresh(retry + 1);
        }}
      >
        Pasaj yüklenemedi. Yeniden dene
      </button>
    );
  if (!content) return <p role="status">Pasaj yükleniyor…</p>;
  const token = content.tokens[selected];
  const drill =
    origin === "irab"
      ? "irab"
      : origin?.startsWith("p" + (index + 1) + "_g")
        ? "terkip"
        : undefined;
  const resumeText = drill
    ? "#ibare-pratik/" + drill + "/" + (index + 1)
    : textRoundHref();
  const analysis = token.analysis;
  const lab = analysis.fields?.conjugation
    ? labForWord(token.arabic)
    : undefined;
  const links = wordLinks(token);
  const groups = groupsFor(content, token.id);
  const phrase = layer === null ? undefined : groups[layer];
  const source = sourcePage(index + 1);
  function changeLayer(next: number | null) {
    setLayer(next);
    if (detailsBox.current) detailsBox.current.scrollTop = 0;
  }
  const details = (
    <>
      <div className={styles.word}>
        <div>
          <h3>
            <StudyText>{token.gloss}</StudyText>
          </h3>
          <p>
            <StudyText>{analysis.kind}</StudyText>
          </p>
        </div>
        <span lang="ar" dir="rtl">
          {studySpelling(token.arabic)}
        </span>
      </div>
      {!!token.parts?.length && (
        <Parts key={"parts-" + token.id} parts={token.parts} />
      )}
      <WordTools
        key={token.id}
        book={notebook}
        word={{
          passage: index + 1,
          id: token.id,
          arabic: token.arabic,
          gloss: token.gloss,
          root: analysis.fields?.root,
        }}
        inReader
      />
      <WordFields analysis={analysis} />
      {lab && (
        <a className="nextLink" href={"#sarf/" + lab}>
          Sarf Laboratuvarı <ArrowRight size={16} />
        </a>
      )}
      {links && (
        <div className="flex gap-3 flex-wrap items-center">
          {links.table && (
            <a className="outline" href={"#" + links.table}>
              Çekimleri gör
            </a>
          )}
          <a className="nextLink" href={"#" + links.bab}>
            {links.number}. babı incele
          </a>
        </div>
      )}
    </>
  );
  return (
    <>
      <div
        className={`reader ${styles.reader} ${open ? styles.open : ""}`}
        style={{ "--studyScale": scale } as CSSProperties}
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) closePanel();
        }}
      >
        <article className="card reading">
          {content.title && <h3>{content.title}</h3>}
          {content.subtitle && <p>{content.subtitle}</p>}
          <small aria-live="polite">
            {vowels ? "Öğretim okuması" : "Baskı yazımı"}
          </small>
          <ReadingControls
            index={index}
            text={content.tokens
              .map((t) => t.arabic + (t.punctuation ?? ""))
              .join(" ")}
          />
          <div
            className={`passage ${styles.passage}`}
            dir="rtl"
            style={{ "--scale": scale } as CSSProperties}
          >
            {content.tokens.map((t, i) => (
              <button
                key={t.id}
                className={
                  notebook.words.some(
                    (w) => w.passage === index + 1 && w.id === t.id,
                  )
                    ? notebookStyles.saved
                    : undefined
                }
                ref={i === selected ? activeWord : undefined}
                data-group={phrase?.tokenIds.includes(t.id) || undefined}
                aria-pressed={i === selected}
                aria-controls="word-analysis"
                onClick={() => showWord(i)}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight")
                    return;
                  event.preventDefault();
                  const target =
                    event.key === "ArrowLeft"
                      ? event.currentTarget.nextElementSibling
                      : event.currentTarget.previousElementSibling;
                  if (target instanceof HTMLButtonElement) {
                    target.focus({ preventScroll: true });
                    showWord(i + (event.key === "ArrowLeft" ? 1 : -1));
                  }
                }}
              >
                <span lang="ar" dir="rtl">
                  {vowels
                    ? studySpelling(t.arabic)
                    : (t.printedArabic ?? t.arabic)}
                  {t.punctuation}
                </span>
                {gloss && <small dir="ltr">{t.gloss}</small>}
              </button>
            ))}
          </div>
          {translation && (
            <p className="translation" dir="ltr">
              <StudyText>{content.translation}</StudyText>
            </p>
          )}
          {content.notes?.map((n) => (
            <p key={n.label}>
              <strong>
                <StudyText>{n.label}</StudyText>
              </strong>{" "}
              <StudyText>{n.text}</StudyText>
            </p>
          ))}
          {content.editorialCorrection && (
            <p className="coverageHint">
              <strong>Tashihli okuma</strong>{" "}
              <bdi lang="ar" dir="rtl">
                {content.editorialCorrection}
              </bdi>
            </p>
          )}
          <div className={styles.source}>
            Binâ · Basılı kaynak
            {[
              source,
              ...([7, 19, 26, 32, 40, 51, 54, 56, 59, 61].includes(index + 1)
                ? [source + 1]
                : []),
            ].map((number) => (
              <a
                key={number}
                href={"/Emsile/passages/bina.pdf#page=" + number}
                target="_blank"
                rel="noreferrer"
              >
                s. {number} ↗
              </a>
            ))}
          </div>
          <PassageNote number={index + 1} book={notebook} />
          {notebook.error && <p role="alert">{notebook.error}</p>}
        </article>
        <aside
          className={`card analysis ${styles.panel}`}
          id="word-analysis"
          ref={panel}
          data-expanded={expanded}
          aria-label="Kelime tahlili"
        >
          <div className={styles.toolbar}>
            <strong className="eyebrow">
              {phrase ? "Terkip tahlili" : "Kelime tahlili"}
            </strong>
            <div className={styles.nav} dir="rtl">
              <button
                aria-label="Önceki kelime"
                disabled={selected === 0}
                onClick={() => showWord(selected - 1)}
              >
                <ChevronRight size={20} />
              </button>
              <span dir="ltr">
                {selected + 1} / {content.tokens.length}
              </span>
              <button
                aria-label="Sonraki kelime"
                disabled={selected === content.tokens.length - 1}
                onClick={() => showWord(selected + 1)}
              >
                <ChevronLeft size={20} />
              </button>
            </div>
            <button
              className={styles.expand}
              aria-label={expanded ? "Paneli küçült" : "Paneli büyüt"}
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
            </button>
            <button
              className={styles.close}
              aria-label="Kapat"
              onClick={closePanel}
            >
              <X size={20} />
            </button>
          </div>
          {!!groups.length && (
            <div
              className={styles.mode}
              role="group"
              aria-label="Tahlil görünümü"
            >
              <button aria-pressed={!phrase} onClick={() => changeLayer(null)}>
                Kelime
              </button>
              <button aria-pressed={!!phrase} onClick={() => changeLayer(0)}>
                Terkip · {groups.length}
              </button>
            </div>
          )}
          <div ref={detailsBox} className={styles.details} aria-live="polite">
            {resumeText && (
              <a href={resumeText} className="nextLink">
                <ArrowLeft size={16} />
                {drill ? "Soruya dön" : "Tura dön"}
              </a>
            )}
            {phrase && layer !== null ? (
              <section className={styles.group} aria-label="Terkip tahlili">
                {groups.length > 1 && (
                  <div className={styles.layers}>
                    <button
                      disabled={layer === 0}
                      onClick={() => changeLayer(layer - 1)}
                    >
                      Daralt
                    </button>
                    <small>
                      {layer + 1} / {groups.length}
                    </small>
                    <button
                      disabled={layer === groups.length - 1}
                      onClick={() => changeLayer(layer + 1)}
                    >
                      Genişlet
                    </button>
                  </div>
                )}
                <h3>{phrase.type}</h3>
                <div dir="rtl" lang="ar">
                  {content.tokens
                    .filter((t) => phrase.tokenIds.includes(t.id))
                    .map((t) => (
                      <span key={t.id} data-current={token === t || undefined}>
                        {studySpelling(t.arabic)}{" "}
                      </span>
                    ))}
                </div>
                <strong>
                  <StudyText>{phrase.meaning}</StudyText>
                </strong>
                <p>
                  <StudyText>{phrase.explanation}</StudyText>
                </p>
              </section>
            ) : (
              details
            )}
            <Report
              key={phrase?.id ?? token.id}
              context={{
                passage: index + 1,
                id: token.id,
                arabic: token.arabic,
                phrase,
              }}
            />
          </div>
        </aside>
      </div>
      <div className="actions">
        <Complete passage={index + 1} />
        <a className="outline" href={"#ibare-pratik/sec/" + (index + 1)}>
          İ‘rab, terkip ve mahfuzat
        </a>
        <a className="outline" href={"#metin/" + (index + 1)}>
          Bu pasajı çalış <ArrowRight size={16} />
        </a>
      </div>
    </>
  );
}
