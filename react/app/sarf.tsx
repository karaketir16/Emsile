import { ChevronRight, CheckCircle2, ArrowRight } from "lucide-react";
import {
  categories,
  categoryById,
  group,
  labelVoice,
  notes,
  pronouns,
  rules,
  entries,
  type Form,
  verbCatalog,
  babLessons,
  babRoute,
  verbById,
  availableCategories,
  tableRoute,
  grammarLabel,
} from "./data";
import { Starter } from "./starter";
import { TableGuide } from "./table-guide";
import { VerbContext, verbSense } from "./verb-context";
import { StudyText } from "./study-text";
import { Heading, Segments, Complete, BookmarkButton } from "./ui";
import { useStudy } from "./progress";

export function Lessons({ id }: { id?: string }) {
  const {
    progress: { lessons },
  } = useStudy();
  if (id === "baslangic") return <Starter />;
  if (!id)
    return (
      <>
        <Heading title="Dersler" />
        <a href="#dersler/baslangic" className="card feature mb-4">
          <div>
            <h2>İki fiille başla</h2>
            <p>Üç adımda mâzi, muzâri ve kök</p>
          </div>
          {lessons.includes("baslangic") ? <CheckCircle2 /> : <ArrowRight />}
        </a>
        <div className="courseLinks">
          <a href="#dersler/muhtelife" className="card feature">
            <div>
              <h2>Emsile-i Muhtelife</h2>
              <p>24 sîga ve Türkçe anlamları</p>
            </div>
            {lessons.includes("muhtelife") ? <CheckCircle2 /> : <ArrowRight />}
          </a>
          <a href="#bablar" className="card feature">
            <div>
              <h2>Binâ’nın 35 babı</h2>
              <p>Vezinler, örnek fiiller ve kaynak pasajlar</p>
            </div>
            {babLessons.every((v) => lessons.includes("bablar/" + v.id)) ? (
              <CheckCircle2 />
            ) : (
              <ArrowRight />
            )}
          </a>
        </div>
        <h2 className="sectionTitle">Emsile-i Muttaride</h2>
        <div className="lessonList">
          {categories.map((c, i) => (
            <a key={c.id} className="card" href={"#dersler/" + c.id}>
              <span lang="ar" dir="rtl">
                {entries[i].arabic}
              </span>
              <strong>{c.title}</strong>
              {lessons.includes(c.id) ? <CheckCircle2 /> : <ChevronRight />}
            </a>
          ))}
        </div>
        <div className="actions">
          <a className="outline" href="#cekimler/zamirler">
            Şahıs zamirleri
          </a>
          <a className="outline" href="#ibare">
            İbare çalışması
          </a>
        </div>
      </>
    );
  const muhtelife = id === "muhtelife";
  const category = categoryById(id);
  const rule = rules[category.id];
  const i = categories.indexOf(category);
  const next = categories[muhtelife ? 0 : i + 1];
  return (
    <>
      <Heading
        title={muhtelife ? "Emsile-i Muhtelife" : category.title}
        back="dersler"
        label="Dersler"
      >
        <BookmarkButton place={"dersler/" + id} />
      </Heading>
      {muhtelife ? (
        <>
          <div className="card rows">
            {entries.map((entry, j) => (
              <a
                className="muRow"
                key={entry.type}
                href={"#dersler/" + categories[j].id}
              >
                <span lang="ar" dir="rtl">
                  {entry.arabic}
                </span>
                <div className="flex-1">
                  <strong>{entry.label}</strong>
                  <p>{entry.meaning}</p>
                </div>
                <ChevronRight size={17} />
              </a>
            ))}
          </div>
          <details className="card">
            <summary>Ders notları</summary>
            {notes.map((n) => (
              <p key={n}>
                <StudyText>{n}</StudyText>
              </p>
            ))}
          </details>
          <a className="outline" href="#pratik/eslestir">
            Eşleştirme yap
          </a>
        </>
      ) : (
        <>
          <article className="card reading">
            <p>
              <StudyText>{rule.text}</StudyText>
            </p>
            {rule.passive && (
              <>
                <h3>Meçhul</h3>
                <p>
                  <StudyText>{rule.passive}</StudyText>
                </p>
              </>
            )}
          </article>
          <div className="actions">
            <a className="outline" href={"#cekimler/" + category.id}>
              Çekim tablosunu aç
            </a>
            <a className="outline" href={"#pratik/secim/" + category.id}>
              Pratik yap
            </a>
          </div>
        </>
      )}
      <div className="actions">
        <Complete lesson={muhtelife ? id : category.id} />
        {next && (
          <a className="nextLink" href={"#dersler/" + next.id}>
            {next.title}
            <ArrowRight size={18} />
          </a>
        )}
      </div>
    </>
  );
}

