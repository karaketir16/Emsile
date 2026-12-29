import { useState, useRef } from "react";
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  RotateCcw,
  Search,
  X,
  BookOpen,
  FlaskConical,
} from "lucide-react";
import { Heading } from "./ui";
import { StudyText } from "./study-text";
import { clean } from "./library";
import {
  cases,
  caseById,
  demoIds,
  ruleNames,
  variants,
  type LabCase,
  type Rule,
} from "./sarf-lab-data";
import { LabQuiz, readLabRound } from "./sarf-lab-quiz";
import styles from "./sarf-lab.module.css";

const keys = Object.keys(ruleNames) as Rule[];
const byVerb = cases
  .filter((c) => c.variant === "mazi")
  .map(({ verb }) => {
    const forms = cases.filter((c) => c.verb === verb);
    return {
      verb,
      forms,
      search: clean(
        [
          verb.id,
          verb.meaning,
          verb.root.replaceAll(" ", ""),
          verb.kind,
          ...forms.map((c) => c.final),
        ].join(" "),
      ),
    };
  });
const link = (item: LabCase) => "#sarf/" + item.id;

function Picker({ item }: { item: LabCase }) {
  const modal = useRef<HTMLDialogElement>(null);
  const [query, change] = useState("");
  const [rule, filter] = useState("");
  const q = clean(query).replace(
    /(?<=\p{Script=Arabic})\s+(?=\p{Script=Arabic})/gu,
    "",
  );
  const matches = byVerb.flatMap(({ verb, search, forms }) => {
    if (!search.includes(q)) return [];
    const choices = rule ? forms.filter((c) => c.rule === rule) : forms;
    const selected =
      choices.find((c) => clean(c.final) === q) ??
      choices.find((c) => c.variant === item.variant) ??
      choices[0];
    return selected ? [{ verb, selected }] : [];
  });
  const all = byVerb.find((row) => row.verb === item.verb)!.forms;
  return (
    <>
      <div className={styles.pick}>
        <button
          className={styles.select}
          aria-label={"Fiil seç · " + item.verb.meaning}
          onClick={() => {
            change("");
            filter("");
            modal.current?.showModal();
          }}
        >
          <Search size={18} />
          <bdi lang="ar">{item.verb.past}</bdi>
          <strong>{item.verb.meaning}</strong>
          <ChevronDown size={17} />
        </button>
        <div className={styles.variants}>
          {all.map((c) => (
            <a
              key={c.id}
              href={link(c)}
              aria-current={c === item ? "page" : undefined}
            >
              {variants[c.variant]}
            </a>
          ))}
        </div>
      </div>
      <dialog ref={modal} aria-label="Fiil seçimi" className={styles.dialog}>
        <div className={styles.line}>
          <h2>Fiil seç</h2>
          <button
            className="iconBtn"
            aria-label="Kapat"
            onClick={() => modal.current?.close()}
          >
            <X size={19} />
          </button>
        </div>
        <input
          type="search"
          dir="auto"
          placeholder="Fiil, kök veya Türkçe anlam"
          aria-label="Fiil ara"
          value={query}
          onChange={(e) => change(e.target.value)}
        />
        <select
          aria-label="Kurala göre süz"
          value={rule}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">Tüm kurallar</option>
          {keys.map((k) => (
            <option key={k} value={k}>
              {ruleNames[k]}
            </option>
          ))}
        </select>
        <p role="status">{matches.length} fiil</p>
        <div className={styles.results} key={q + ":" + rule}>
          {matches.map(({ verb, selected }) => (
            <a
              key={verb.id}
              href={link(selected)}
              onClick={() => modal.current?.close()}
            >
              <div>
                <strong>{verb.meaning}</strong>
                <small>
                  {verb.kind} · {variants[selected.variant]}
                </small>
              </div>
              <bdi lang="ar">{selected.final}</bdi>
              <ChevronRight size={16} />
            </a>
          ))}
          {!matches.length && (
            <p>Başka bir kök dene veya kural süzgecini kaldır.</p>
          )}
        </div>
      </dialog>
    </>
  );
}

