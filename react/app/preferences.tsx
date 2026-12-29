import { useEffect, useRef, useState } from "react";
import {
  SlidersHorizontal,
  Check,
  Coffee,
  Sun,
  Moon,
  CloudDownload,
  X,
} from "lucide-react";
const themes = [
  { id: "light", label: "Açık", Icon: Sun },
  { id: "sepia", label: "Sepya", Icon: Coffee },
  { id: "dark", label: "Koyu", Icon: Moon },
];
const storageKey = "emsile:theme";
export function Preferences() {
  const modal = useRef<HTMLDialogElement>(null);
  const [theme, choose] = useState("light");
  const [status, setStatus] = useState("Hazırlanıyor…");
  function apply(value: string) {
    document.documentElement.dataset.theme = value;
    choose(value);
    try {
      localStorage.setItem(storageKey, value);
    } catch {}
  }
  useEffect(() => {
    choose(document.documentElement.dataset.theme || "light");
    if (
      process.env.NODE_ENV !== "production" ||
      !("serviceWorker" in navigator)
    ) {
      setStatus("Bu ortamda kullanılamıyor.");
      return;
    }
    let mounted = true;
    function ready() {
      if (mounted) setStatus("Çevrimdışı kullanıma hazır");
    }
    async function register() {
      try {
        const worker = await navigator.serviceWorker.register("/Emsile/sw.js", {
          updateViaCache: "none",
        });
        if (worker.active?.state === "activated") ready();
        const installing = worker.installing;
        installing?.addEventListener("statechange", () => {
          if (installing.state === "redundant" && !worker.active && mounted)
            setStatus("Bağlantıyı kontrol edip sayfayı yenile.");
        });
        await navigator.serviceWorker.ready;
        ready();
      } catch {
        if (mounted)
          setStatus(
            navigator.serviceWorker.controller
              ? "Çevrimdışı kullanıma hazır"
              : "Bağlantıyı kontrol edip sayfayı yenile.",
          );
      }
    }
    void register();
    return () => {
      mounted = false;
    };
  }, []);
  return (
    <>
      <button
        className="iconBtn"
        aria-label="Görünüm ve çevrimdışı kullanım"
        onClick={() => modal.current?.showModal()}
      >
        <SlidersHorizontal size={20} />
      </button>
      <dialog
        ref={modal}
        className="preferences card"
        aria-label="Ayarlar"
        onClick={(event) => {
          if (event.target === modal.current) modal.current.close();
        }}
      >
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2>Görünüm</h2>
            <button
              className="iconBtn"
              aria-label="Kapat"
              onClick={() => modal.current?.close()}
            >
              <X size={21} />
            </button>
          </div>
          <div className="themes">
            {themes.map(({ id, label, Icon }) => (
              <button
                key={id}
                data-preview={id}
                aria-pressed={theme === id}
                onClick={() => apply(id)}
              >
                <Icon size={22} />
                {label}
                {theme === id && <Check size={15} />}
              </button>
            ))}
          </div>
          <div className="flex gap-3 mt-6">
            <CloudDownload size={21} />
            <div>
              <strong>Çevrimdışı çalışma</strong>
              <p role="status">{status}</p>
            </div>
          </div>
          <a
            className="outline mt-5"
            href="#yedek"
            onClick={() => modal.current?.close()}
          >
            Yedekle ve geri yükle
          </a>
        </div>
      </dialog>
    </>
  );
}
