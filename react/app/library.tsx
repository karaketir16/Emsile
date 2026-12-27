import { useEffect, useState } from "react";
import { ChevronRight, Search } from "lucide-react";
import {
  categories,
  entries,
  locationTitle,
  passages,
  group,
  pronouns,
  labelVoice,
  rules,
  grammarLabel,
  verbCatalog,
  babLessons,
  availableCategories,
  tableRoute,
} from "./data";
import { Heading, BookmarkButton } from "./ui";
import { useStudy } from "./progress";

type Result = {
  place: string;
  title: string;
  description: string;
  arabic?: string;
  root?: string;
};
type Word = { id: string; arabic: string; gloss: string; root?: string };
const lessons: Result[] = [
  {
    place: "dersler/baslangic",
    title: "İki fiille başla",
    description: "Kökü bul, mâzi ile muzâriyi ayır.",
  },
  {
    place: "dersler/muhtelife",
    title: "Emsile-i Muhtelife",
    description: "24 sîga ve Türkçe anlamları",
  },
  {
    place: "bablar",
    title: "Binâ’nın 35 babı",
    description: "Fiiller ve vezinleri",
  },
  ...babLessons.map((v) => ({
    place: "bablar/" + v.id,
    title: v.number <= 6 ? v.title + " · " + v.meaning : v.title,
    description:
      v.patternPast +
      " – " +
      v.patternPresent +
      ("group" in v ? " · " + v.group : ""),
    arabic: v.past + " – " + v.present,
  })),
  ...categories.map((c, i) => ({
    place: "dersler/" + c.id,
    title: c.title,
    description: rules[c.id].summary,
    arabic: entries[i].arabic,
  })),
];
let cachedTables: Result[] | undefined;
function tableResults() {
  if (cachedTables) return cachedTables;
  const tables: Result[] = verbCatalog.flatMap((verb) =>
    availableCategories(verb.id).flatMap((c) =>
      group(c.id, undefined, verb.id).voices.flatMap((voice) =>
        group(c.id, voice, verb.id).items.map((form, i) => ({
          place: tableRoute(c.id, voice, i, verb.id),
          title:
            c.title +
            (c.noun
              ? ""
              : " · " + labelVoice(voice) + " · " + verb.bab + ". bab"),
          description: grammarLabel(form.label) + " · " + form.meaning,
          root: verb.root.replaceAll(" ", ""),
          arabic: form.arabic,
        })),
      ),
    ),
  );
  for (const kind of ["independent", "attached"]) {
    pronouns
      .filter(
        (p) =>
          p.kind === kind && !(p.person === "first" && p.number === "dual"),
      )
      .forEach((p, i) => {
        tables.push({
          place: "cekimler/zamirler/" + kind + "/" + i,
          title: kind === "independent" ? "Ayrı zamirler" : "Bitişik zamirler",
          description: p.labelTr + " · " + p.meaning,
          arabic: p.arabic,
        });
      });
  }
  cachedTables = tables;
  return tables;
}
const chapters = passages.map((p, i) => ({
  place: "ibare/" + (i + 1),
  title: p.section,
  description: "Metnü’l-Binâ · " + (i + 1) + ". pasaj",
}));
function wordResults(index: Word[][]) {
  return index.flatMap((words, i) =>
    words.map((w) => ({
      place: chapters[i].place + "/" + w.id,
      title: chapters[i].title + " · " + (i + 1) + ". pasaj",
      description: w.gloss,
      arabic: w.arabic,
      root: w.root?.replaceAll(" ", ""),
    })),
  );
}

export function clean(input: string) {
  return input
    .toLocaleLowerCase("tr")
    .normalize("NFKD")
    .replace(/[\p{M}ـ]/gu, "")
    .replaceAll("ı", "i")
    .trim();
}
const normalized = new WeakMap<
  Result,
  { arabic: string; title: string; details: string; root: string }
>();
function matches(results: Result[], q: string) {
  if (!q) return results;
  const primary: Result[] = [],
    secondary: Result[] = [];
  const rootQuery = q.replaceAll(" ", "");
  for (const r of results) {
    let item = normalized.get(r);
    if (!item) {
      item = {
        arabic: clean(r.arabic ?? ""),
        title: clean(r.title),
        details: clean(r.description),
        root: clean(r.root ?? ""),
      };
      normalized.set(r, item);
    }
    if (item.arabic === q || item.title === q) primary.push(r);
    else if (
      item.arabic.includes(q) ||
      item.title.includes(q) ||
      item.details.includes(q) ||
      item.root === rootQuery
    )
      secondary.push(r);
  }
  return [...primary, ...secondary];
}
function Rows({
  items,
  savedOnly = false,
}: {
  items: Result[];
  savedOnly?: boolean;
}) {
  return (
    <div className="card rows">
      {items.map(({ place, title, description, arabic }) => (
        <div key={place} className="flex items-center gap-3">
          <a
            className="flex flex-1 items-center justify-between gap-3 min-w-0"
            href={"#" + place}
          >
            <div className="min-w-0">
              <strong>{title}</strong>
              <p>{description}</p>
            </div>
            {arabic && (
              <span lang="ar" dir="rtl" className="max-w-[40%] text-center">
                {arabic}
              </span>
            )}
          </a>
          {savedOnly ? (
            <BookmarkButton place={place} />
          ) : (
            <ChevronRight size={18} />
          )}
        </div>
      ))}
    </div>
  );
}

