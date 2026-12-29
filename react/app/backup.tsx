import { useEffect, useRef, useState } from "react";
import { Download, FileUp } from "lucide-react";
import { Heading } from "./ui";
import {
  exportBackup,
  maxBytes,
  parseBackup,
  restoreBackup,
} from "./backup-data";
import styles from "./backup.module.css";

const success = "emsile:backup-restored";
export function Backup() {
  const input = useRef<HTMLInputElement>(null);
  const [preview, show] = useState<ReturnType<typeof parseBackup>>();
  const [busy, setBusy] = useState(false);
  const [error, warn] = useState("");
  const [message, say] = useState("");
  useEffect(() => {
    try {
      if (sessionStorage.getItem(success)) {
        say("Yedeğin geri yüklendi.");
        sessionStorage.removeItem(success);
      }
    } catch {}
  }, []);
  function download() {
    warn("");
    say("");
    try {
      const { blob, created } = exportBackup();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "emsile-yedek-" + created.slice(0, 10) + ".json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch {
      warn(
        "Yedek oluşturulamadı. Bu tarayıcıdaki kayıtları ve depolama izinlerini kontrol et.",
      );
    }
  }
  async function inspect(file: File) {
    show(undefined);
    warn("");
    say("");
    setBusy(true);
    try {
      if (file.size > maxBytes) throw Error();
      show(parseBackup(await file.text()));
    } catch {
      warn(
        "Dosya okunamadı veya bu sürümle uyumlu bir Emsile yedeği değil. Kayıtların değişmedi.",
      );
    } finally {
      setBusy(false);
    }
  }
  function restore() {
    if (!preview) return;
    warn("");
    try {
      if (!restoreBackup(preview)) {
        warn(
          "Geri yükleme yarıda kaldı. Eski kayıtların tümü kurtarılamadı. Dosyanı sakla ve tarayıcının depolama alanını kontrol et.",
        );
        return;
      }
    } catch {
      warn(
        "Yedek geri yüklenemedi. Kayıtların değişmedi. Depolama alanını ve izinleri kontrol et.",
      );
      return;
    }
    try {
      sessionStorage.setItem(success, "1");
    } catch {}
    setBusy(true);
    location.reload();
  }
  return (
    <>
      <Heading title="Yedekleme" />
      <div className={styles.stack}>
        <section className="card">
          <h2>Yedek al</h2>
          <p>
            İlerlemeni, kayıtlı pratik turunu, defterini, tekrar takvimlerini,
            çalışma geçmişini, tema ve okuma ayarlarını tek bir JSON dosyasında
            sakla.
          </p>
          <button className="primary" onClick={download}>
            <Download size={18} />
            Yedeği indir
          </button>
          <p className="muted text-sm">
            Dosya kişisel notlarını da içerir. Güvenli bir yerde sakla.
            Verilerin sunucuya gönderilmez.
          </p>
        </section>
        <section className="card">
          <h2>Yedekten geri yükle</h2>
          <p>
            Bu cihazdan bir Emsile yedeği seç. Onaylamadan önce içeriğini gözden
            geçirebilirsin.
          </p>
          <input
            type="file"
            ref={input}
            hidden
            accept=".json,application/json"
            aria-label="Yedek dosyası"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void inspect(file);
            }}
          />
          <button
            className="outline"
            disabled={busy}
            onClick={() => input.current?.click()}
          >
            <FileUp size={18} />
            Yedek dosyası seç
          </button>
          {preview && (
            <div className={styles.preview}>
              <h3>Yedek özeti</h3>
              <p>{new Date(preview.created).toLocaleString("tr-TR")}</p>
              <p>
                {preview.lessons} ders · {preview.read} okunan pasaj ·{" "}
                {preview.words} kelime · {preview.notes} pasaj notu ·{" "}
                {preview.cards} tekrar kartı
              </p>
              <p>
                <strong>
                  Bu tarayıcıdaki Emsile kayıtlarının tamamı yedekle
                  değiştirilecek.
                </strong>{" "}
                Yedekte bulunmayan kayıtlar ile yarım kalan metin, ibare, ezber
                ve laboratuvar turları silinecek. Önce mevcut yedeğini indir ve
                diğer Emsile sekmelerini kapat.
              </p>
              <div className="flex flex-wrap gap-3">
                <button className="primary" disabled={busy} onClick={restore}>
                  Yedeği geri yükle
                </button>
                <button
                  className="outline"
                  disabled={busy}
                  onClick={() => {
                    show(undefined);
                    warn("");
                  }}
                >
                  Vazgeç
                </button>
              </div>
            </div>
          )}
          {error && <p role="alert">{error}</p>}
          {message && <p role="status">{message}</p>}
        </section>
      </div>
    </>
  );
}
