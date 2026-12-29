"use client";
import { useState, useEffect } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BookOpenText,
  Bookmark,
  Feather,
  Grid2X2,
  House,
  Search,
  ListRestart,
  CalendarCheck,
  Layers,
  LibraryBig,
  NotebookPen,
  ChartNoAxesColumn,
  ScrollText,
  FlaskConical,
} from "lucide-react";
import {
  categories,
  entries,
  locationTitle,
  passages,
  rules,
  group,
  categoryById,
  lessonIds,
  verbById,
  babLessons,
} from "./data";
import { Babs } from "./babs";
import { VerbList } from "./verb-list";
import { dueIds, nextReviewDate, formatReviewDate } from "./schedule";
import { Study, useStudy, useSession } from "./progress";
import { Library } from "./library";
import { Lessons, Tables } from "./sarf";
import { Reader } from "./reader";
import { Practice, finished, refreshQuestions } from "./practice";
import { ContentStatus } from "./content-status";
import { About } from "./about";
import { Backup } from "./backup";
import { Plan, PlanLink } from "./plan";
import { PassagePractice } from "./passage-practice";
import { textRoundHref } from "./text-round";
import { SarfLab } from "./sarf-lab";
import { readLabRound } from "./sarf-lab-quiz";
import { Preferences } from "./preferences";
import { Notebook } from "./notebook";
import { TextPractice, dueWordCount } from "./text-practice";

const areas = [
  {
    id: "dersler",
    title: "Dersler",
    icon: BookOpen,
    desc: "Muhtelife ve Muttaride ile sarfın temellerini öğren.",
  },
  {
    id: "cekimler",
    title: "Çekimler",
    icon: Grid2X2,
    desc: "Fiil, isim ve zamirleri tablolarda karşılaştır.",
  },
  {
    id: "ibare",
    title: "İbare",
    icon: ScrollText,
    desc: "Metnü’l-Binâ’yı kelime kelime tahlil et.",
  },
  {
    id: "pratik",
    title: "Pratik",
    icon: Feather,
    desc: "Alıştırma yap, zorlandığın çekimleri tekrar et.",
  },
];
const nav = [{ id: "ana", title: "Ana sayfa", icon: House }, ...areas];

