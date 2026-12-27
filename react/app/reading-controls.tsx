import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Maximize2, Minimize2, Square, Volume2 } from "lucide-react";
import { passages } from "./data";
import { useStudy } from "./progress";
import styles from "./reading-controls.module.css";

const focusKey = "emsile:reading-focus";

function focusPreference() {
  try {
    return (
      /^#ibare\/\d+$/.test(location.hash) &&
      sessionStorage.getItem(focusKey) === "on"
    );
  } catch {
    return false;
  }
}

function usePassageNavigation(index: number, exitFocus: () => void) {
  const toolbar = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const passage = toolbar.current
      ?.closest("article")
      ?.querySelector(".passage");
    if (!(passage instanceof HTMLElement)) return;
    function turn(step: number) {
      if (!passages[index + step]) return;
      location.hash = "ibare/" + (index + step + 1);
    }
    function onKey(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.shiftKey
      )
        return;
      if (event.key === "Escape") {
        exitFocus();
        return;
      }
      if (!(event.target instanceof Element)) return;
      if (
        event.target !== document.body &&
        !passage?.contains(event.target) &&
        !toolbar.current?.contains(event.target)
      )
        return;
      if (event.key === "PageDown" || event.key === "PageUp") {
        event.preventDefault();
        turn(event.key === "PageDown" ? 1 : -1);
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") exitFocus();
    }

    let start: Touch | undefined;
    function onStart(event: TouchEvent) {
      start =
        event.touches.length === 1 && (window.visualViewport?.scale ?? 1) === 1
          ? event.touches[0]
          : undefined;
    }
    function onCancel() {
      start = undefined;
    }
    function onEnd(event: TouchEvent) {
      const origin = start;
      start = undefined;
      if (
        !origin ||
        event.touches.length ||
        (window.visualViewport?.scale ?? 1) !== 1
      )
        return;
      const end = event.changedTouches[0];
      const dx = end.clientX - origin.clientX;
      const dy = end.clientY - origin.clientY;
      if (Math.abs(dx) < 65 || Math.abs(dx) < 2 * Math.abs(dy)) return;
      if (event.cancelable) event.preventDefault();
      turn(dx < 0 ? 1 : -1);
    }
    document.addEventListener("keydown", onKey);
    passage.addEventListener("click", exitFocus);
    passage.addEventListener("touchstart", onStart, { passive: true });
    passage.addEventListener("touchend", onEnd, { passive: false });
    passage.addEventListener("touchcancel", onCancel);
    return () => {
      document.removeEventListener("keydown", onKey);
      passage.removeEventListener("click", exitFocus);
      passage.removeEventListener("touchstart", onStart);
      passage.removeEventListener("touchend", onEnd);
      passage.removeEventListener("touchcancel", onCancel);
    };
  }, [index, exitFocus]);
  return toolbar;
}

function SpeechButton({ text }: { text: string }) {
  const active = useRef<SpeechSynthesisUtterance | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [message, setMessage] = useState("");
  function stop() {
    if (!active.current) return;
    active.current = null;
    window.speechSynthesis.cancel();
  }
  useEffect(() => {
    // Browsers can populate their voice list asynchronously on first access.
    window.speechSynthesis?.getVoices();
    window.addEventListener("pagehide", stop);
    return () => {
      window.removeEventListener("pagehide", stop);
      stop();
    };
  }, []);
  function toggle() {
    if (active.current) {
      stop();
      setSpeaking(false);
      return;
    }
    const synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) {
      setMessage("Bu tarayıcı sesli okumayı desteklemiyor.");
      return;
    }
    const arabic = synth
      .getVoices()
      .filter((voice) => /^ar(?:[-_]|$)/i.test(voice.lang));
    const voice =
      arabic.find((voice) => voice.localService) ??
      (navigator.onLine ? arabic[0] : undefined);
    if (!voice) {
      setMessage(
        "Sesli okuma için cihazının konuşma ayarlarından Arapça ses yükle.",
      );
      return;
    }
    const speech = new SpeechSynthesisUtterance(text);
    speech.voice = voice;
    speech.lang = voice.lang;
    speech.rate = 0.85;
    function finish(error = false) {
      if (active.current !== speech) return;
      active.current = null;
      setSpeaking(false);
      if (error)
        setMessage("Sesli okuma başlatılamadı. Arapça ses ayarını kontrol et.");
    }
    speech.onend = () => finish();
    speech.onerror = () => finish(true);
    active.current = speech;
    setSpeaking(true);
    setMessage("");
    try {
      synth.speak(speech);
    } catch {
      finish(true);
    }
  }
  return (
    <>
      <button type="button" onClick={toggle} title="Cihazın Arapça sesiyle oku">
        {speaking ? <Square size={15} /> : <Volume2 size={17} />}
        {speaking ? "Durdur" : "Dinle"}
      </button>
      {message && (
        <span className={styles.message} role="status">
          {message}
        </span>
      )}
    </>
  );
}

export function ReadingControls({
  index,
  text,
}: {
  index: number;
  text: string;
}) {
  const {
    progress: { read },
  } = useStudy();
  const [focused, setFocused] = useState(focusPreference);
  const exitFocus = useCallback(() => setFocused(false), []);
  const toolbar = usePassageNavigation(index, exitFocus);
  useLayoutEffect(() => {
    try {
      sessionStorage.setItem(focusKey, focused ? "on" : "off");
    } catch {
      // The current passage still supports focus mode without storage.
    }
    if (!focused) return;
    document.body.classList.add(styles.focused);
    window.scrollTo(0, 0);
    return () => document.body.classList.remove(styles.focused);
  }, [focused]);
  return (
    <div className={styles.controls} ref={toolbar}>
      <div className={styles.progress}>
        <span>
          {read.length} / {passages.length} okundu
        </span>
        <progress
          aria-label="Okunan pasajlar"
          value={read.length}
          max={passages.length}
        />
      </div>
      <SpeechButton text={text} />
      <button
        type="button"
        aria-pressed={focused}
        onClick={() => setFocused(!focused)}
      >
        {focused ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        {focused ? "Çık" : "Odak"}
      </button>
      {focused && (
        <strong className={styles.title}>
          {passages[index].section} · {index + 1}. pasaj
        </strong>
      )}
    </div>
  );
}
