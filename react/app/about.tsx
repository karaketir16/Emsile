import { ArrowUpRight, BookOpen, FileText, Flag, History } from "lucide-react";
import type { Phrase } from "./ibare";
import { Heading } from "./ui";
import styles from "./about.module.css";

const releases = [
  [
    "2.13",
    "Sarf Laboratuvarı’nda 100 fiilin mâzi ve muzâri biçimlerini adım adım inceleyebilir, beş soruluk turda kendini sınayabilirsin.",
  ],
  [
    "2.12",
    "61 pasaj için i‘rab, terkip ve kademeli mahfuzat çalışmaları eklendi.",
  ],
  [
    "2.11",
    "Günlük çalışma rotası, haftalık hareket ve konu bazlı gelişim haritası eklendi.",
  ],
  [
    "2.10",
    "Metin turuna dönüş, yanlış cevap açıklamaları ve dosyadan yedekleme desteği eklendi.",
  ],
  [
    "2.9.1",
    "Kaynak metinler, hata bildirimi ve sürüm geçmişi bir araya getirildi.",
  ],
  [
    "2.9",
    "Vezin cevapları ve tahliller düzeltildi. 100 fiile örnek cümleler eklendi.",
  ],
  [
    "2.8",
    "Kelimelerin parçaları ayrı ayrı açıklanmaya başladı. Arapça ve Türkçenin bir arada okunuşu iyileştirildi.",
  ],
  [
    "2.7",
    "61 pasajda iç içe geçen terkipler ve baskıdaki okuma farkları gösterildi.",
  ],
  [
    "2.6",
    "Başlangıç dersi, ibare tahlilleri ve çekim alıştırmaları gözden geçirildi.",
  ],
  ["2.4–2.5", "Binâ’nın 35 babı ve 100 fiillik katalog eklendi."],
  [
    "2.1–2.3",
    "Çevrimdışı okuma, metinden alıştırma ve kişisel kelime defteri eklendi.",
  ],
];
export const version = releases[0][0];

type Context = { passage: number; id: string; arabic: string; phrase?: Phrase };

// Include only published content. Never copy the page URL or the reader's notes.
function issueUrl(context?: Context) {
  const subject = context
    ? context.passage +
      ". pasaj · " +
      (context.phrase ? "Terkip" : "Kelime") +
      " · " +
      context.arabic
    : "İçerik düzeltmesi";
  const body = [
    "Emsile " + version,
    context
      ? "https://karaketir16.github.io/Emsile/#ibare/" +
        context.passage +
        "/" +
        context.id
      : "Ders, sayfa veya kelime bağlantısı",
    ...(context?.phrase
      ? [
          context.phrase.type +
            " (" +
            context.phrase.id +
            ") · " +
            context.phrase.meaning,
        ]
      : []),
    "",
    "Fark ettiğim hata",
    "",
    "",
    "Önerdiğim düzeltme ve varsa kaynağı",
    "",
  ].join("\n");
  return (
    "https://github.com/karaketir16/Emsile/issues/new?" +
    new URLSearchParams({ title: subject, body })
  );
}

export function Report({ context }: { context?: Context }) {
  return (
    <details className={styles.report}>
      <summary>
        <Flag size={16} aria-hidden /> Hata bildir
      </summary>
      <p>
        {context &&
          "Pasaj bağlantısı ve seçilen " +
            (context.phrase ? "terkip" : "kelime") +
            " taslağa eklenir. "}
        GitHub hesabıyla gönderilen bildirimler herkese açıktır. Taslağı
        göndermeden önce gözden geçirin ve kişisel bilgilerinizi paylaşmayın.
      </p>
      <a
        className="outline"
        href={issueUrl(context)}
        target="_blank"
        rel="noreferrer"
      >
        GitHub’da taslağı aç <ArrowUpRight size={16} aria-hidden />
      </a>
    </details>
  );
}

function Pdf({ name, file }: { name: string; file: string }) {
  return (
    <a
      className={styles.pdf}
      href={"/Emsile/passages/" + file + ".pdf"}
      target="_blank"
      rel="noreferrer"
      aria-label={name + " · Kaynak metni görüntüle (PDF)"}
    >
      <FileText size={17} aria-hidden /> PDF{" "}
      <ArrowUpRight size={15} aria-hidden />
    </a>
  );
}

