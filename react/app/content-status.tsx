import { babLessons, forms, passages, locationTitle, verbById } from "./data";
import { version } from "./about";

const passageChecks =
  "Kelime sırası, parçaların birleşimi, terkiplerin kapsamı ve açık fâil ile gizli zamir çakışmaları otomatik denetlendi. Tashihli okumalar için pasaj notlarına bakabilirsin.";
const tableChecks =
  "Çekimlerin kimlikleri, Arapça yazımı ve tablodaki şahıs bilgileri otomatik olarak tarandı.";

export function ContentStatus({ route }: { route: string }) {
  const [page, id, , , verb] = route.split("/");
  const bab = page === "bablar" && babLessons.find((b) => b.id === id);
  const passage = page === "ibare" && passages[Number(id) - 1];
  const label = passage
    ? id + ". pasaj"
    : page === "ana"
      ? "Emsile " + version
      : id
        ? locationTitle(route)
        : "Emsile";
  const scope: Record<string, string> = {
    ana: [
      forms.length.toLocaleString("tr-TR") + " çekim",
      babLessons.length +
        " bab ve " +
        passages.length +
        " pasaj otomatik kontrollerden geçti.",
    ].join(", "),
    ibare: passageChecks,
    metin:
      "Alıştırmalardaki kelimeler Binâ pasajlarından alınır. " + passageChecks,
    cekimler:
      id === "zamirler"
        ? "Zamir tablosunda şahıs, sayı ve örneklerin gösterimi sınandı."
        : tableChecks,
    fiiller: tableChecks,
    bablar: "Bab örnekleri ve vezinler Binâ pasajlarıyla karşılaştırıldı.",
    dersler:
      id === "baslangic"
        ? "Üç adımın cevapları ve ders ilerlemesinin kaydedilmesi sınandı."
        : "Ders verilerinin yapısı ve sîga bağlantıları denetlendi.",
    pratik: "Örnek soruların puanlanması ve ilerlemenin kaydedilmesi sınandı.",
  };
  if (!scope[page]) return null;
  return (
    <details key={route} className="contentStatus">
      <summary>İçerik kontrolü</summary>
      <p>
        <strong>{label}</strong>
        {page === "cekimler" && id !== "zamirler" && (
          <>
            {" "}
            · <bdi lang="ar">{verbById(verb).past}</bdi>
          </>
        )}
      </p>
      <p>
        {scope[page]}{" "}
        {bab && <a href={"#ibare/" + bab.passage}>Kaynak pasajı aç</a>}
      </p>
      <p>
        Öğretmen incelemesi bekliyor. Otomatik kontroller her çevirinin ve dil
        bilgisi yorumunun doğruluğunu garanti etmez.
      </p>
    </details>
  );
}
