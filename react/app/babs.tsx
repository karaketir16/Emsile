import { useState } from "react";
import { ArrowRight, CheckCircle2, ChevronRight, Shuffle } from "lucide-react";
import { tableRoute, verbs } from "./data";
import { useStudy } from "./progress";
import { BookmarkButton, Complete, Heading, Segments } from "./ui";
import styles from "./babs.module.css";

type Verb = (typeof verbs)[number];

// Örnek cümleler Binâ'nın 4, 6, 8, 10, 12 ve 14. pasajlarındaki sırayı izler.
const examples = [
  { text: "نَصَرَ زَيْدٌ عَمْرًا", translation: "Zeyd Amr’a yardım etti." },
  { text: "ضَرَبَ زَيْدٌ عَمْرًا", translation: "Zeyd Amr’a vurdu." },
  { text: "فَتَحَ زَيْدٌ الْبَابَ", translation: "Zeyd kapıyı açtı." },
  { text: "عَلِمَ زَيْدٌ الْمَسْأَلَةَ", translation: "Zeyd meseleyi bildi." },
  { text: "حَسُنَ زَيْدٌ", translation: "Zeyd güzel oldu." },
  { text: "حَسِبَ زَيْدٌ عَمْرًا فَاضِلًا", translation: "Zeyd Amr’ı faziletli zannetti." },
];

function vowel(pattern: string) {
  if (pattern.includes("عِ")) return "Kesre";
  if (pattern.includes("عُ")) return "Damme";
  return "Fetha";
}

function BabQuiz({ exit }: { exit: () => void }) {
  const [order] = useState(() => {
    const list = [...verbs];
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  });
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<number>();
  const [score, setScore] = useState(0);
  const current = order[index];
  if (!current)
    return (
      <div className={`card ${styles.quiz}`}>
        <h2>
          İlk denemede {score} / {order.length} doğru
        </h2>
        <button className="primary" onClick={exit}>
          Bablara dön
        </button>
      </div>
    );
  const correct = answer === current.bab;
  const past = vowel(current.patternPast);
  const present = vowel(current.patternPresent);
  return (
    <section className={`card ${styles.quiz}`} aria-label="Babı bul">
      <div className="eyebrow">
        Soru {index + 1} / {order.length}
      </div>
      <h2>Bu fiil hangi babdan?</h2>
      <div className={styles.pair}>
        <div>
          Mâzi
          <span lang="ar" dir="rtl">
            {current.past}
          </span>
        </div>
        <div>
          Muzâri
          <span lang="ar" dir="rtl">
            {current.present}
          </span>
        </div>
      </div>
      <div className={styles.options}>
        {verbs.map(({ bab }) => (
          <button
            key={bab}
            className="outline"
            aria-pressed={answer === bab}
            disabled={correct}
            onClick={() => {
              if (answer === undefined && current.bab === bab)
                setScore(score + 1);
              setAnswer(bab);
            }}
          >
            {bab}. bab
          </button>
        ))}
      </div>
      <p role="status">
        {correct
          ? "Doğru!"
          : answer
            ? "Tekrar dene."
            : "Kökün ikinci harfine dikkat et."}
        {answer &&
          ` Mâzide ${past.toLocaleLowerCase("tr")}, muzâride ${present.toLocaleLowerCase("tr")} var.`}
      </p>
      <div className={styles.links}>
        <button className="nextLink" onClick={exit}>
          Bablara dön
        </button>
        {correct && (
          <button
            className="primary"
            onClick={() => {
              setAnswer(undefined);
              setIndex(index + 1);
            }}
          >
            {index + 1 === order.length ? "Sonucu gör" : "Sonraki soru"}
            <ArrowRight size={16} />
          </button>
        )}
      </div>
    </section>
  );
}

