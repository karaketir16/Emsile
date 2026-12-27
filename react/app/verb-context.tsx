import { type Form, type CatalogVerb, group } from "./data";
import { StudyText } from "./study-text";

const senses: Record<string, string> = {
  abara: "karşıya geçmek",
  ghafara: "bağışlamak (affetmek)",
  ghalaba: "yenmek (mağlup etmek)",
  saraqa: "çalmak (hırsızlık yapmak)",
  gharasa: "dikmek (fidan, ağaç)",
  zaraa: "tohum ekmek",
};
export const verbSense = (verb: CatalogVerb) => senses[verb.id] ?? verb.meaning;

type Example = [arabic: string, translation: string];
type Usage = [example: Example, note?: string, ...more: Example[]];

export const usage: Record<string, Usage> = {
  nasara: [
    ["نَصَرَ صَدِيقَهُ", "Arkadaşına yardım etti."],
    "Türkçede “arkadaşına” deriz. Arapçada yardım gören kişi doğrudan nesnedir.",
    ["نُصِرَ الْمَظْلُومُ", "Haksızlığa uğrayan kişiye yardım edildi."],
  ],
  daraba: [["ضَرَبَ اللَّاعِبُ الْكُرَةَ", "Oyuncu topa vurdu."]],
  fataha: [
    ["فُتِحَ الْبَابُ", "Kapı açıldı."],
    "Kapı müzekker, pencere müennestir. İkisini de birisi açtı.",
    ["فُتِحَتِ النَّافِذَةُ", "Pencere açıldı."],
  ],
  alima: [
    ["لَمَّا يَعْلَمِ الْخَبَرَ", "Haberi henüz öğrenmedi."],
    "لَمَّا يَعْلَمْ için durum anlatırken “Henüz bilmiyor”, bilgi edinmeyi anlatırken “Henüz öğrenmedi” diyebiliriz.",
    ["لَمَّا نَعْلَمْ", "Henüz öğrenmedik."],
  ],
  hasuna: [
    ["حَسُنَ خَطُّهُ", "Yazısı güzelleşti."],
    "Bağlama göre mâzi bir durumu (“güzeldi”) veya değişimi (“güzelleşti”) anlatır. Muzâride de “güzeldir” ve “güzelleşiyor” okumaları mümkündür.",
  ],
  hasiba: [
    ["حَسِبَهُ طَبِيبًا", "Onu doktor zannetti."],
    "طَبِيبًا sözü, o kişiyi ne sandıklarını gösterir.",
    ["حُسِبَ طَبِيبًا", "O doktor zannedildi."],
  ],
  kataba: [
    ["كُتِبَ الدَّرْسُ", "Ders yazıldı."],
    "İkinci örnekte kaydı başka biri yapıyor.",
    ["كُتِبْتُ فِي السِّجِلِّ", "Deftere kaydedildim."],
  ],
  dakhala: [["دَخَلَ الْبَيْتَ", "Eve girdi."]],
  kharaja: [["خَرَجَ مِنَ الْبَيْتِ", "Evden çıktı."]],
  darasa: [
    ["دَرَسَ الطَّالِبُ الْكِتَابَ", "Öğrenci kitabı inceledi."],
    "Tabloda yalnız malum çekimler var. Fiil “incelemek” anlamında doğrudan nesne alır.",
    ["دُرِسَ الْكِتَابُ", "Kitap incelendi."],
  ],
  talaba: [
    ["طَلَبَ الْمُسَاعَدَةَ", "Yardım istedi."],
    "“Sen isten” sözünü bir görev için “Seni istesinler” diye de anlatabiliriz. Bu serbest çeviride Türkçe fiil etkendir.",
  ],
  sajada: [["سَجَدَ لِلَّهِ", "Allah’a secde etti."]],
  shakara: [
    ["شَكَرَ زَيْدًا", "Zeyd’e teşekkür etti."],
    "Tabloda yalnız malum çekimler var. Teşekkür edilen kişi doğrudan nesne olabilir veya لِ ile belirtilebilir.",
    ["شَكَرَ لِزَيْدٍ", "Zeyd’e teşekkür etti."],
    ["شُكِرَ زَيْدٌ", "Zeyd’e teşekkür edildi."],
  ],
  nazara: [["نَظَرَ إِلَى السَّمَاءِ", "Göğe baktı."]],
  sakana: [
    ["اُسْكُنْ هُنَا", "Burada otur."],
    "Burada “oturmak” bir yerde ikamet etmek anlamındadır.",
  ],
  taraka: [
    ["تَرَكَ الْبَابَ مَفْتُوحًا", "Kapıyı açık bıraktı."],
    "“Sen bırakıl” sözünü Türkçede etken bir fiille “Seni bıraksınlar” diye de anlatabiliriz.",
  ],
  hadara: [["حَضَرَ الدَّرْسَ", "Derste hazır bulundu."]],
  dhakara: [
    ["ذَكَرَ صَدِيقَهُ بِخَيْرٍ", "Arkadaşını hayırla andı."],
    "“Siz anılın” sözünü Türkçede etken bir fiille “Sizi ansınlar” diye de anlatabiliriz.",
  ],
  sakata: [["سَكَتَ الطِّفْلُ", "Çocuk sustu."]],
  saqata: [
    ["سَقَطَ الْقَلَمُ", "Kalem düştü."],
    "“İkiniz düşün” sözündeki düş-ün, düşmek fiilinin emridir.",
  ],
  qaada: [["قَعَدَ عَلَى الْكُرْسِيِّ", "Sandalyeye oturdu."]],
  tabakha: [
    ["طُبِخَ الْأَرُزُّ", "Pirinç pişirildi."],
    "Pirinç müzekker, çorba müennestir. İkinci cümledeki تْ bu farkı gösterir.",
    ["طُبِخَتِ الشُّورْبَةُ", "Çorba pişirildi."],
    ["لِيُطْبَخِ الطَّعَامُ", "Yemek pişirilsin."],
  ],
  raqasa: [["رَقَصَ الْأَطْفَالُ", "Çocuklar dans etti."]],
  abara: [
    ["عَبَرَ النَّهْرَ", "Nehri geçti."],
    "Burada karşı kıyıya geçiş anlatılır. Tabloda yalnız malum çekimler olsa da nehir doğrudan nesnedir.",
    ["عُبِرَ النَّهْرُ", "Nehir geçildi."],
  ],
  rasama: [
    ["رَسَمَ بَيْتًا", "Bir ev çizdi."],
    "İkinci cümlede haritayı kimin çizdiği söylenmiyor.",
    ["رُسِمَتْ خَرِيطَةٌ", "Bir harita çizildi."],
  ],
  sadaqa: [["صَدَقَ الرَّجُلُ", "Adam doğruyu söyledi."]],
  nabata: [
    ["الْبُذُورُ نَبَتَتْ", "Tohumlar filizlendi."],
    "Tohumlar çoğul olsa da fiil müennes tekildir. “Biz filizlendik” gibi sözlerde bitkileri konuşturduğumuzu düşünebiliriz.",
  ],
  haraba: [["هَرَبَ مِنَ الْخَطَرِ", "Tehlikeden kaçtı."]],
  khalaqa: [["خَلَقَ اللَّهُ الْإِنْسَانَ", "Allah insanı yarattı."]],
  harasa: [
    ["حُرِسَ الْبَابُ", "Kapı korundu."],
    "Meçhulde koruyan başkasıdır. “Sen korun” ve “Biz korunalım” burada “Seni korusunlar” ve “Bizi korusunlar” anlamındadır.",
  ],
  nazala: [["نَزَلَ مِنَ الْحَافِلَةِ", "Otobüsten indi."]],
  jalasa: [["جَلَسَ بِجَانِبِي", "Yanıma oturdu."]],
  ghasala: [
    ["غُسِلَ الطِّفْلُ", "Çocuk başkası tarafından yıkandı."],
    "Yıkayan başkasıdır. “Sen yıkan” sözünü burada “Seni yıkasınlar” diye anlayabiliriz.",
    ["غُسِلَ الثَّوْبُ", "Giysi yıkandı."],
  ],
  hamala: [
    ["حُمِلَ الْمَرِيضُ", "Hasta taşındı."],
    "Hastayı başkaları taşıdı. “Sen taşın” burada “Seni taşısınlar” anlamındadır.",
  ],
  rajaa: [["رَجَعَ إِلَى بَيْتِهِ", "Evine döndü."]],
  sabara: [["صَبَرَ عَلَى الْأَلَمِ", "Acıya sabretti."]],
  ghafara: [
    ["غَفَرَ اللَّهُ لِي ذَنْبِي", "Allah günahımı bağışladı."],
    "Affedilen günah nesnedir. Kişiyi لِ ile belirtiriz. Tablodaki غُفِرْتُ şahıs eki alıştırmasıdır. “Bağışlandım” için غُفِرَ لِي denir.",
    ["اِغْفِرْ لِي", "Beni affet."],
    ["غُفِرَ لِي ذَنْبِي", "Günahım bağışlandı."],
  ],
  arafa: [
    ["لَا أَعْرِفُهُ", "Onu tanımıyorum."],
    "لَا أَعْرِفُ bağlama göre “Tanımıyorum” veya “Bilmiyorum” anlamına gelir.",
  ],
  kasara: [
    ["كُسِرَ الْقَلَمُ", "Kalem kırıldı."],
    "Burada bir eşyanın fiziksel olarak kırılması anlatılır.",
  ],
  hafara: [
    ["حُفِرَ الْخَنْدَقُ", "Hendek kazıldı."],
    "Hendek müzekker, kuyu müennestir.",
    ["حُفِرَتِ الْبِئْرُ", "Kuyu kazıldı."],
  ],
  nataqa: [["نَطَقَ الطِّفْلُ", "Çocuk konuştu."]],
  khatama: [
    ["خُتِمَتِ الرِّسَالَةُ", "Mektup mühürlendi."],
    "Mektup anlamındaki رِسَالَةٌ müennestir.",
  ],
  kadhaba: [["كَذَبَ عَلَيَّ", "Bana yalan söyledi."]],
  aqada: [
    ["عَقَدَ الْحَبْلَ", "İpi bağladı."],
    "Burada ipe düğüm atılıyor.",
    ["عُقِدَ الْحَبْلُ", "İp bağlandı."],
  ],
  ghalaba: [
    ["يَغْلِبُ خَصْمَهُ", "Rakibini yeniyor."],
    "Malumda rakibini mağlup ediyor. Meçhulde kendisi mağlup oluyor.",
    ["يُغْلَبُ", "Yeniliyor."],
  ],
  kasaba: [
    ["كَسَبَ ثِقَتَهُ", "Onun güvenini kazandı."],
    "Güven anlamındaki ثِقَةٌ müennestir.",
    ["كُسِبَتِ الثِّقَةُ", "Güven kazanıldı."],
  ],
  saraqa: [
    ["سَرَقَ الْمَالَ", "Parayı çaldı."],
    "Meçhulde özne çalınan şeydir. “Ben çalındım” sözünü paranın ağzından düşün.",
    ["سُرِقَ الْمَالُ", "Para çalındı."],
  ],
  gharasa: [
    ["غَرَسَ شَجَرَةً", "Bir ağaç dikti."],
    "Fidanı toprağa dikiyoruz. “Ben dikildim” sözü bir fidanın ağzından söylenebilir.",
    ["غُرِسَتِ الشَّجَرَةُ", "Ağaç dikildi."],
  ],
  kashafa: [["اِكْشِفِ الْحَقِيقَةَ", "Gerçeği ortaya çıkar."]],
  habasa: [["حَبَسَ اللِّصَّ", "Hırsızı hapsetti."]],
  qasama: [
    ["اِقْسِمَا الْخُبْزَ", "İkiniz ekmeği bölün."],
    "İlk cümlede bölme işini siz yapıyorsunuz. İkincisinde bizi başkaları gruplara ayırdı.",
    ["قُسِمْنَا إِلَى مَجْمُوعَاتٍ", "Gruplara ayrıldık."],
  ],
  hadama: [
    ["هُدِمَ الْبَيْتُ", "Ev yıkıldı."],
    "Ev müzekker, okul müennestir. İki örnekte de bir yapıyı yıktılar.",
    ["هُدِمَتِ الْمَدْرَسَةُ", "Okul yıkıldı."],
  ],
  dhahaba: [["ذَهَبَ إِلَى السُّوقِ", "Çarşıya gitti."]],
  manaa: [["مَنَعَهُ مِنَ الدُّخُولِ", "İçeri girmesini engelledi."]],
  jamaa: [
    ["جُمِعَ الْمَالُ", "Para toplandı."],
    "İnsanlardan söz ederken meçhulde grubu başka biri toplar.",
    ["جُمِعُوا", "Bir araya getirildiler."],
    ["لِنُجْمَعْ", "Bir araya getirilelim."],
  ],
  zaraa: [
    ["زَرَعَ الْفَلَّاحُ الْقَمْحَ", "Çiftçi buğdayı ekti."],
    "Toprağa tohum ekmekten söz ediyoruz.",
    ["زُرِعَ الْقَمْحُ", "Buğday ekildi."],
  ],
  qataa: [
    ["قُطِعَ الْحَبْلُ", "İp kesildi."],
    "Birisi ipi kesti. İp burada müzekkerdir.",
  ],
  dafaa: [["دَفَعَ الْعَرَبَةَ", "Arabayı itti."]],
  rafaa: [["رَفَعَ يَدَهُ", "Elini kaldırdı."]],
  nafaa: [
    ["نَفَعَنِي الدَّوَاءُ", "İlaç bana fayda sağladı."],
    "Türkçede “bana” deriz. Arapçada sondaki ي doğrudan nesnedir. Tabloda yalnız malum çekimler olsa da fiil müteaddîdir.",
    ["نُفِعْتُ", "Bana fayda sağlandı."],
    ["أُنْفَعُ", "Bana fayda sağlanıyor."],
  ],
  sharaha: [
    ["شُرِحَ الدَّرْسُ", "Ders açıklandı."],
    "Burada dersi birinin anlatıp anlaşılır kılması kastedilir.",
  ],
  najaha: [["نَجَحَ فِي دِرَاسَتِهِ", "Derslerinde başarılı oldu."]],
  sanaa: [
    ["صُنِعَ الْكُرْسِيُّ", "Sandalye yapıldı."],
    "Sandalyeyi birisi yaptı. Sandalye Arapçada müzekkerdir.",
  ],
  bahatha: [["بَحَثَ الْمَسْأَلَةَ", "Konuyu araştırdı."]],
  sahaba: [
    ["سَحَبَ الْحَبْلَ", "İpi çekti."],
    "Meçhulde çeken başkasıdır. “Sen çekil” burada “Seni başkası çeksin” anlamındadır.",
    ["سُحِبْتُ", "Başkası tarafından çekildim."],
  ],
  sabaha: [["سَبَحَ فِي الْبَحْرِ", "Denizde yüzdü."]],
  baatha: [["بَعَثَ رِسَالَةً", "Bir mektup gönderdi."]],
  rakaa: [["رَكَعَ الْإِمَامُ", "İmam rükû etti."]],
  shariba: [
    ["اِشْرَبَا الْمَاءَ", "İkiniz suyu için."],
    "“İçin” burada iki kişiye verilen emirdir. Su Arapçada müzekkerdir.",
    ["شُرِبَ الْمَاءُ", "Su içildi."],
  ],
  laiba: [["لَعِبَ الْأَطْفَالُ فِي الْحَدِيقَةِ", "Çocuklar bahçede oynadı."]],
  samia: [["سَمِعَ صَوْتًا", "Bir ses işitti."]],
  fahima: [["فَهِمَ السُّؤَالَ", "Soruyu anladı."]],
  hafiza: [
    ["حُفِظَتِ الْقَصِيدَةُ", "Şiir ezberlendi."],
    "Şiirler çoğul olsa da ikinci cümlede fiil müennes tekildir.",
    ["الْقَصَائِدُ حُفِظَتْ", "Şiirler ezberlendi."],
  ],
  rakiba: [
    ["رَكِبَ الْفَرَسَ", "Ata bindi."],
    "Türkçede “ata” yönelme eki alır. Arapçada الْفَرَسَ doğrudan nesnedir. Tabloda yalnız malum çekimler var.",
    ["رُكِبَ الْفَرَسُ", "Ata binildi."],
  ],
  labisa: [
    ["اِلْبَسُوا الْمَعَاطِفَ", "Paltoları giyin."],
    "Gömlek müzekker, ceket müennestir.",
    ["لُبِسَ الْقَمِيصُ", "Gömlek giyildi."],
    ["لُبِسَتِ السُّتْرَةُ", "Ceket giyildi."],
  ],
  amila: [["عَمِلَ فِي الْمَصْنَعِ", "Fabrikada çalıştı."]],
  fariha: [["فَرِحَ بِالْخَبَرِ", "Habere sevindi."]],
  dahika: [["ضَحِكَ الطِّفْلُ", "Çocuk güldü."]],
  hazina: [["حَزِنَ لِفِرَاقِهِ", "Ondan ayrıldığına üzüldü."]],
  hamida: [
    ["اِحْمَدَاهُ", "İkiniz onu övün."],
    "Övülen başka biridir.",
    ["اِحْمَدُوهُ", "Onu övün."],
  ],
  marida: [
    ["مَرِضَ الطِّفْلُ", "Çocuk hastalandı."],
    "“Hastalan” emir kalıbını gösterir. “Hastalanma” ise bir uyarı olabilir.",
  ],
  taiba: [["تَعِبَ مِنَ الْعَمَلِ", "Çalışmaktan yoruldu."]],
  nadima: [["نَدِمَ عَلَى قَوْلِهِ", "Söylediğine pişman oldu."]],
  khasira: [
    ["خَسِرَ مَالَهُ", "Malını kaybetti."],
    "Tabloda yalnız malum çekimler var. Kaybedilen şeyi gösteren مَالَهُ doğrudan nesnedir.",
  ],
  kabura: [
    ["كَبُرَ الْخَطَرُ", "Tehlike büyüdü."],
    "Boyut veya kapsam artarken “büyüyor”, beklenen artış gerçekleşmediyse “henüz büyümedi” diyebiliriz.",
  ],
  qaruba: [
    ["قَرُبَ الْمَوْعِدُ", "Randevu vakti yaklaştı."],
    "Mesafe veya süre kısalırken “yaklaştı”, beklenen değişim olmadıysa “henüz yaklaşmadı” deriz.",
  ],
  sahula: [
    ["سَهُلَ الْعَمَلُ", "İş kolaylaştı."],
    "Birinin huyundan söz ederken “uyumlu biri oldu” diyebiliriz. “Kolay ol” emrini anlamak için sınava seslendiğini düşün. “Ey sınav, kolay ol!”",
  ],
  karuma: [["كَرُمَ الْمُضِيفُ", "Ev sahibi cömert davrandı."]],
  bauda: [
    ["بَعُدَ الْقَارِبُ عَنِ الشَّاطِئِ", "Tekne kıyıdan uzaklaştı."],
    "Hareket bekleniyorsa “henüz uzaklaşmadı” diyebiliriz.",
  ],
  saghura: [
    ["صَغُرَ حَجْمُ الصُّورَةِ", "Resmin boyutu küçüldü."],
    "Beklenen boyut değişimi gerçekleşmediyse “henüz küçülmedi” deriz.",
  ],
  saura: [
    ["صَعُبَ الْعَمَلُ", "İş zorlaştı."],
    "Birinin huyundan söz ederken “geçinmesi zor biri oldu” diyebiliriz. “Zor ol” emrini bir sınava seslenir gibi oku. “Ey sınav, zor ol!”",
  ],
  kathura: [
    ["كَثُرَ الْمَاءُ", "Su arttı."],
    "“Ben çoğaldım” çekim alıştırmasıdır. İnsan sayısındaki artışı çoğul özneyle anlatabiliriz.",
    ["كَثُرْنَا", "Biz çoğaldık."],
  ],
  qanita: [["لَا تَقْنِطْ", "Ümitsizliğe düşme."]],
  akhadha: [["أَخَذَ الْكِتَابَ", "Kitabı aldı."]],
  madda: [["مَدَّ يَدَهُ", "Elini uzattı."]],
  waada: [["وَعَدَنِي بِالْمُسَاعَدَةِ", "Bana yardım sözü verdi."]],
  qala: [["قُلْتُ الْحَقَّ", "Doğruyu söyledim."]],
  rama: [["رَمَى الْكُرَةَ", "Topu attı."]],
  waqa: [["وَقَاهُ مِنَ الْبَرْدِ", "Onu soğuktan korudu."]],
  tawa: [["طَوَى الْوَرَقَةَ", "Kâğıdı katladı."]],
};