export function Filter({
  category,
  voice,
  onChange,
  verb = "nasara",
  onVerbChange,
}: {
  category: string;
  voice?: string;
  onChange: (id: string, v?: string) => void;
  verb?: string;
  onVerbChange?: (id: string) => void;
}) {
  const { voices, chosen } = group(category, voice, verb);
  return (
    <div className="filters">
      {onVerbChange && (
        <select
          aria-label="Fiil"
          value={verb}
          onChange={(e) => onVerbChange(e.target.value)}
        >
          {verbCatalog.map((v) => (
            <option key={v.id} value={v.id}>
              {v.bab}. bab · {v.past} · {verbSense(v)}
            </option>
          ))}
        </select>
      )}
      <select
        aria-label="Çekim grubu"
        value={category}
        onChange={(e) => onChange(e.target.value)}
      >
        {availableCategories(verb).map((c) => (
          <option key={c.id} value={c.id}>
            {c.title}
          </option>
        ))}
      </select>
      {voices.length > 1 && (
        <Segments
          options={voices.map((v) => [v, labelVoice(v)])}
          value={chosen}
          onChange={(v) => onChange(category, v)}
        />
      )}
    </div>
  );
}

type Slot = {
  number: string;
  person: string;
  gender: string;
  broken?: boolean;
};
const persons = [
  ["third", "masculine", "3. müzekker"],
  ["third", "feminine", "3. müennes"],
  ["second", "masculine", "2. müzekker"],
  ["second", "feminine", "2. müennes"],
  ["first", "common", "1. ortak"],
];
const genders = [
  ["none", "masculine", "Müzekker"],
  ["none", "feminine", "Müennes"],
  ["none", "common", "Ortak"],
];
export function Grid<T extends Slot>({
  items,
  render,
  noun = false,
}: {
  items: T[];
  render: (f: T) => React.ReactNode;
  noun?: boolean;
}) {
  const broken = items.filter((f) => f.broken);
  return (
    <>
      <table className="gridTable">
        <thead>
          <tr>
            <th>Çoğul</th>
            <th>İkil</th>
            <th>Tekil</th>
            <th>{noun ? "Cinsiyet" : "Şahıs"}</th>
          </tr>
        </thead>
        <tbody>
          {(noun ? genders : persons).map(([person, gender, title]) => {
            const row = items.filter(
              (f) =>
                !f.broken &&
                (noun || f.person === person) &&
                f.gender === gender,
            );
            if (!row.length) return null;
            return (
              <tr key={title}>
                {(person === "first"
                  ? ["plural", "singular"]
                  : ["plural", "dual", "singular"]
                ).map((n) => {
                  const cell = row.find((f) => f.number === n);
                  return (
                    <td
                      key={n}
                      colSpan={person === "first" && n === "plural" ? 2 : 1}
                    >
                      {cell ? render(cell) : "—"}
                    </td>
                  );
                })}
                <th>{title}</th>
              </tr>
            );
          })}
        </tbody>
      </table>
      {broken.length > 0 && (
        <>
          <h3 className="my-4">Kırık çoğullar</h3>
          <div className="broken">
            {broken.map((f, i) => (
              <div key={i}>{render(f)}</div>
            ))}
          </div>
        </>
      )}
    </>
  );
}

