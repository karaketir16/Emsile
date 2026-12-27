import { useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { tableRoute, verbCatalog, verbs } from "./data";
import { clean } from "./library";
import { Heading } from "./ui";
import styles from "./verb-list.module.css";

const kinds = Array.from(new Set(verbCatalog.map((v) => v.kind)));
const rows = verbCatalog.map((v) => ({
  ...v,
  search: clean(
    [
      v.root.replaceAll(" ", ""),
      v.past,
      v.present,
      v.meaning,
      v.id,
      v.kind,
    ].join(" "),
  ),
}));
export function VerbList({ bab }: { bab: number }) {
  const selected = verbs.find((v) => v.bab === bab);
  const [kind, setKind] = useState("");
  const [query, setQuery] = useState("");
  const q = clean(query).replace(
    /(?<=\p{Script=Arabic})\s+(?=\p{Script=Arabic})/gu,
    "",
  );
  const results = rows.filter(
    (v) =>
      (!selected || v.bab === bab) &&
      (!kind || v.kind === kind) &&
      v.search.includes(q),
  );
  return (
    <>
      <Heading title="Fiil kataloğu" back="cekimler" label="Çekimler" />
      <div className={styles.filters}>
        <div className="relative">
          <Search size={18} className="absolute left-4 top-4 muted" />
          <input
            aria-label="Fiil ara"
            dir="auto"
            className="w-full px-11!"
            placeholder="Fiil, kök veya Türkçe anlam"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          aria-label="Bab seç"
          value={selected?.bab ?? ""}
          onChange={(e) =>
            (location.hash = e.target.value
              ? "fiiller/" + e.target.value
              : "fiiller")
          }
        >
          <option value="">Tüm bablar</option>
          {verbs.map((v) => (
            <option key={v.id} value={v.bab}>
              {v.bab}. bab · {v.patternPast} – {v.patternPresent}
            </option>
          ))}
        </select>
        <select
          aria-label="Fiil türü"
          value={kind}
          onChange={(e) => setKind(e.target.value)}
        >
          <option value="">Tüm fiil türleri</option>
          {kinds.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </div>
      <div className="flex items-center justify-between gap-2 my-4">
        <p role="status">{results.length} fiil</p>
        <a
          className="nextLink"
          href={selected ? "#bablar/" + selected.id : "#bablar"}
        >
          {selected ? selected.bab + ". babı incele" : "Babları karşılaştır"}
          <ArrowRight size={16} />
        </a>
      </div>
      <section className={"card " + styles.list} aria-label="Fiiller">
        <div className={styles.row}>
          <span>Anlam</span>
          <span>Mâzi</span>
          <span>Muzâri</span>
          <span>Kök</span>
        </div>
        {results.map((v) => (
          <a
            key={v.id}
            className={styles.row}
            href={"#" + tableRoute("mazi", "malum", 0, v.id)}
          >
            <div>
              <strong>{v.meaning}</strong>
              <small>
                {v.bab}. bab · {v.kind}
              </small>
            </div>
            <span lang="ar" dir="rtl">
              {v.past}
            </span>
            <span lang="ar" dir="rtl">
              {v.present}
            </span>
            <span lang="ar" dir="rtl">
              {v.root}
            </span>
            <ArrowRight size={16} />
          </a>
        ))}
        {!results.length && (
          <div className="p-5">
            <p>Bu seçimle eşleşen fiil bulunamadı.</p>
            <button
              className="nextLink"
              onClick={() => {
                setQuery("");
                setKind("");
                location.hash = "fiiller";
              }}
            >
              Tüm fiilleri göster
            </button>
          </div>
        )}
      </section>
    </>
  );
}