function Arabic({ word, mark = [] }: { word: string; mark?: number[] }) {
  const letters = word.normalize().match(/\P{M}\p{M}*/gu) ?? [];
  return (
    <bdi dir="rtl" lang="ar">
      {letters.map((c, i) => (mark.includes(i) ? <mark key={i}>{c}</mark> : c))}
    </bdi>
  );
}
function Mapping({
  item,
  radical,
  set,
  index,
}: {
  item: LabCase;
  radical: number;
  set: (n: number) => void;
  index: number;
}) {
  const root = item.verb.root.split(" ");
  const positions = ["İlk", "İkinci", "Üçüncü"];
  return (
    <div className={styles.mapping}>
      <div className={styles.pair}>
        <div>
          <small>Kök</small>
          <div
            className={styles.radicals}
            dir="rtl"
            role="group"
            aria-label="Kök harfleri"
          >
            {root.map((letter, i) => (
              <button
                key={i}
                aria-label={positions[i] + " kök harfi " + letter}
                aria-pressed={radical === i}
                onClick={() => set(i)}
              >
                <bdi lang="ar">{letter}</bdi>
              </button>
            ))}
          </div>
        </div>
        <span aria-hidden>+</span>
        <div>
          <small>{item.rule === "hazif" ? "Başlangıç kalıbı" : "Vezin"}</small>
          <Arabic word={item.pattern} mark={[index]} />
        </div>
      </div>
      <p aria-live="polite">
        <StudyText>
          {positions[radical] +
            " kök harfi " +
            root[radical] +
            ", vezindeki " +
            "فعل"[radical] +
            " harfinin yerini alır."}
        </StudyText>
      </p>
    </div>
  );
}

function Walkthrough({ item, resume }: { item: LabCase; resume: boolean }) {
  const [step, advance] = useState(0);
  const [radical, set] = useState(1);
  const index = item.pattern
    .match(/\P{M}\p{M}*/gu)!
    .findIndex((c) => c[0] === "فعل"[radical]);
  const changes = item.changes;
  const current = changes[step - 1];
  const before = changes[step - 2]?.result ?? item.base;
  const final = step === changes.length;
  const explanation =
    current?.why ??
    (changes.length
      ? "Kök harflerini vezne yerleştirdik. Bu takdirî biçim kuralı açıklamak içindir. Kullanılan biçime geçmek için sonraki adımı aç."
      : "Kök harfleri vezindeki harekeleri alır. Bu çekimde başka bir harf değişikliği gerekmez.");
  return (
    <section className={"card " + styles.work} aria-label="Kelimenin oluşumu">
      <div className={styles.line}>
        <div className="eyebrow">
          {item.variant === "iftial"
            ? "İftiâl · 11. bab"
            : item.verb.kind + " · " + item.verb.bab + ". bab"}
        </div>
        <small>
          Adım {step + 1} / {changes.length + 1}
        </small>
      </div>
      <Mapping item={item} radical={radical} set={set} index={index} />
      <div className={styles.change} aria-live="polite" key={step}>
        <div className={styles.line}>
          <h2>
            {current
              ? ruleNames[current.rule] + " · " + current.name
              : "Kalıba yerleştirme"}
          </h2>
        </div>
        <div className={styles.forms}>
          {current && (
            <>
              <div>
                <small>{step === 1 ? "Takdirî biçim" : "Ara biçim"}</small>
                <Arabic word={before} mark={current.from} />
              </div>
              <ArrowRight size={22} aria-hidden />
            </>
          )}
          <div>
            <small>
              {final
                ? "Kullanılan biçim"
                : step === 0
                  ? "Takdirî biçim"
                  : "Ara biçim"}
            </small>
            <Arabic
              word={current?.result ?? item.base}
              mark={current?.to ?? [index]}
            />
          </div>
        </div>
        {final && <strong className={styles.meaning}>{item.meaning}</strong>}
        <p>
          <StudyText>{explanation}</StudyText>
        </p>
      </div>
      <div className={styles.actions}>
        {step > 0 && (
          <button className="outline" onClick={() => advance(step - 1)}>
            Geri
          </button>
        )}
        {final ? (
          <a
            className="primary"
            href={resume ? "#sarf/sina" : "#sarf/sina/" + item.id}
          >
            {resume ? "Tura dön" : "Kendini sına"} <ArrowRight size={16} />
          </a>
        ) : (
          <button className="primary" onClick={() => advance(step + 1)}>
            {step ? "Son biçimi gör" : "Değişimi gör"} <ArrowRight size={16} />
          </button>
        )}
        {final && changes.length > 0 && (
          <button className="nextLink" onClick={() => advance(0)}>
            <RotateCcw size={15} />
            Baştan
          </button>
        )}
      </div>
    </section>
  );
}
const notes: Record<Rule, string> = {
  ilal: "İllet harfi veya harekesi değişir.",
  idgam: "İki harf birleşip şeddeli okunur.",
  ibdal: "Bir harf başka bir harfin yerini alır.",
  hazif: "Bir harf düşer. Bu örneklerde hazif, i‘lâlin bir türüdür.",
  kalip: "Kök harfleri vezne yerleşir.",
};