const practicePassives = new Set([
  "fataha",
  "tabakha",
  "kasara",
  "hafara",
  "khatama",
  "kasaba",
  "saraqa",
  "gharasa",
  "hadama",
  "zaraa",
  "qataa",
  "sharaha",
  "sanaa",
  "shariba",
  "hafiza",
  "labisa",
]);

const generalNegatives: Record<string, string> = {
  nasara: "yardım etmez",
  darasa: "ders çalışmaz",
  qaada: "oturmaz",
  kadhaba: "yalan söylemez",
  dhahaba: "gitmez",
  najaha: "başarılı olmaz",
  sabaha: "yüzmez",
  amila: "çalışmaz, çalışmıyor",
};

function moodNote({ verb, category, voice, person, gender, number }: Form) {
  if (category === "ismTasgir")
    return "نُصَيْرُونَ burada Emsile’nin müzekker sâlim çoğul kalıbını gösterir. Bu eki her kavram adına genelleme. “Küçük yardımlar” için tablodaki نُصَيْرَاتٌ biçimine bak.";
  if (category === "ismTafdil")
    return "Başında ال bulunan ism-i tafdîl sayı ve cinsiyette isme uyar. Yalın karşılaştırmada ise أَفْعَلُ tekil müzekker kalır. هُمَا أَنْصَرُ مِنِّي “O ikisi benden daha çok yardım eder.”";
  if (
    !["nefyIstikbal", "tekidNefyIstikbal", "nehyGaib", "nehyHazir"].includes(
      category,
    )
  )
    return;
  const first = (id: string) => group(id, voice, verb).items[0];
  const report = first("nefyIstikbal");
  const future = first("tekidNefyIstikbal");
  const prohibition = first("nehyGaib");
  const general = voice === "malum" && generalNegatives[verb];
  const reading = general
    ? "“" + general + "”"
    : "“" + first("nefyHal").meaning + "”";
  const common =
    person === "second" && gender === "feminine" && number === "plural"
      ? group("nefyIstikbal", voice, verb).items.find(
          (f) =>
            f.person === person && f.gender === gender && f.number === number,
        )
      : undefined;
  return (
    `Haber verirken لَا ile zaman bağlama göre değişir. ${report.arabic} için ${reading} okuması da mümkündür. Son harekeye dikkat et. ${prohibition.arabic} ise nehiydir. ${future.arabic} geleceği olumsuzlar. “${report.meaning}” çevirisi yeterlidir. “Kesinlikle” dersin vurgu tercihidir.` +
    (common
      ? ` Müennes çoğulda ${common.arabic} hem haber hem yasak olabilir. Anlamı bağlam belirler.`
      : "")
  );
}

