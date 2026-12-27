import { useState } from "react";
import { fields } from "./data";
import { StudyText } from "./study-text";
import styles from "./word-analysis.module.css";

export type WordPart = { arabic: string; label: string; explanation: string };
export type Analysis = {
  kind: string;
  fields?: Record<string, string>;
  details?: { label: string; value: string }[];
};

export function Parts({ parts }: { parts: WordPart[] }) {
  const [index, setIndex] = useState(0);
  return (
    <section className={styles.parts} aria-label="Kelimenin parçaları">
      <div
        className={styles.choices}
        dir="rtl"
        role="group"
        aria-label="Parça seç"
      >
        {parts.map((part, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          >
            <bdi dir="rtl" lang="ar">
              {part.arabic}
            </bdi>
            <span dir="ltr">{part.label}</span>
          </button>
        ))}
      </div>
      <p dir="ltr" aria-live="polite">
        <StudyText>{parts[index].explanation}</StudyText>
      </p>
    </section>
  );
}

export function WordFields({ analysis }: { analysis: Analysis }) {
  const rows = Object.entries(analysis.fields ?? {}).map(([key, value]) => ({
    label: fields[key as keyof typeof fields] ?? key,
    value,
  }));
  return (
    <dl className={styles.fields} dir="ltr">
      {[...rows, ...(analysis.details ?? [])].map(({ label, value }, i) => (
        <div
          key={i}
          className={
            label.length > 16 || value.length > 45 ? styles.long : undefined
          }
        >
          <dt>
            <StudyText>{label}</StudyText>
          </dt>
          <dd data-arabic={!/\p{Script=Latin}/u.test(value) || undefined}>
            <StudyText>{value}</StudyText>
          </dd>
        </div>
      ))}
    </dl>
  );
}
