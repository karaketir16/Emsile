import { createContext, useContext, useEffect, useState } from "react";
import { categories, passages } from "./data";
import type { Round } from "./practice";

export type Progress = {
  round?: Round;
  last: string;
  lessons: string[];
  read: number[];
  correct: number;
  attempts: number;
  saved: string[];
};
const initial: Progress = {
  last: "",
  lessons: [],
  read: [],
  correct: 0,
  attempts: 0,
  saved: [],
};
const key = "emsile:progress:1";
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
      if (
        loaded &&
        Array.isArray(loaded.lessons) &&
        Array.isArray(loaded.read) &&
        Array.isArray(loaded.saved)
      )
        set({ ...initial, ...loaded });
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
