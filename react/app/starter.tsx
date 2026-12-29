import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { group } from "./data";
import { useStudy } from "./progress";
import { recordAnswer } from "./schedule";
import { Heading, BookmarkButton } from "./ui";
import styles from "./starter.module.css";
import { recordStudy, recordAttempt } from "./learning";

const past = group("mazi").items[0];
const present = group("muzari").items[0];
const writes = group("muzari", "malum", "kataba").items[0];
const steps = [
  {
    title: "Geçmişi tanı",
    intro:
      "Mâzi, geçmişte olan bir işi anlatır. Muzâri, şimdi veya genel olarak yapılan bir işi anlatabilir.",
    question: "Hangisi “yardım etti” demek?",
    options: [past.arabic, present.arabic],
    correct: past.arabic,
    hint: "“Yardım ediyor” devam eden bir işi anlatır. Bitmiş olanı seç.",
    feedback: "Mâziyi buldun. نَصَرَ geçmişte yapılan yardımı anlatıyor.",
    card: past,
  },
  {
    title: "Ortak kökü bul",
    intro:
      "İki fiilin de yardım anlamı taşıması tesadüf değil. İkisinde de aynı üç kök harfi, aynı sırada bulunur.",
    question: "Hangi üç harf iki fiilde de var?",
    options: ["ي ن ص", "ن ص ر", "ن ض ر"],
    correct: "ن ص ر",
    hint: "Muzârinin başındaki ي harfini çıkar. Ortadaki ص harfinin üstünde nokta yok.",
    feedback:
      "Kök ن ص ر. Kök harflerinin bir kalıba yerleşmesiyle kelime oluşur. Bu kalıbın adına vezin denir.",
  },
  {
    title: "Yeni bir fiilde dene",
    intro:
      "كَتَبَ “yazdı” demektir. Bu örnekte de kök harfleri korunur. Muzâride başa ي gelir, harekeler değişir.",
    question: "Hangisi “o yazıyor” demek?",
    options: ["كَتَبَ", writes.arabic, present.arabic],
    correct: writes.arabic,
    hint: "Başında ي olan ve ك ت ب harflerini taşıyan kelimeyi bul.",
    feedback:
      "يَكْتُبُ muzâridir. نَصَرَ ve كَتَبَ aynı mâzi veznine uyar. İkisinin kalıbı da فَعَلَ.",
    card: writes,
  },
];

export function Starter() {
  const { progress, update } = useStudy();
  const index = progress.starterStep;
  const step = steps[index];
  const [pick, select] = useState("");
  const correct = step && step.correct === pick;
  const exercise = useRef<HTMLElement>(null);
  useEffect(() => {
    if (pick) exercise.current?.scrollIntoView({ block: "nearest" });
    else window.scrollTo(0, 0);
  }, [pick, index]);
  function answer(value: string) {
    if (correct) return;
    select(value);
    const ok = step.correct === value;
    if (!pick) recordAttempt("practice:starter", ok);
    update({
      attempts: progress.attempts + 1,
      correct: progress.correct + Number(ok),
      ...(step.card && {
        schedule: recordAnswer(progress.schedule, step.card.id, ok),
      }),
    });
  }
  function proceed() {
    select("");
    const done = index + 1 === steps.length;
    const lessons =
      done && !progress.lessons.includes("baslangic")
        ? [...progress.lessons, "baslangic"]
        : progress.lessons;
    if (done) recordStudy("dersler/baslangic");
    update({ starterStep: index + 1, lessons });
  }
  return (
    <>
      <Heading title="İki fiille başla" back="dersler" label="Dersler">
        <BookmarkButton place="dersler/baslangic" />
      </Heading>
      {step ? (
        <div className={styles.lesson}>
          <section className={"card " + styles.read}>
            <div className="eyebrow">
              Adım {index + 1} / {steps.length}
            </div>
            <h2>{step.title}</h2>
            <p>{step.intro}</p>
            <div className={styles.pair}>
              <div>
                Mâzi
                <bdi lang="ar" dir="rtl">
                  {past.arabic}
                </bdi>
                Yardım etti
              </div>
              <div>
                Muzâri
                <bdi lang="ar" dir="rtl">
                  {present.arabic}
                </bdi>
                Yardım ediyor
              </div>
            </div>
          </section>
          <section ref={exercise} className={"card " + styles.exercise}>
            <h3>{step.question}</h3>
            <div className={styles.choices}>
              {step.options.map((value) => (
                <button
                  key={value}
                  className="outline"
                  disabled={correct}
                  aria-pressed={pick === value}
                  data-wrong={pick === value && !correct}
                  onClick={() => answer(value)}
                >
                  <bdi lang="ar" dir="rtl">
                    {value}
                  </bdi>
                </button>
              ))}
            </div>
            <p role="status">{pick && (correct ? step.feedback : step.hint)}</p>
            {correct && (
              <button className="primary" onClick={proceed}>
                {index === steps.length - 1 ? "Dersi bitir" : "Devam et"}
                <ArrowRight size={17} />
              </button>
            )}
          </section>
        </div>
      ) : (
        <div className={"card " + styles.done}>
          <Check size={30} />
          <h2>İlk dersin tamamlandı</h2>
          <p>
            İki zamanı ayırdın ve kökü buldun. Sırada aynı kökten türeyen 24
            biçim var. Her birine sîga denir.
          </p>
          <div className="actions">
            <a className="primary" href="#dersler/muhtelife">
              24 sîgayı incele <ArrowRight size={16} />
            </a>
            <button
              className="nextLink"
              onClick={() => update({ starterStep: 0 })}
            >
              <RotateCcw size={16} />
              Yeniden çalış
            </button>
          </div>
          <a href="#pratik/aralikli" className="nextLink">
            Tekrar takvimine bak <ArrowRight size={15} />
          </a>
        </div>
      )}
    </>
  );
}
