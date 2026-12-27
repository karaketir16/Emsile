import { createContext, useContext, useEffect, useState } from "react";
import { categories, entries, forms, modes, passages, pronouns } from "./data";
import type { Round } from "./practice";

export type Progress = {
  round?: Round;
  last: string;
  lessons: string[];
  read: number[];
  correct: number;
  attempts: number;
  saved: string[];
  review: number[];
};
const initial: Progress = {
  last: "",
  lessons: [],
  read: [],
  correct: 0,
  attempts: 0,
  saved: [],
  review: [],
};
const key = "emsile:progress:1";
const isCount = (n: unknown): n is number =>
  typeof n === "number" && Number.isSafeInteger(n) && n >= 0;
function validRound(round?: Round) {
  if (
    !round ||
    !modes.some((m) => m.id === round.mode) ||
    typeof round.title !== "string" ||
    typeof round.returnTo !== "string" ||
    !isCount(round.errors) ||
    !isCount(round.cursor) ||
    !Array.isArray(round.order) ||
    !round.order.length ||
    !Array.isArray(round.answers) ||
    !round.placed ||
    typeof round.placed !== "object" ||
    !Array.isArray(round.questions)
  )
    return false;
  const max =
    round.mode === "eslestir"
      ? entries.length
      : forms.length +
        (round.mode === "tablo"
          ? pronouns.filter((p) => p.person !== "first" || p.number !== "dual")
              .length
          : 0);
  if (!round.order.every((id) => isCount(id) && id < max)) return false;
  if (round.mode === "secim" || round.mode === "tekrar") {
    return (
      round.questions.length > 0 &&
      round.cursor <= round.questions.length &&
      round.questions.every(
        (q, i) =>
          q &&
          typeof q.prompt === "string" &&
          Array.isArray(q.options) &&
          q.options.every((o) => typeof o === "string") &&
          q.options.includes(q.answer) &&
          forms[q.formId ?? round.order[i]],
      )
    );
  }
  if (round.mode === "eslestir")
    return (
      round.answers.every((n) => round.order.includes(n)) &&
      round.cursor <= round.order.length + 4
    );
  return Object.values(round.placed).every((n) => round.order.includes(n));
}

function restore(loaded: Progress | null): Progress {
  if (!loaded || typeof loaded !== "object") return initial;
  const round = validRound(loaded.round) ? loaded.round : undefined;
  const last = typeof loaded.last === "string" ? loaded.last : "";
  return {
    round,
    last: last.startsWith("pratik/") && !round ? "" : last,
    lessons: Array.isArray(loaded.lessons)
      ? loaded.lessons.filter(
          (id) => id === "muhtelife" || categories.some((c) => c.id === id),
        )
      : [],
    read: Array.isArray(loaded.read)
      ? loaded.read.filter((n) => isCount(n) && passages[n - 1])
      : [],
    saved: Array.isArray(loaded.saved)
      ? loaded.saved.filter((place) => typeof place === "string")
      : [],
    correct: isCount(loaded.correct) ? loaded.correct : 0,
    attempts: isCount(loaded.attempts) ? loaded.attempts : 0,
    review: Array.isArray(loaded.review)
      ? [...new Set(loaded.review.filter((id) => isCount(id) && forms[id]))]
      : [],
  };
}
export const Study = createContext({
  progress: initial,
  update: (_: Partial<Progress>) => {},
});
export const useStudy = () => useContext(Study);
export function useSession() {
  const [progress, set] = useState(initial);
  const [route, setRoute] = useState("ana");
  const [ready, setReady] = useState(false);
  const [warning, warn] = useState(false);
  useEffect(() => {
    try {
      const loaded = JSON.parse(localStorage.getItem(key) ?? "null");
      set(restore(loaded));
    } catch {
      warn(true);
    }
    function navigate() {
      const route = location.hash.slice(1) || "ana";
      const [page, id] = route.split("/");
      if (
        (page === "dersler" &&
          (id === "muhtelife" || categories.some((c) => c.id === id))) ||
        (page === "ibare" && passages[Number(id) - 1]) ||
        page === "cekimler"
      ) {
        set((p) => ({ ...p, last: route }));
      }
      setRoute(route);
      if (page !== "cekimler" || route.split("/").length < 4)
        window.scrollTo(0, 0);
    }
    navigate();
    setReady(true);
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(key, JSON.stringify(progress));
      } catch {
        warn(true);
      }
  }, [progress, ready]);
  return {
    route,
    ready,
    progress,
    warning,
    update: (patch: Partial<Progress>) => set((p) => ({ ...p, ...patch })),
  };
}
