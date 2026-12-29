import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  Target,
  NotebookPen,
} from "lucide-react";
import { useStudy, type Progress } from "./progress";
import { demoIds, type Rule } from "./sarf-lab-data";
import {
  categories,
  labelVoice,
  lessonIds,
  locationTitle,
  passages,
  verbById,
} from "./data";
import {
  dayKey,
  emptyDay,
  emptyLearning,
  labels,
  learningUnavailable,
  loadLearning,
  saveLearning,
  tracks,
  type LearningData,
  type StudyDay,
  type Track,
} from "./learning";
import { dueIds } from "./schedule";
import { dueWordCount } from "./text-practice";
import { Heading } from "./ui";
import styles from "./plan.module.css";

function useLearning() {
  const [data, setData] = useState(emptyLearning);
  const [date, setDate] = useState<Date>();
  useEffect(() => {
    function refresh() {
      setDate(new Date());
      setData(loadLearning());
    }
    refresh();
    const timer = window.setInterval(refresh, 60000);
    window.addEventListener("focus", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  function choose(track: Track) {
    const next = { ...loadLearning(), track };
    saveLearning(next);
    setData(next);
  }
  const day = (date && data.days[dayKey(date)]) || emptyDay();
  return { data, date, day, choose };
}

function nextPassage(p: Progress) {
  const unread = passages.findIndex((_, i) => !p.read.includes(i + 1));
  return unread < 0 ? 1 : unread + 1;
}
function topicLink(key: string, n: number) {
  const [kind, item, voice, verb] = key.split(":");
  if (kind === "form") return "pratik/secim/" + item + "/" + voice + "/" + verb;
  if (kind === "grammar") return "ibare-pratik/" + item + "/" + n;
  if (kind === "word") return "metin/mod-" + item;
  if (kind === "lab") return "sarf/" + demoIds[item as Rule];
  return item === "starter" ? "dersler/baslangic" : "pratik/" + item;
}
function topicTitle(key: string) {
  const [, category, voice, verb] = key.split(":");
  if (!key.startsWith("form:")) return labels[key];
  const c = categories.find((c) => c.id === category)!;
  return (
    c.title +
    (c.noun ? "" : " · " + labelVoice(voice)) +
    " · " +
    verbById(verb).meaning
  );
}
function recommendations(p: Progress, day: StudyDay, track: Track) {
  const n = nextPassage(p);
  const ids =
    track === "Sarf"
      ? [...lessonIds.slice(2), ...lessonIds.slice(0, 2)]
      : lessonIds;
  const lesson = ids.find((id) => !p.lessons.includes(id));
  const source =
    lesson && (track !== "İbare" || p.read.length === passages.length)
      ? lesson.includes("/")
        ? lesson
        : "dersler/" + lesson
      : p.read.length < passages.length
        ? "ibare/" + n
        : "";
  const read = day.study || source;
  const practice =
    track === "Temel"
      ? "word:gloss"
      : track === "Sarf"
        ? "word:pattern"
        : "grammar:irab";
  const count = 5;
  const passage = read.startsWith("ibare/") ? Number(read.split("/")[1]) : n;
  return [
    {
      heading: read
        ? read.startsWith("ibare/")
          ? passage + ". pasajı oku"
          : locationTitle(read)
        : "Terkip tekrarı",
      desc: read ? "Bir ders veya pasaj tamamla." : "Bir kelime grubunu seç.",
      link: read || "ibare-pratik/terkip/" + n,
      done: !!day.study || (!read && day.topics.includes("grammar:terkip")),
    },
    {
      heading: labels[practice],
      desc:
        track === "İbare"
          ? passage + ". pasajda kelimenin görevini incele."
          : track === "Sarf"
            ? "Kök harflerini kalıpla eşleştir."
            : "Kelimenin cümledeki anlamını bul.",
      link: topicLink(practice, passage),
      done: day.topics.includes(practice),
    },
    {
      heading: "Beş soru çöz",
      desc:
        "Bugün " + day.total + " soru · İlk denemede " + day.correct + " doğru",
      link:
        track === "İbare"
          ? "metin/" + passage
          : track === "Sarf"
            ? "sarf/sina"
            : "pratik/secim/mazi/malum",
      done: day.total >= count,
    },
  ];
}
export function PlanLink() {
  const { progress } = useStudy();
  const { data, day } = useLearning();
  const done = recommendations(progress, day, data.track).filter(
    (t) => t.done,
  ).length;
  return (
    <a href="#plan" className={styles.shortcut}>
      <CalendarDays size={22} aria-hidden />
      <span>
        <strong>Günlük çalışma</strong>
        <small>
          {done === 3
            ? "Bugünkü hedefin tamamlandı"
            : data.track + " · Yaklaşık 10 dakika"}
        </small>
      </span>
      <b>{done} / 3</b>
      <ArrowRight size={18} aria-hidden />
    </a>
  );
}
function week(date: Date, data: LearningData) {
  return Array.from({ length: 7 }, (_, i) => {
    const current = new Date(date);
    current.setDate(current.getDate() + i - 6);
    return {
      name: current.toLocaleDateString("tr-TR", { weekday: "short" }),
      date: dayKey(current),
      ...(data.days[dayKey(current)] ?? emptyDay()),
    };
  });
}
function skills(data: LearningData) {
  return Object.entries(data.results)
    .map(([key, history]) => {
      const right = history.split("1").length - 1;
      const total = history.length;
      return { key, right, total, title: topicTitle(key), rate: right / total };
    })
    .sort((a, b) => a.rate - b.rate || b.total - a.total);
}

export function Plan() {
  const { progress } = useStudy();
  const { date, data, day, choose } = useLearning();
  const [filter, setFilter] = useState("");
  const tasks = recommendations(progress, day, data.track);
  const list = skills(data);
  const entries = list.filter((e) => e.key.startsWith(filter));
  const focus = list.find((s) => s.total > s.right);
  const due = dueIds(progress.schedule).length;
  const words = date ? dueWordCount() : 0;
  const n = nextPassage(progress);
  function reviewLink(key: string) {
    const mode = key.split(":")[1];
    const missed =
      key.startsWith("grammar:") &&
      passages.findIndex(
        (_, i) => data.drills?.[mode + "/" + (i + 1)] === false,
      );
    return (
      "#" +
      topicLink(key, typeof missed === "number" && missed >= 0 ? missed + 1 : n)
    );
  }
  const done = tasks.filter((t) => t.done).length;
  const days = date ? week(date, data) : [];
  const peak = Math.max(5, ...days.map((d) => d.total));
  return (
    <div className={styles.wrapper}>
      <Heading title="Günlük çalışma" />
      {date && learningUnavailable() && (
        <p role="alert">Gelişim kaydı yalnızca bu oturumda tutulabiliyor.</p>
      )}
      <div className={styles.layout}>
        <section className={"card " + styles.section}>
          <div className={styles.line}>
            <h2>Bugünün rotası</h2>
            <strong>{done} / 3</strong>
          </div>
          <p className={styles.sub}>
            {done === 3
              ? "Bugünkü hedefleri tamamladın."
              : "Yaklaşık 10 dakika · Kendine uygun yolu seç."}
          </p>
          <div className={styles.tabs} role="group" aria-label="Çalışma yolu">
            {tracks.map((track) => (
              <button
                key={track}
                aria-pressed={track === data.track}
                onClick={() => choose(track)}
              >
                {track}
              </button>
            ))}
          </div>
          {tasks.map((t, i) => (
            <a className={styles.row} key={i} href={"#" + t.link}>
              <b data-done={t.done}>
                {t.done ? <Check size={17} aria-label="Tamamlandı" /> : i + 1}
              </b>
              <div>
                <strong>{t.heading}</strong>
                <small>{t.desc}</small>
              </div>
              <ChevronRight size={17} aria-hidden />
            </a>
          ))}
          <p className={styles.caption}>
            İlk adım için dersi bitir ya da bir pasajı okuduğunu işaretle. Her
            alıştırmada bir soruya verdiğin ilk cevap günlük sayıya eklenir.
          </p>
        </section>
        <div className={styles.right}>
          <section className={"card " + styles.section}>
            <h2>Son 7 gün</h2>
            <p className={styles.sub}>Çözdüğün soru sayısı</p>
            <ul className={styles.week}>
              {days.map((d) => (
                <li
                  key={d.date}
                  aria-label={
                    d.date + " · " + d.total + " soru, " + d.correct + " doğru"
                  }
                >
                  <strong>{d.total}</strong>
                  <div>
                    <i style={{ height: (d.total / peak) * 100 + "%" }} />
                  </div>
                  {d.name}
                </li>
              ))}
            </ul>
          </section>
          <section className={"card " + styles.section}>
            <h2>
              <Target size={20} aria-hidden /> Tekrar önerisi
            </h2>
            {focus ? (
              <a className={styles.row} href={reviewLink(focus.key)}>
                <div>
                  <strong>{focus.title}</strong>
                  <small>
                    {focus.total} soruda {focus.total - focus.right} kez
                    zorlandın. Yeniden çalış.
                  </small>
                </div>
                <ArrowRight size={18} />
              </a>
            ) : (
              <p className={styles.sub}>
                Zorlandığın konuları burada tekrar çalışabilirsin.
              </p>
            )}
            {due > 0 && (
              <a className={styles.row} href="#pratik/aralikli">
                Bugünkü çekimler ({due}) <ChevronRight size={17} />
              </a>
            )}
            {words > 0 && (
              <a className={styles.row} href="#metin/tekrar">
                Bugünkü kelimeler ({words}) <ChevronRight size={17} />
              </a>
            )}
            {progress.review.length > 0 && (
              <a className={styles.row} href="#pratik/tekrar">
                Yanlışlarım ({progress.review.length}){" "}
                <ChevronRight size={17} />
              </a>
            )}
          </section>
        </div>
      </div>
      <section className={"card " + styles.section}>
        <h2>Gelişim haritası</h2>
        <p className={styles.sub}>
          Her konu için son 20 sorudaki ilk cevapların sayılır. En çok
          zorlandıkların üstte yer alır. Eski toplu puanlar bu hesaba katılmaz.
        </p>
        {list.length ? (
          <>
            <div role="group" aria-label="Konuları süz" className={styles.tabs}>
              {[
                ["", "Tümü"],
                ["form:", "Çekim"],
                ["word:", "Kelime"],
                ["grammar:", "İbare"],
                ["lab:", "Laboratuvar"],
                ["practice:", "Diğer"],
              ].map(([value, label]) => (
                <button
                  key={label}
                  onClick={() => setFilter(value)}
                  aria-pressed={value === filter}
                >
                  {label}
                </button>
              ))}
            </div>
            {!entries.length && (
              <p className={styles.sub}>Bu alanda henüz bir sonuç yok.</p>
            )}
            <div className={styles.skills}>
              {entries.map((s) => (
                <a
                  className={styles.skill}
                  key={s.key}
                  href={reviewLink(s.key)}
                >
                  <div className={styles.line}>
                    <strong>{s.title}</strong>
                    <span>
                      {s.right} / {s.total}
                    </span>
                  </div>
                  <progress
                    max={s.total}
                    value={s.right}
                    aria-label={s.title}
                  />
                  <div className={styles.line}>
                    <small>
                      {s.total < 5
                        ? "İlk sonuçlar"
                        : s.rate < 0.6
                          ? "Tekrar önerilir"
                          : s.rate < 0.85
                            ? "Gelişiyor"
                            : "Güçlü"}
                    </small>
                    <span>Çalış →</span>
                  </div>
                </a>
              ))}
            </div>
          </>
        ) : (
          <p>
            İlk sorunu yanıtladığında burada konuya göre sonuçlarını göreceksin.
          </p>
        )}
      </section>
      <div className="actions">
        <a className="outline" href="#ibare-pratik">
          <NotebookPen size={16} />
          İbare alıştırmaları
        </a>
        <a className="nextLink" href="#yedek">
          Yedekleme <ArrowRight size={16} />
        </a>
      </div>
    </div>
  );
}
