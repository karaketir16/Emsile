import { useState, useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, ChevronRight, Check, X } from "lucide-react";
import { book, fields, passages } from "./data";
import { BookmarkButton, Complete, Heading } from "./ui";
import { useStudy } from "./progress";

type Passage = {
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
    analysis: {
      kind: string;
      fields?: Record<string, string>;
      details?: { label: string; value: string }[];
    };
  }[];
};

export function Reader({ index }: { index: number }) {
  const {
    progress: { read },
  } = useStudy();
  const [vowels, setVowels] = useState(true);
  const [gloss, setGloss] = useState(false);
  const [translation, setTranslation] = useState(false);
  if (!passages[index])
    return (
      <>
        <Heading title="İbare" />
        <h2>{book.title}</h2>
        <p className="mb-6 mt-2">
          Metin ve tahliller yapay zekâ ile hazırlanmıştır, yanlışlar olabilir.
        </p>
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
        <BookmarkButton place={"ibare/" + number} />
      </Heading>
      <div className="actions">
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
        <div className="flex gap-2 flex-wrap">
          <button
            className="outline"
            aria-pressed={vowels}
            onClick={() => setVowels(!vowels)}
          >
            Harekeler
          </button>
          <button
            className="outline"
            aria-pressed={gloss}
            onClick={() => setGloss(!gloss)}
          >
            Kırık mana
          </button>
          <button
            className="outline"
            aria-pressed={translation}
            onClick={() => setTranslation(!translation)}
          >
            Tercüme
          </button>
        </div>
      </div>
      <Text
        key={index}
        index={index}
        vowels={vowels}
        gloss={gloss}
        translation={translation}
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
function Text({
  index,
  vowels,
  gloss,
  translation,
}: {
  index: number;
  vowels: boolean;
  gloss: boolean;
  translation: boolean;
}) {
  const [content, setContent] = useState<Passage>();
  const [selected, select] = useState(0);
  const sheet = useRef<HTMLDialogElement>(null);
  function showWord(i: number) {
    select(i);
    if (window.matchMedia("(max-width:820px)").matches)
      sheet.current?.showModal();
  }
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
  const analysis = token.analysis;
  const details = (
    <>
      <div className="eyebrow">Kelime tahlili</div>
      <span lang="ar" dir="rtl">
        {token.arabic}
      </span>
      <h3>{token.gloss}</h3>
      <p>{analysis.kind}</p>
      <dl>
        {Object.entries(analysis.fields ?? {}).map(([key, value]) => (
          <div key={key}>
            <dt>{fields[key as keyof typeof fields] ?? key}</dt>
            <dd dir="auto">{value}</dd>
          </div>
        ))}
        {analysis.details?.map((d, i) => (
          <div key={i}>
            <dt>{d.label}</dt>
            <dd dir="auto">{d.value}</dd>
          </div>
        ))}
      </dl>
      {analysis.fields?.root === "ن ص ر" && (
        <a
          className="outline"
          href={
            token.arabic.includes("يَنْصُر")
              ? "#cekimler/muzari"
              : "#cekimler/mazi"
          }
        >
          Çekimleri gör
        </a>
      )}
    </>
  );
  return (
    <>
      <div className="reader">
        <article className="card reading">
          {content.title && <h3>{content.title}</h3>}
          {content.subtitle && <p>{content.subtitle}</p>}
          <div className="passage" dir="rtl">
            {content.tokens.map((t, i) => (
              <button
                key={t.id}
                aria-pressed={i === selected}
                onClick={() => showWord(i)}
              >
                <span lang="ar">
                  {vowels ? t.arabic : (t.printedArabic ?? t.arabic)}
                  {t.punctuation}
                </span>
                {gloss && <small dir="ltr">{t.gloss}</small>}
              </button>
            ))}
          </div>
          {translation && <p className="translation">{content.translation}</p>}
          {content.notes?.map((n) => (
            <p key={n.label}>
              <strong>{n.label}</strong> {n.text}
            </p>
          ))}
          {content.editorialCorrection && <p>{content.editorialCorrection}</p>}
        </article>
        <aside className="card analysis" aria-live="polite">
          {details}
        </aside>
        <dialog
          className="card analysis"
          ref={sheet}
          aria-label="Kelime tahlili"
          onClick={(e) => {
            if (e.target === e.currentTarget) sheet.current?.close();
          }}
        >
          <button
            className="iconBtn absolute right-3 top-3"
            aria-label="Kapat"
            onClick={() => sheet.current?.close()}
          >
            <X size={20} />
          </button>
          {details}
        </dialog>
      </div>
      <div className="mt-5">
        <Complete passage={index + 1} />
      </div>
    </>
  );
}