export function Library({ savedOnly }: { savedOnly: boolean }) {
  const {
    progress: { saved },
  } = useStudy();
  const [query, setQuery] = useState("");
  const [words, setWords] = useState<Result[]>([]);
  const [error, fail] = useState(false);
  const [filter, setFilter] = useState("");
  const [limit, setLimit] = useState(20);
  const q = clean(query);
  const needsWords = savedOnly
    ? saved.some(
        (place) => place.startsWith("ibare/") && place.split("/").length === 3,
      )
    : !!q;
  useEffect(() => {
    if (!needsWords || words.length) return;
    const controller = new AbortController();
    fail(false);
    fetch("/Emsile/passages/words.json", { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((data) => setWords(wordResults(data)))
      .catch(() => {
        if (!controller.signal.aborted) fail(true);
      });
    return () => controller.abort();
  }, [needsWords, words.length]);

  if (savedOnly) {
    const contents = [...lessons, ...tableResults(), ...chapters, ...words];
    return (
      <>
        <Heading title="Kaydedilenler" />
        {saved.length ? (
          <Rows
            savedOnly
            items={saved.map(
              (place) =>
                contents.find((c) => c.place === place) ?? {
                  place,
                  title: locationTitle(place),
                  description: "Kayda git",
                },
            )}
          />
        ) : (
          <p className="card p-6">
            Ders, çekim veya pasajdaki yer imi simgesine dokunarak buraya
            kaydedebilirsin.
          </p>
        )}
      </>
    );
  }
  const groups = [
    { name: "Dersler", items: matches(lessons, q) },
    {
      name: "Çekimler",
      items: q
        ? matches(tableResults(), q)
        : [
            {
              place: "fiiller",
              title: "100 fiil",
              description: "Kökler, fiil türleri ve çekim tabloları",
            },
            {
              place: "cekimler/zamirler",
              title: "Şahıs zamirleri",
              description: "Ayrı ve bitişik zamirler",
            },
          ],
    },
    {
      name: "İbare",
      items: [...matches(chapters, q), ...(q ? matches(words, q) : [])],
    },
  ];
  const loading = q && !words.length && !error;
  function changeGroup(group: string) {
    setFilter(group);
    setLimit(20);
  }
  return (
    <>
      <Heading title="Ara" />
      <div className="relative">
        <Search className="absolute left-4 top-4 muted" size={19} />
        <input
          type="search"
          dir="auto"
          className="w-full ps-12!"
          autoFocus
          placeholder="Ders, çekim, kelime veya kök"
          aria-label="Ara"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setLimit(20);
          }}
        />
      </div>
      <div className="searchTabs">
        {["", ...groups.map((g) => g.name)].map((name) => (
          <button
            key={name}
            aria-pressed={name === filter}
            onClick={() => changeGroup(name)}
          >
            {name || "Tümü"}
          </button>
        ))}
      </div>
      {groups
        .filter((g) => !filter || g.name === filter)
        .map(({ name, items }) => {
          const count = filter ? limit : 4;
          if (!items.length) return null;
          return (
            <section key={name} className="mt-6">
              <div className="flex justify-between items-center gap-2 mb-3">
                <h3>{name}</h3>
                {!filter && items.length > count && (
                  <button
                    className="nextLink"
                    onClick={() => changeGroup(name)}
                  >
                    Tümünü gör ({items.length})<ChevronRight size={16} />
                  </button>
                )}
              </div>
              <Rows items={items.slice(0, count)} />
              {filter && items.length > count && (
                <button
                  className="nextLink"
                  onClick={() => setLimit(limit + 20)}
                >
                  Daha fazla göster
                </button>
              )}
            </section>
          );
        })}
      {loading && (
        <p role="status" className="mt-5">
          İbareler aranıyor…
        </p>
      )}
      {error && !!q && <p role="alert">İbare kelimeleri yüklenemedi.</p>}
      {!loading &&
        !groups.some(
          (g) => (!filter || filter === g.name) && g.items.length > 0,
        ) && <p className="mt-6">Sonuç bulunamadı.</p>}
    </>
  );
}