function Examples({ item }: { item: LabCase }) {
  const options = cases.filter((c) => c.rule === item.rule && c !== item);
  return (
    <aside className={"card " + styles.aside}>
      <h2>Kuralları keşfet</h2>
      {keys.map((key) => {
        const current = key === item.rule;
        const value = current ? item : caseById.get(demoIds[key])!;
        return (
          <a
            className={styles.example}
            href={link(value)}
            key={key}
            aria-current={current ? "true" : undefined}
          >
            <div>
              <strong>{ruleNames[key]}</strong>
              <small>{notes[key]}</small>
            </div>
            <bdi lang="ar">{value.final}</bdi>
          </a>
        );
      })}
      {!!options.length && (
        <div className={styles.related}>
          <strong>Aynı konudan örnekler</strong>
          <div>
            {options.slice(0, 6).map((c) => (
              <a key={c.id} href={link(c)}>
                <bdi lang="ar">{c.final}</bdi>
              </a>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}

export function SarfLab({ route }: { route: string }) {
  const [, id, variant, extra] = route.split("/");
  const resume = readLabRound();
  const item =
    caseById.get(id + "/" + (variant || "mazi")) ?? caseById.get(demoIds.ilal)!;
  if (id === "sina")
    return <LabQuiz start={caseById.get(variant + "/" + extra)} />;
  return (
    <div className={styles.wrapper}>
      <Heading title="Sarf Laboratuvarı" />
      <p className={styles.intro}>
        Kökten kelimeye giden adımları incele. Harfin kalıptaki yerini görmek
        için kökteki harflere dokun.
      </p>
      <Picker item={item} />
      <div className={styles.columns}>
        <div>
          <Walkthrough key={item.id} item={item} resume={!!resume} />
          <div className={styles.links}>
            {item.table ? (
              <a className="nextLink" href={"#" + item.table}>
                Çekim tablosu <ChevronRight size={16} />
              </a>
            ) : (
              <a className="nextLink" href="#ibare/24">
                İftiâl pasajı <ChevronRight size={16} />
              </a>
            )}
            <a
              className="nextLink"
              href={resume ? "#sarf/sina" : "#sarf/sina/" + item.id}
            >
              <FlaskConical size={17} />
              {resume
                ? "Soru " +
                  (resume.step + 1) +
                  " / " +
                  resume.ids.length +
                  " · Devam et"
                : "5 soruluk tur"}
            </a>
          </div>
        </div>
        <Examples item={item} />
      </div>
      <details className={styles.notes}>
        <summary>
          <BookOpen size={17} /> Okuma notları ve kaynaklar{" "}
          <ChevronDown size={16} />
        </summary>
        <p>
          Mâzi ve muzâri örnekleri 100 fiilin malûm, üçüncü şahıs müzekker tekil
          çekimleridir. “Ben” örneği birinci tekildir. İftiâl örnekleri aynı
          kökten türetilen ayrı fiillerdir.
        </p>
        <p>
          Vezin, değişikliklerden önce köke uygulanan kalıptır. Haziften sonraki
          biçim tartılırken düşen harfin karşılığı da vezinden çıkar. Örneğin{" "}
          <bdi lang="ar">يَعِدُ</bdi> için başlangıç kalıbı{" "}
          <bdi lang="ar">يَفْعِلُ</bdi>, hazif sonrası vezin{" "}
          <bdi lang="ar">يَعِلُ</bdi> olur.
        </p>
        <ul>
          <li>
            <a href="#ibare/57">Binâ · İlletli fiiller ve muzâaf</a>
          </li>
          <li>
            <a
              href="https://philadelphia.edu.jo/centers/LanguageCenter/pdf/morphology.pdf#page=34"
              target="_blank"
              rel="noreferrer"
            >
              Philadelphia Üniversitesi · İ‘lâl (PDF)
            </a>
          </li>
          <li>
            <a
              href="https://thenahwi.com/ar/study/maqsud/28/"
              target="_blank"
              rel="noreferrer"
            >
              Maksûd · Muzâaf ve idğam
            </a>
          </li>
          <li>
            <a
              href="https://uomustansiriyah.edu.iq/media/lectures/9/9_2021_03_28%2110_53_35_PM.pdf#page=1"
              target="_blank"
              rel="noreferrer"
            >
              Müstansıriyye Üniversitesi · İbdâl (PDF)
            </a>
          </li>
        </ul>
      </details>
    </div>
  );
}
