import { createContext, useContext, useEffect, useState } from "react";
import {
  entries,
  forms,
  modes,
  passages,
  pronouns,
  lessonIds,
  legacyFormCount,
} from "./data";
import { restoreFormSchedule, reviewId, type Schedule } from "./schedule";
import { currentPlace } from "./ibare";
import type { Round } from "./practice";

export type Progress = {
  starterStep: number;
  schedule: Schedule;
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
  starterStep: 0,
  schedule: {},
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
  if (["secim", "tekrar", "aralikli"].includes(round.mode)) {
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

// Pronouns follow verbs in the table pool. Translate both sides of each placement.
function resumeRound(round: Round | undefined, offset = legacyFormCount) {
  if (!validRound(round)) return undefined;
  if (
    !round ||
    round.mode !== "tablo" ||
    round.category !== "zamirler" ||
    offset === forms.length
  )
    return round;
  if (!isCount(offset)) return undefined;
  const shift = (id: number) => id - offset + forms.length;
  if (round.order.some((id) => id < offset)) return undefined;
  const moved = {
    ...round,
    order: round.order.map(shift),
    answers: round.answers.map(shift),
    placed: Object.fromEntries(
      Object.entries(round.placed).map(([slot, id]) => [
        shift(Number(slot)),
        shift(id),
      ]),
    ),
  };
  return validRound(moved) ? moved : undefined;
}

function restore(loaded: (Progress & { formCount?: number }) | null): Progress {
  if (!loaded || typeof loaded !== "object") return initial;
  const round = resumeRound(loaded.round, loaded.formCount);
  const last = typeof loaded.last === "string" ? currentPlace(loaded.last) : "";
  if (round) round.returnTo = currentPlace(round.returnTo);
  return {
    round,
    starterStep:
      isCount(loaded.starterStep) && loaded.starterStep <= 3
        ? loaded.starterStep
        : 0,
    schedule: restoreFormSchedule(loaded.schedule),
    last: last.startsWith("pratik/") && !round ? "" : last,
    lessons: Array.isArray(loaded.lessons)
      ? loaded.lessons.filter((id) => lessonIds.includes(id))
      : [],
    read: Array.isArray(loaded.read)
      ? loaded.read.filter((n) => isCount(n) && passages[n - 1])
      : [],
    saved: Array.isArray(loaded.saved)
      ? [
          ...new Set(
            loaded.saved
              .filter((place) => typeof place === "string")
              .map(currentPlace),
          ),
        ]
      : [],
    correct: isCount(loaded.correct) ? loaded.correct : 0,
    attempts: isCount(loaded.attempts) ? loaded.attempts : 0,
    review: Array.isArray(loaded.review)
      ? [
          ...new Set(
            loaded.review
              .filter((id) => isCount(id) && forms[id])
              .map(reviewId),
          ),
        ]
      : [],
  };
}
export const Study = createContext({
  progress: initial,
  update: (_: Partial<Progress>) => {},
});
export const useStudy = () => useContext(Study);
export function useSession(refreshQuestions: (round: Round) => Round) {
  const [progress, set] = useState(initial);
  const [route, setRoute] = useState("ana");
  const [ready, setReady] = useState(false);
  const [warning, warn] = useState(false);
  useEffect(() => {
    try {
      const loaded = JSON.parse(localStorage.getItem(key) ?? "null");
      const restored = restore(loaded);
      if (restored.round) restored.round = refreshQuestions(restored.round);
      set(restored);
    } catch {
      warn(true);
    }
    function navigate() {
      const hash = location.hash.slice(1) || "ana";
      const route = currentPlace(hash);
      if (hash !== route) history.replaceState(null, "", "#" + route);
      const [page, id] = route.split("/");
      if (
        (page === "dersler" && lessonIds.includes(id)) ||
        (page === "bablar" && lessonIds.includes(route)) ||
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
  }, [refreshQuestions]);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(
          key,
          JSON.stringify({ ...progress, formCount: forms.length }),
        );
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
