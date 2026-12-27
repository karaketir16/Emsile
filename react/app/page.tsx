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
  ChevronRight,
  ChartNoAxesColumn,
  ScrollText,
} from "lucide-react";
import {
  categories,
  entries,
  locationTitle,
  passages,
  rules,
  group,
  categoryById,
} from "./data";
import { Study, useStudy, useSession } from "./progress";
import { Heading, BookmarkButton } from "./ui";
import { Lessons, Tables } from "./sarf";
import { Reader } from "./reader";
import { Practice, finished } from "./practice";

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
    desc: "Üç farklı alıştırmayla öğrendiklerini pekiştir.",
  },
];
const nav = [{ id: "ana", title: "Ana sayfa", icon: House }, ...areas];

function subtitle(route: string) {
  const [page, id, voice] = route.split("/");
  if (page === "ibare")
    return passages[Number(id) - 1]?.section + " · " + id + ". pasaj";
  if (page === "dersler")
    return id === "muhtelife"
      ? "Aynı kökten türeyen 24 sîgayı ve anlamlarını keşfet."
      : rules[id]?.summary;
  if (page === "cekimler") {
    if (id === "zamirler")
      return voice === "attached" ? "Bitişik zamirler" : "Ayrı zamirler";
    const category = categoryById(id);
    return category.noun
      ? "İsim çekimleri"
      : "Çekim tablosu · " +
          (group(category.id, voice).chosen === "mechul" ? "Meçhul" : "Malum");
  }
  return "Alıştırmana kaldığın yerden devam et.";
}
function Home() {
  const { progress: p } = useStudy();
  const last = p.last || "dersler/muhtelife";
  const result = last.startsWith("pratik/") && p.round && finished(p.round);
  const [day, setDay] = useState(0);
  useEffect(() => {
    const now = new Date();
    setDay(
      Math.floor(
        Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000,
      ),
    );
  }, []);
  const i = day % entries.length;
  const word = entries[i];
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
              : subtitle(last)}
          </p>
          <a className="gold" href={"#" + last}>
            {result ? "Sonucu gör" : p.last ? "Devam et" : "Derse başla"}
            <ArrowRight size={18} />
          </a>
        </div>
      </section>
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
          <div className="flex justify-between gap-2">
            {[
              [p.lessons.length, "Tamamlanan ders"],
              [p.read.length, "Okunan pasaj"],
              [
                p.attempts ? p.correct + " / " + p.attempts : "0",
                "Doğru cevap",
              ],
            ].map(([num, label]) => (
              <div key={label}>
                <b>{num}</b>
                <p>{label}</p>
              </div>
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
      <details className="sources">
        <summary>Kaynaklar ve hakkında</summary>
        <p>
          Derslerde Zafer Esen’in{" "}
          <a href="https://arapcadiyari.blogspot.com">Emsile Ders Notu</a> ve{" "}
          <a href="https://x.com/habbazzade">Habbazzade’nin Arapça dersleri</a>{" "}
          kaynak olarak kullanıldı.
        </p>
        <p>
          İlerleme, kaydedilenler ve son alıştırma bu cihazdaki tarayıcıda
          saklanır.
        </p>
      </details>
    </>
  );
}
function Library({ savedOnly }: { savedOnly: boolean }) {
  const {
    progress: { saved },
  } = useStudy();
  const [query, setQuery] = useState("");
  const items = savedOnly
    ? saved
    : [
        "dersler/muhtelife",
        "cekimler/zamirler",
        ...categories.map((c) => "dersler/" + c.id),
        ...passages.map((p, i) => "ibare/" + (i + 1)),
      ];
  const filtered = items.filter((place) => {
    const [page, id] = place.split("/");
    const arabic =
      page === "dersler"
        ? entries[categories.findIndex((c) => c.id === id)]?.arabic
        : "";
    const clean = (s: string) =>
      s.toLocaleLowerCase("tr").normalize("NFKD").replace(/\p{M}/gu, "");
    return clean(
      locationTitle(place) + " " + subtitle(place) + " " + (arabic || ""),
    ).includes(clean(query.trim()));
  });
  return (
    <>
      <Heading title={savedOnly ? "Kaydedilenler" : "Ara"} />
      {!savedOnly && (
        <input
          type="search"
          className="mb-5 w-full"
          autoFocus
          placeholder="Ders, sîga veya bab ara"
          aria-label="Ders, sîga veya bab ara"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      )}
      <div className="card rows">
        {filtered.length ? (
          filtered.map((place) => (
            <div key={place} className="flex items-center gap-3">
              <a className="flex-1" href={"#" + place}>
                <strong>{locationTitle(place)}</strong>
                <p>{subtitle(place)}</p>
              </a>
              {savedOnly ? (
                <BookmarkButton place={place} />
              ) : (
                <ChevronRight size={18} />
              )}
            </div>
          ))
        ) : (
          <p>
            {savedOnly
              ? "Derslerde ve pasajlarda yer imi simgesine dokunarak buraya kaydedebilirsin."
              : "Sonuç bulunamadı."}
          </p>
        )}
      </div>
    </>
  );
}

export default function Page() {
  const session = useSession();
  const { route } = session;
  const [page, id, sub, cell] = route.split("/");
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
                aria-current={page === id ? "page" : undefined}
                href={"#" + id}
              >
                <Icon size={18} strokeWidth={1.8} />
                {title}
              </a>
            ))}
          </nav>
          <div className="flex gap-1">
            <a className="iconBtn" href="#ara" aria-label="Ara">
              <Search size={21} />
            </a>
            <a className="iconBtn" href="#kayit" aria-label="Kaydedilenler">
              <Bookmark size={20} />
            </a>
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
        {page === "dersler" ? (
          <Lessons id={id} />
        ) : page === "cekimler" ? (
          <Tables id={id} voice={sub} cell={Number(cell)} />
        ) : page === "ibare" ? (
          <Reader index={Number(id) - 1} />
        ) : page === "pratik" ? (
          <Practice key={route} mode={id} category={sub} voice={cell} />
        ) : page === "ara" || page === "kayit" ? (
          <Library savedOnly={page === "kayit"} />
        ) : (
          <Home />
        )}
      </main>
    </Study.Provider>
  );
}