export function VerbContext({ form, verb }: { form: Form; verb: CatalogVerb }) {
  const [sample, note, ...others] = usage[verb.id];
  const passive = form.voice === "mechul";
  const shared =
    passive &&
    ["emrGaib", "emrHazir", "nehyGaib", "nehyHazir"].includes(form.category);
  const practice = passive && practicePassives.has(verb.id);
  const mood = moodNote(form);
  if (form.category === "ismTasgir" || form.category === "ismTafdil")
    return (
      <details className="card verbContext">
        <summary>Kalıp ve kullanım</summary>
        <p>
          <StudyText>{mood!}</StudyText>
        </p>
      </details>
    );
  return (
    <>
      {shared && (
        <p className="coverageHint">
          “Ben” ve “biz” mütekellimdir. Aynı birinci şahıs biçimleri, her iki
          tablodan da çalışılabilsin diye gâib ve hâzır başlıklarında ortak
          gösterilir.{" "}
          {form.category.startsWith("emr")
            ? "Emir lâmı burada istek bildirir."
            : "Nehiy burada bir işin yapılmaması isteğini bildirir."}
        </p>
      )}
      <details className="card verbContext" key={verb.id}>
        <summary>Cümlede kullanımı · {verbSense(verb)}</summary>
        <div className="guideRows">
          {[sample, ...others].map(([ar, tr]) => (
            <div key={ar}>
              <bdi dir="rtl" lang="ar">
                {ar}
              </bdi>
              {tr}
            </div>
          ))}
        </div>
        {note && (
          <p>
            <StudyText>{note}</StudyText>
          </p>
        )}
        {practice && (
          <p>
            Burada birinci ve ikinci şahıslar çekim alıştırmasıdır. Müzekker ve
            müennes, eşya adlarının da dil bilgisi cinsiyetini gösterir.
          </p>
        )}
        {passive && ["shariba", "labisa"].includes(verb.id) && (
          <p>
            <StudyText>
              İnsan dışı çoğullarla genellikle müennes tekil kullanılır. الْقُمُصُ
              لُبِسَتْ “Gömlekler giyildi.”
            </StudyText>
          </p>
        )}
        {mood && (
          <p>
            <StudyText>{mood}</StudyText>
          </p>
        )}
      </details>
    </>
  );
}
