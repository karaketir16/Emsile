import { grammarLabel, pronouns, type Form } from "./data";

type Pronoun = (typeof pronouns)[number];

function FirstPersonNote() {
  return (
    <p>
      Birinci şahsın ayrı bir ikil biçimi yoktur. <bdi lang="ar">نَحْنُ</bdi> ve{" "}
      <bdi lang="ar">ـنَا</bdi> iki veya daha çok kişi için kullanılır. İki
      kişiden söz ederken <bdi lang="ar">نَحْنُ</bdi> “ikimiz”,{" "}
      <bdi lang="ar">كِتَابُنَا</bdi> “ikimizin kitabı” anlamına gelebilir.
    </p>
  );
}

function AttachedExamples({ word }: { word: Pronoun }) {
  const suffix = word.arabic.replace("ـ", "");
  const first = word.person === "first";
  const mine = first && word.number === "singular";
  const owner = word.labelTr;
  const [book, object] = (
    {
      Onların: ["kitabı", "Onları"],
      "O ikisinin": ["kitabı", "O ikisini"],
      Onun: ["kitabı", "Onu"],
      Sizin: ["kitabınız", "Sizi"],
      "Siz ikinizin": ["kitabınız", "İkinizi"],
      Senin: ["kitabın", "Seni"],
      Bizim: ["kitabımız", "Bizi"],
      Benim: ["kitabım", "Beni"],
    } as Record<string, [string, string]>
  )[owner];
  return (
    <section className="tableGuide">
      <h3>İyelik mi, nesne mi?</h3>
      <p>
        İsme gelen zamir sahiplik bildirir. Fiile gelen zamir burada mef‘ûldür.
      </p>
      <div className="guideRows">
        <div>
          <bdi lang="ar">{mine ? "كِتَابِي" : "كِتَابُ" + suffix}</bdi>
          {owner} {book}
        </div>
        <div>
          <bdi lang="ar">
            {mine ? "رَآنِي" : first ? "رَآنَا" : "رَأَيْتُ" + suffix}
          </bdi>
          {object} {first ? "gördü" : "gördüm"}.
        </div>
      </div>
      {first && !mine && <FirstPersonNote />}
      {mine && (
        <p>
          “Benim” anlamında <bdi lang="ar">ـي</bdi>, “beni” anlamında fiilden
          sonra koruyucu nûn ile <bdi lang="ar">ـنِي</bdi> kullanılır.
        </p>
      )}
    </section>
  );
}

export function TableGuide({
  selected,
  items,
}: {
  selected: Form | Pronoun;
  items: Form[];
}) {
  if ("labelTr" in selected) {
    if (selected.kind === "attached")
      return <AttachedExamples word={selected} />;
    if (selected.person === "first" && selected.number === "plural")
      return <FirstPersonNote />;
    return (
      <p className="mt-5">
        Ayrı zamirler tek başına kullanılabilir. Örneğin <bdi lang="ar">هُوَ</bdi>{" "}
        ve <bdi lang="ar">هِيَ</bdi> Türkçeye “o” diye çevrilir.
      </p>
    );
  }
  const shared = items.filter((f) => f.arabic === selected.arabic);
  const person = (f: Form) =>
    pronouns.find(
      (p) =>
        p.kind === "independent" &&
        p.person === f.person &&
        p.number === f.number &&
        p.gender === f.gender,
    );
  return (
    <>
      {shared.length > 1 && person(selected) && (
        <section className="tableGuide">
          <h3>Aynı yazılış, farklı şahıslar</h3>
          <p>
            İşaretli hücreler aynı okunur. Kimin kastedildiğini zamir veya cümle
            belirler.
          </p>
          <div className="guideRows">
            {shared.map((f) => (
              <div key={f.id}>
                <bdi lang="ar">
                  {person(f)?.arabic} {f.arabic}
                </bdi>
                {grammarLabel(f.label)} · {f.meaning}
              </div>
            ))}
          </div>
          {selected.arabic === "تَرْمِينَ" && (
            <p>
              Tekil müenneste sondaki nûn ref alâmeti, çoğul müenneste ise fâil
              olan zamirdir. Cezmde tekil <bdi lang="ar">لَمْ تَرْمِي</bdi>, çoğul{" "}
              <bdi lang="ar">لَمْ تَرْمِينَ</bdi> olur.
            </p>
          )}
        </section>
      )}
      {(selected.category === "masdarMerre" ||
        selected.category === "masdarNev") && (
        <section className="tableGuide">
          <h3>Sayı ve i‘rab</h3>
          <p>
            Tabloda tekil ve ikil mansub, çoğul ise merfû gösterilir. Sayı
            değişimini görmek için üç biçimi de merfû hâlde karşılaştır.
          </p>
          <div className="guideRows">
            <div>
              <bdi lang="ar">
                {selected.category === "masdarMerre"
                  ? "نَصْرَةٌ، نَصْرَتَانِ، نَصَرَاتٌ"
                  : "نِصْرَةٌ، نِصْرَتَانِ، نِصْرَاتٌ"}
              </bdi>
              {selected.category === "masdarMerre"
                ? "Kaç kez?"
                : "Kaç farklı biçimde?"}
            </div>
          </div>
        </section>
      )}
      {selected.category === "ismFail" && (
        <section className="tableGuide">
          <h3>İkil ve çoğulda hâl</h3>
          <p>
            Tabloda ikil ve kurallı müzekker çoğul merfû gösterilir. Nasb ve cer
            hâllerinde sonları değişir.
          </p>
          <div className="guideRows">
            <div>
              <bdi lang="ar">جَاءَ نَاصِرَانِ</bdi>Ref · İki yardımcı geldi.
            </div>
            <div>
              <bdi lang="ar">رَأَيْتُ نَاصِرَيْنِ</bdi>Nasb · İki yardımcı gördüm.
            </div>
            <div>
              <bdi lang="ar">مَرَرْتُ بِنَاصِرَيْنِ</bdi>Cer · İki yardımcının yanından
              geçtim.
            </div>
          </div>
          <p>
            Kurallı çoğulda <bdi lang="ar">نَاصِرُونَ</bdi> biçimi nasb ve cerde{" "}
            <bdi lang="ar">نَاصِرِينَ</bdi> olur.
          </p>
        </section>
      )}
      {selected.verb === "kataba" &&
        selected.voice === "mechul" &&
        selected.category === "mazi" && (
          <section className="tableGuide">
            <h3>Meçhul fiilde özne</h3>
            <p>
              <bdi lang="ar">كُتِبَ الدَّرْسُ</bdi> “Ders yazıldı.” Burada ders
              kelimesi müzekker ve nâib-i fâildir. Müzekker ve müennes, dil
              bilgisi bakımından cinsiyeti belirtir.
            </p>
          </section>
        )}
      {selected.category === "tekidNefyIstikbal" && (
        <p className="coverageHint">
          <bdi lang="ar">لَنْ</bdi> gelecekteki işi olumsuz yapar. Olumsuzluğun ne
          kadar süreceği bağlama bağlıdır.
        </p>
      )}
    </>
  );
}
