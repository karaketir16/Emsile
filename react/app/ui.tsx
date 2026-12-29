import { ArrowLeft, Bookmark, Check } from "lucide-react";
import { useStudy } from "./progress";
import { recordStudy } from "./learning";
import type { ReactNode } from "react";
export function Heading({
  back = "ana",
  label = "Ana sayfa",
  title,
  children,
}: {
  back?: string;
  label?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="heading">
      <a className="muted inline-flex items-center gap-2" href={"#" + back}>
        <ArrowLeft size={16} />
        {label}
      </a>
      <div className="flex items-center justify-between gap-3">
        <h1>{title}</h1>
        {children}
      </div>
    </div>
  );
}
export function BookmarkButton({ place }: { place: string }) {
  const {
    progress: { saved },
    update,
  } = useStudy();
  const on = saved.includes(place);
  return (
    <button
      className="iconBtn"
      aria-label={on ? "Kaydı kaldır" : "Kaydet"}
      aria-pressed={on}
      onClick={() =>
        update({
          saved: on ? saved.filter((x) => x !== place) : [...saved, place],
        })
      }
    >
      <Bookmark size={20} fill={on ? "currentColor" : "none"} />
    </button>
  );
}
export function Segments({
  options,
  onChange,
  value,
}: {
  options: string[][];
  onChange: (v: string) => void;
  value: string;
}) {
  return (
    <div className="segments">
      {options.map(([key, name]) => (
        <button
          key={key}
          aria-pressed={value === key}
          onClick={() => onChange(key)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
export function Complete({
  lesson,
  passage,
}: {
  lesson?: string;
  passage?: number;
}) {
  const {
    progress: { lessons, read },
    update,
  } = useStudy();
  const done = lesson ? lessons.includes(lesson) : read.includes(passage!);
  return (
    <button
      className="primary"
      disabled={done}
      onClick={() => {
        recordStudy(
          lesson
            ? lesson.includes("/")
              ? lesson
              : "dersler/" + lesson
            : "ibare/" + passage,
        );
        update(
          lesson
            ? { lessons: [...lessons, lesson] }
            : { read: [...read, passage!] },
        );
      }}
    >
      <Check size={17} />
      {done ? "Tamamlandı" : lesson ? "Dersi tamamla" : "Okudum"}
    </button>
  );
}