function subtitle(route: string) {
  const [page, id, voice, , verbId] = route.split("/");
  if (page === "bablar") {
    const verb = babLessons.find((b) => b.id === id);
    if (!verb) return "Binâ’nın 35 babı";
    return (
      <>
        <bdi lang="ar">
          {verb.past} – {verb.present}
        </bdi>{" "}
        · {verb.meaning}
      </>
    );
  }
  if (page === "ibare")
    return passages[Number(id) - 1]?.section + " · " + id + ". pasaj";
  if (page === "dersler" && id === "baslangic")
    return "Yardım etti mi, yardım ediyor mu? Kökü bul, zamanı ayırt et.";
  if (page === "dersler")
    return id === "muhtelife"
      ? "Aynı kökten türeyen 24 sîgayı ve anlamlarını keşfet."
      : rules[id]?.summary;
  if (page === "cekimler") {
    if (id === "zamirler")
      return voice === "attached" ? "Bitişik zamirler" : "Ayrı zamirler";
    const category = categoryById(id);
    return category.noun ? (
      "İsim çekimleri"
    ) : (
      <>
        <bdi lang="ar">{verbById(verbId).past}</bdi> · {verbById(verbId).bab}.
        bab ·{" "}
        {group(category.id, voice, verbById(verbId).id).chosen === "mechul"
          ? "Meçhul"
          : "Malum"}
      </>
    );
  }
  return "Alıştırmayı sürdür.";
}
function Home() {
  const { progress: p } = useStudy();
  const last = p.last || "dersler/baslangic";
  const result = last.startsWith("pratik/") && p.round && finished(p.round);
  const [page, id] = last.split("/");
  const activeRound = page === "pratik" ? p.round : undefined;
  const lessonId = page === "bablar" ? last : id;
  const completedLesson =
    (page === "dersler" || page === "bablar") && p.lessons.includes(lessonId);
  const completedReading = page === "ibare" && p.read.includes(Number(id));
  const sequence = lessonIds;
  const nextLesson = completedLesson
    ? sequence
        .slice(sequence.indexOf(lessonId) + 1)
        .find((c) => !p.lessons.includes(c))
    : undefined;
  const nextReading = completedReading
    ? passages.findIndex((_, i) => i >= Number(id) && !p.read.includes(i + 1))
    : -1;
  const next = nextLesson
    ? nextLesson.startsWith("bablar/")
      ? nextLesson
      : "dersler/" + nextLesson
    : nextReading >= 0
      ? "ibare/" + (nextReading + 1)
      : undefined;
  const [day, setDay] = useState(0);
  useEffect(() => {
    function refreshDay() {
      const now = new Date();
      setDay(
        Math.floor(
          Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000,
        ),
      );
    }
    refreshDay();
    const timer = window.setInterval(refreshDay, 60000);
    window.addEventListener("focus", refreshDay);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refreshDay);
    };
  }, []);
  const due = dueIds(p.schedule).length;
  const wordsDue = day ? dueWordCount() : 0;
  const scheduled = nextReviewDate(p.schedule);
  const i = day % entries.length;
  const word = entries[i];
  const resumeText = day ? textRoundHref() : undefined;
  const labRound = day ? readLabRound() : undefined;
  return (
    <>
      <section className="hero">
        <div className="engraving" />
        <div className="heroCopy">
          <div className="eyebrow flex items-center gap-2">
            <BookOpenText size={17} />
            {result ? "Son çalışman" : p.last ? "Kaldığın yer" : "İlk dersin"}
          </div>
          <h1>{locationTitle(last)}</h1>
          <p>
            {result
              ? p.round?.title + " çalışmasını tamamladın."
              : activeRound
                ? activeRound.title
                : subtitle(last)}
          </p>
          <a className="gold" href={"#" + last}>
            {result ? "Sonucu gör" : p.last ? "Devam et" : "Derse başla"}
            <ArrowRight size={18} />
          </a>
          {!p.last && (
            <a className="nextStudy" href="#dersler/muhtelife">
              24 sîgayı gör
            </a>
          )}
          {next && (
            <a className="nextStudy" href={"#" + next}>
              {nextLesson ? "Sonraki ders" : "Sonraki pasaj"}
              <ArrowRight size={16} />
            </a>
          )}
        </div>
      </section>
      <div className="homeTools">
        <PlanLink />
        <a href={labRound ? "#sarf/sina" : "#sarf"}>
          <FlaskConical size={22} />
          <span>
            <strong>Sarf Laboratuvarı</strong>
            <small>
              {labRound
                ? "Tura dön · Soru " +
                  (labRound.step + 1) +
                  " / " +
                  labRound.ids.length
                : "Kökten kelimeye adım adım"}
            </small>
          </span>
          <ArrowRight size={18} />
        </a>
      </div>
      {resumeText && (
        <a className="reviewLink" href={resumeText}>
          <NotebookPen size={20} />
          Metin turuna devam et
          <ArrowRight className="ml-auto" size={17} />
        </a>
      )}
      <div className="studyShortcuts">
        <a href="#bablar">
          <Layers />
          <div>
            <strong>35 bab</strong>
            <p>Vezinleri karşılaştır</p>
          </div>
          <ArrowRight size={17} />
        </a>
        <a href="#fiiller">
          <LibraryBig />
          <div>
            <strong>100 fiil</strong>
            <p>Kök ve çekim ara</p>
          </div>
          <ArrowRight size={17} />
        </a>
        <a href="#pratik/aralikli">
          <CalendarCheck />
          <div>
            <strong>Aralıklı tekrar</strong>
            <p>
              {due
                ? "Bugün " + due + " çekim hazır"
                : scheduled
                  ? "Sonraki tekrar · " + formatReviewDate(scheduled)
                  : "İlk soruyla planını başlat"}
            </p>
          </div>
          <ArrowRight size={17} />
        </a>
      </div>
      {wordsDue > 0 && (
        <a className="reviewLink" href="#metin/tekrar">
          <NotebookPen size={20} />
          <strong>Kelime tekrarı</strong>
          <span>{wordsDue} alıştırma</span>
          <ArrowRight className="ml-auto" size={17} />
        </a>
      )}
      {p.review.length > 0 && (
        <a className="reviewLink" href="#pratik/tekrar">
          <ListRestart size={22} />
          <span>
            <strong>Yanlışlarım</strong> · {p.review.length} çekim
          </span>
          <span className="ml-auto font-semibold">Tekrar et</span>
          <ArrowRight size={17} />
        </a>
      )}
      <h2 className="sectionTitle">Çalışma alanları</h2>
      <div className="areas">
        {areas.map(({ id, title, desc, icon: Icon }) => (
          <a key={id} className={"card area " + id} href={"#" + id}>
            <div className="flex justify-between items-start">
              <span className="tile">
                <Icon size={25} strokeWidth={1.7} />
              </span>
              <ArrowUpRight className="muted" size={19} />
            </div>
            <h3>{title}</h3>
            <p>{desc}</p>
          </a>
        ))}
      </div>
      <div className="homeLower">
        <section className="card overview">
          <h3 className="flex items-center gap-3">
            <ChartNoAxesColumn size={21} />
            İlerlemem
          </h3>
          <div className="metrics">
            {[
              {
                done: p.lessons.length,
                total: sequence.length,
                label: "Ders",
                route: "dersler",
              },
              {
                done: p.read.length,
                total: passages.length,
                label: "Pasaj",
                route: "ibare",
              },
              {
                done: p.correct,
                total: p.attempts,
                label: "Doğru cevap",
                route: "pratik",
              },
            ].map(({ done, total, label, route }) => (
              <a key={label} href={"#" + route}>
                <p>{label}</p>
                <b>
                  {done}
                  {total > 0 && <small> / {total}</small>}
                </b>
                <progress aria-label={label} max={total || 1} value={done} />
              </a>
            ))}
          </div>
        </section>
        <a className="card daily" href={"#cekimler/" + categories[i].id}>
          <div>
            <div className="eyebrow">Günün sîgası</div>
            <h3>{word.label}</h3>
            <p>{word.meaning}</p>
          </div>
          <span lang="ar" dir="rtl">
            {word.arabic}
          </span>
        </a>
      </div>
      <div className="actions">
        <a href="#hakkinda" className="nextLink">
          <BookOpenText size={18} />
          Hakkında ve Kaynaklar
          <ArrowRight size={16} />
        </a>
        <a href="#yedek" className="nextLink">
          Yedekleme <ArrowRight size={16} />
        </a>
      </div>
    </>
  );
}
export default function Page() {
  const session = useSession(refreshQuestions);
  const { route } = session;
  const [page, id, sub, cell, verb] = route.split("/");
  const section =
    (
      {
        bablar: "dersler",
        fiiller: "cekimler",
        metin: "pratik",
        "ibare-pratik": "pratik",
        sarf: "cekimler",
        plan: "ana",
      } as Record<string, string>
    )[page] ?? page;
  return (
    <Study.Provider value={session}>
      <header>
        <div className="shell top">
          <a className="brand" href="#ana">
            <span className="emblem">
              <BookOpen size={23} strokeWidth={1.7} />
            </span>
            Emsile
          </a>
          <nav>
            {nav.map(({ id, title, icon: Icon }) => (
              <a
                key={id}
                aria-current={section === id ? "page" : undefined}
                href={"#" + id}
              >
                <Icon size={18} strokeWidth={1.8} />
                {title}
              </a>
            ))}
          </nav>
          <div className="flex gap-1 tools">
            <a className="iconBtn" href="#ara" aria-label="Ara">
              <Search size={21} />
            </a>
            <a className="iconBtn" href="#kayit" aria-label="Kaydedilenler">
              <Bookmark size={20} />
            </a>
            <a
              className="iconBtn"
              href="#defter"
              aria-label="Kelime defterim"
              title="Kelime defterim"
            >
              <NotebookPen size={21} />
            </a>
            <Preferences />
          </div>
        </div>
      </header>
      <main className="shell" key={page} data-ready={session.ready}>
        {session.warning && (
          <p role="alert">
            Tarayıcı kayıt alanına erişilemiyor. İlerleme yalnızca bu oturumda
            saklanacak.
          </p>
        )}
        {page === "sarf" ? (
          <SarfLab key={route} route={route} />
        ) : page === "plan" ? (
          <Plan />
        ) : page === "yedek" ? (
          <Backup />
        ) : page === "ibare-pratik" ? (
          <PassagePractice key={route} mode={id} number={Number(sub)} />
        ) : page === "hakkinda" ? (
          <About />
        ) : page === "fiiller" ? (
          <VerbList key={id} bab={Number(id)} />
        ) : page === "defter" ? (
          <Notebook />
        ) : page === "metin" ? (
          <TextPractice key={id} source={id} />
        ) : page === "bablar" ? (
          <Babs id={id} />
        ) : page === "dersler" ? (
          <Lessons id={id} />
        ) : page === "cekimler" ? (
          <Tables id={id} voice={sub} cell={Number(cell)} verb={verb} />
        ) : page === "ibare" ? (
          <Reader index={Number(id) - 1} tokenId={sub} origin={cell} />
        ) : page === "pratik" ? (
          <Practice
            key={route}
            mode={id}
            category={sub}
            voice={cell}
            verb={verb}
          />
        ) : page === "ara" || page === "kayit" ? (
          <Library savedOnly={page === "kayit"} />
        ) : (
          <Home />
        )}
        {[
          "dersler",
          "bablar",
          "metin",
          "ibare",
          "ibare-pratik",
          "sarf",
          "pratik",
        ].includes(page) &&
          id && (
            <a href="#plan" className="nextLink">
              <CalendarCheck size={17} />
              Günlük planım
            </a>
          )}
        <ContentStatus route={route} />
      </main>
    </Study.Provider>
  );
}