export function Tables({
  id,
  voice,
  cell,
  verb,
}: {
  id?: string;
  voice?: string;
  cell: number;
  verb?: string;
}) {
  const zamir = id === "zamirler";
  const current = verbById(verb);
  const category =
    availableCategories(current.id).find((c) => c.id === id) ?? categories[0];
  const { items, chosen } = group(category.id, voice, current.id);
  const kind = voice === "attached" ? "attached" : "independent";
  const data = pronouns.filter(
    (p) => p.kind === kind && !(p.person === "first" && p.number === "dual"),
  );
  const selected = zamir ? (data[cell] ?? data[0]) : (items[cell] ?? items[0]);
  const route = (pos: number) =>
    zamir
      ? "cekimler/zamirler/" + kind + "/" + pos
      : tableRoute(category.id, chosen, pos, current.id);
  function changeTable(nextVerb: string, categoryId: string, voice?: string) {
    const target =
      availableCategories(nextVerb).find((c) => c.id === categoryId) ??
      categories[0];
    const next = group(target.id, voice ?? chosen, nextVerb);
    const pos = next.items.findIndex(
      (f) =>
        f.person === selected.person &&
        f.gender === selected.gender &&
        f.number === selected.number,
    );
    location.hash = tableRoute(
      target.id,
      next.chosen,
      Math.max(0, pos),
      nextVerb,
    );
  }
  function button(f: Form | (typeof data)[number]) {
    const pos = "labelTr" in f ? data.indexOf(f) : items.indexOf(f);
    return (
      <a
        aria-current={selected === f ? "true" : undefined}
        data-shared={
          (selected !== f && selected.arabic === f.arabic) || undefined
        }
        href={"#" + route(pos)}
      >
        <span lang="ar" dir="rtl">
          {f.arabic}
        </span>
        <small>{"labelTr" in f ? f.labelTr : grammarLabel(f.label)}</small>
      </a>
    );
  }
  return (
    <>
      <Heading title="Çekimler">
        <div className="flex items-center gap-2">
          {!zamir && (
            <a className="nextLink" href="#fiiller">
              Fiil seç <ArrowRight size={16} />
            </a>
          )}
          <BookmarkButton
            place={route((zamir ? data : items)[cell] ? cell : 0)}
          />
        </div>
      </Heading>
      <div className="actions">
        <Segments
          options={[
            ["sarf", "Fiil ve isimler"],
            ["zamirler", "Şahıs zamirleri"],
          ]}
          value={zamir ? "zamirler" : "sarf"}
          onChange={(v) =>
            (location.hash =
              v === "sarf" ? "cekimler/mazi" : "cekimler/zamirler")
          }
        />
      </div>
      {zamir ? (
        <Segments
          options={[
            ["independent", "Ayrı"],
            ["attached", "Bitişik"],
          ]}
          value={kind}
          onChange={(v) => (location.hash = "cekimler/zamirler/" + v)}
        />
      ) : (
        <Filter
          category={category.id}
          voice={chosen}
          verb={current.id}
          onVerbChange={(v) => changeTable(v, category.id)}
          onChange={(c, v) => changeTable(current.id, c, v)}
        />
      )}
      <section className="card meaning" aria-live="polite">
        <span lang="ar" dir="rtl">
          {selected.arabic}
        </span>
        <div>
          <strong>
            {"labelTr" in selected
              ? selected.labelTr
              : grammarLabel(selected.label) + " · " + category.title}
          </strong>
          <p>{selected.meaning}</p>
        </div>
        {!zamir && (
          <a
            className="babLink"
            href={"#" + babRoute(current)}
            aria-label={current.bab + ". babı incele"}
          >
            {current.bab}. bab <ArrowRight size={14} />
          </a>
        )}
      </section>
      {!zamir && current.explanation && (
        <p className="coverageHint">
          Bu fiil için uygulamada malum mâzi ve muzâri tabloları var.
          {current.id === "qala" && (
            <>
              {" "}
              Meçhul mâziye örnek <bdi lang="ar">قِيلَ</bdi> (denildi).
            </>
          )}
        </p>
      )}
      {!zamir && current.explanation && (
        <details className="card verbNote">
          <summary>{current.kind} · Çekim kuralı</summary>
          <p>
            <StudyText>
              {current.id === "qala"
                ? "قَالَ biçiminde ortadaki vâv elife dönüşür. Konuşanı gösteren تُ eki gelince lâm sâkin olur, elif düşer ve bu fiilde kāf damme alır. قُلْتُ “Ben dedim.” Muzâride يَقُولُ ile يَقُلْنَ biçimlerini karşılaştır."
                : current.explanation}
            </StudyText>
          </p>
        </details>
      )}
      {zamir ? (
        <Grid items={data} render={button} />
      ) : (
        <Grid items={items} render={button} noun={category.noun} />
      )}
      {!("labelTr" in selected) &&
        (!category.noun ||
          ["ismTasgir", "ismTafdil"].includes(category.id)) && (
          <VerbContext form={selected} verb={current} />
        )}
      <TableGuide selected={selected} items={items} />
      {!zamir && (
        <div className="actions">
          <a className="outline" href={"#dersler/" + category.id}>
            Ders anlatımı
          </a>
          {(category.id === "mazi" || category.id === "muzari") && (
            <a
              className="outline"
              href={
                "#sarf/" +
                current.id +
                "/" +
                (current.id === "akhadha" && selected.arabic === "آخُذُ"
                  ? "ben"
                  : category.id)
              }
            >
              Sarf Laboratuvarı
            </a>
          )}
          <a
            className="outline"
            href={["#pratik/secim", category.id, chosen, current.id].join("/")}
          >
            Çoktan seçmeli
          </a>
          <a
            className="primary"
            href={["#pratik/tablo", category.id, chosen, current.id].join("/")}
          >
            Tabloyu doldur
            <ArrowRight size={17} />
          </a>
        </div>
      )}
    </>
  );
}