function Comparison() {
  const {
    progress: { lessons },
  } = useStudy();
  const [view, setView] = useState("verbs");
  const [quiz, setQuiz] = useState(false);
  return (
    <>
      <Heading title="Sülâsî mücerred" back="dersler" label="Dersler" />
      {quiz ? (
        <BabQuiz exit={() => setQuiz(false)} />
      ) : (
        <>
          <p>
            Altı babı ayırt etmek için kökün ikinci harfinin (aynü’l-fiil) mâzi
            ve muzâride aldığı harekelere bak.
          </p>
          <div className={styles.controls}>
            <Segments
              options={[
                ["verbs", "Örnek fiil"],
                ["patterns", "Vezin"],
              ]}
              value={view}
              onChange={setView}
            />
            <button className="primary" onClick={() => setQuiz(true)}>
              <Shuffle size={16} />
              Babı bul
            </button>
          </div>
          <div className={`card ${styles.list}`}>
            <div className={styles.row}>
              <span>Bab</span>
              <span>Mâzi</span>
              <span>Muzâri</span>
            </div>
            {verbs.map((v) => (
              <a key={v.id} className={styles.row} href={"#bablar/" + v.id}>
                <div>
                  <strong>{v.bab}. bab</strong>
                  {view === "verbs" && <small>{v.meaning}</small>}
                </div>
                <div>
                  <span lang="ar" dir="rtl">
                    {view === "verbs" ? v.past : v.patternPast}
                  </span>
                  <small>{vowel(v.patternPast)}</small>
                </div>
                <div>
                  <span lang="ar" dir="rtl">
                    {view === "verbs" ? v.present : v.patternPresent}
                  </span>
                  <small>{vowel(v.patternPresent)}</small>
                </div>
                {lessons.includes("bablar/" + v.id) ? (
                  <CheckCircle2 size={18} aria-label="Tamamlandı" />
                ) : (
                  <ChevronRight size={18} />
                )}
              </a>
            ))}
          </div>
        </>
      )}
    </>
  );
}

function BabLesson({ verb }: { verb: Verb }) {
  const example = examples[verb.bab - 1];
  const next = verbs.find((v) => v.bab === verb.bab + 1);
  const lesson = "bablar/" + verb.id;
  const intransitive = verb.bab === 5;
  return (
    <>
      <Heading title={verb.bab + ". bab"} back="bablar" label="Sülâsî mücerred">
        <BookmarkButton place={lesson} />
      </Heading>
      <div className={styles.lesson}>
        <section className={`card ${styles.contrast}`}>
          <div className={styles.root}>
            <h2>{verb.meaning}</h2>
            <span lang="ar" dir="rtl">
              {verb.root}
            </span>
          </div>
          <div className={styles.pair}>
            <div>
              Mâzi
              <span lang="ar" dir="rtl">
                {verb.past}
              </span>
              <span lang="ar" dir="rtl">
                {verb.patternPast}
              </span>
              <strong>{vowel(verb.patternPast)}</strong>
            </div>
            <div>
              Muzâri
              <span lang="ar" dir="rtl">
                {verb.present}
              </span>
              <span lang="ar" dir="rtl">
                {verb.patternPresent}
              </span>
              <strong>{vowel(verb.patternPresent)}</strong>
            </div>
          </div>
          <p>Harekeler kökün ikinci harfine aittir.</p>
          <a className="nextLink" href={"#ibare/" + verb.passage}>
            Binâ’da kuralı oku <ArrowRight size={16} />
          </a>
        </section>
        <section className={`card ${styles.example}`}>
          <h3>{intransitive ? "Lâzım" : "Müteaddi"} fiil örneği</h3>
          <span lang="ar" dir="rtl">
            {example.text}
          </span>
          <p>{example.translation}</p>
          <p>
            {intransitive
              ? "Beşinci babdaki fiiller lâzımdır. Bu cümlede fiil, nesne almadan Zeyd’in durumunu anlatır."
              : "Bu babdaki fiiller çoğunlukla müteaddidir (geçişli). Lâzım (geçişsiz) fiiller de bulunur."}
          </p>
          {verb.bab === 3 && (
            <p>
              Üçüncü babda kökün ikinci veya üçüncü harfi bir boğaz harfidir.
              Burada üçüncü harf <bdi lang="ar">ح</bdi> olur.
            </p>
          )}
          <a className="nextLink" href={"#ibare/" + (verb.passage + 1)}>
            Cümleyi tahlil et <ArrowRight size={16} />
          </a>
        </section>
      </div>
      <div className={styles.controls}>
        <a
          className="outline"
          href={"#" + tableRoute("mazi", "malum", 0, verb.id)}
        >
          Çekimleri gör
        </a>
        <a className="outline" href={"#pratik/secim/mazi/malum/" + verb.id}>
          Pratik yap
        </a>
      </div>
      <div className="actions">
        <Complete lesson={lesson} />
        <a className="nextLink" href={next ? "#bablar/" + next.id : "#bablar"}>
          {next ? next.bab + ". baba geç" : "Bablara dön"}
          <ArrowRight size={16} />
        </a>
      </div>
    </>
  );
}

export function Babs({ id }: { id?: string }) {
  const verb = verbs.find((v) => v.id === id);
  return verb ? <BabLesson verb={verb} /> : <Comparison />;
}