export function About() {
  return (
    <div className={styles.about}>
      <Heading title="Hakkında ve Kaynaklar" />
      <p className={styles.intro}>
        Emsile, Arapça sarf ilmini öğrenmek, pekiştirmek ve klasik metinleri
        daha kolay anlayabilmek için hazırlanmış ücretsiz bir çalışma
        uygulamasıdır.
      </p>
      <div className={styles.columns}>
        <section className={"card " + styles.sources}>
          <h2>
            <BookOpen size={21} aria-hidden /> İstifade Edilen Kaynaklar
          </h2>
          <p>
            Uygulamanın hazırlanmasında aşağıdaki eser ve derslerden
            faydalanılmıştır.
          </p>
          <ul>
            <li>
              <div>
                <strong>Emsile Ders Notu</strong>
                <span>
                  Zafer Esen ·{" "}
                  <a
                    href="https://arapcadiyari.blogspot.com"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Arapça Diyarı
                  </a>
                </span>
              </div>
              <Pdf name="Emsile Ders Notu" file="emsile" />
            </li>
            <li>
              <div>
                <strong>Metnü’l-Binâ ve’l-Esâs</strong>
                <span lang="ar" dir="rtl">
                  متن البناء والأساس
                </span>
              </div>
              <Pdf name="Metnü’l-Binâ ve’l-Esâs" file="bina" />
            </li>
            <li>
              <div>
                <strong>Metnü’l-Emsile</strong>
                <span lang="ar" dir="rtl">
                  متن الأمثلة
                </span>
              </div>
            </li>
            <li>
              <div>
                <strong>Habbazzade</strong>
                <a
                  href="https://x.com/habbazzade"
                  target="_blank"
                  rel="noreferrer"
                >
                  Arapça dersleri
                </a>
              </div>
            </li>
            <li>
              <div>
                <strong>Lisânü’l-Arab</strong>
                <span>İbn Manzûr</span>
              </div>
            </li>
            <li>
              <div>
                <strong>Sarf</strong>
                <span>el-Üsve</span>
              </div>
            </li>
            <li>
              <div>
                <strong>Emsile metni</strong>
                <span>en-Nahvî</span>
              </div>
            </li>
          </ul>
        </section>
        <div className={styles.side}>
          <section className="card">
            <h2>İçerik Hakkında</h2>
            <p>
              Kelime tahlilleri, sarf ve nahiv açıklamaları, tercümeler ve
              alıştırmalar hazırlanırken yapay zekâ desteğinden
              faydalanılmıştır.
            </p>
            <p>
              İçerikler titizlikle incelenmiş olsa da hata ve eksiklikler
              bulunabilir. Tereddüt ettiğiniz hususlarda ehil bir hocaya
              müracaat etmenizi tavsiye ederiz.
            </p>
            <Report />
          </section>
          <details className={"card " + styles.history}>
            <summary>
              <History size={19} aria-hidden /> Sürüm geçmişi{" "}
              <small>v{version}</small>
            </summary>
            <ol>
              {releases.map(([number, text]) => (
                <li key={number}>
                  <strong>{number}</strong>
                  <span>{text}</span>
                </li>
              ))}
            </ol>
          </details>
          <section className="card">
            <h2>Gizlilik</h2>
            <p>
              İlerlemeniz, kişisel notlarınız, kaydettiğiniz kelimeler ve son
              alıştırmanız bu cihazdaki tarayıcıda saklanır. Tarayıcının site
              verilerini silerseniz bu kayıtlar da silinir.
            </p>
          </section>
        </div>
      </div>
      <footer className={styles.thanks}>
        <h2>Teşekkür</h2>
        <p>
          İlimlerinden istifade ettiğimiz bütün hocalarımızdan Allah razı olsun.
        </p>
        <figure>
          <blockquote lang="ar" dir="rtl">
            وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ
          </blockquote>
          <figcaption>
            Başarım ancak Allah’ın yardımıyladır. <cite>Hûd, 88</cite>
          </figcaption>
        </figure>
      </footer>
    </div>
  );
}
