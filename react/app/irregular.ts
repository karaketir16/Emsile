import data from "../forms.json";

type Slot = (typeof data.forms)[number];
type Example = {
  id: string;
  kind: string;
  root: string;
  bab: 1 | 2;
  meaning: string;
  explanation: string;
  turkishPast: string;
  turkishPresent: string;
  pastStem: string;
  pastBeforeConsonant?: string;
  presentStem: string;
  presentBeforeNun?: string;
  finalYa?: boolean;
};

// The roots and classes follow Binâ 57–61. Stems exclude the personal
// prefix and ending. Keep the examples in this order for saved review cards.
const examples: Example[] = [
  {
    id: "akhadha",
    kind: "Mehmûz",
    root: "أ خ ذ",
    bab: 1,
    meaning: "almak",
    explanation:
      "İlk kök harfi hemzedir. Muzâride ‘ben’ ön ekiyle iki hemze yan yana gelir. أَأْخُذُ biçimindeki ikinci hemze elife dönüşür ve kelime آخُذُ okunur.",
    turkishPast: "aldı",
    turkishPresent: "alıyor",
    pastStem: "أَخَذ",
    presentStem: "أْخُذ",
  },
  {
    id: "madda",
    kind: "Muzâaf",
    root: "م د د",
    bab: 1,
    meaning: "uzatmak",
    explanation:
      "مَدَدَ biçimindeki iki dâl idgamla birleşir ve مَدَّ olur. مَدَدْتُ ve يَمْدُدْنَ çekimlerinde şahıs eki son dâli sâkin kılar ve idgam çözülür.",
    turkishPast: "uzattı",
    turkishPresent: "uzatıyor",
    pastStem: "مَدّ",
    pastBeforeConsonant: "مَدَد",
    presentStem: "مُدّ",
    presentBeforeNun: "مْدُد",
  },
  {
    id: "waada",
    kind: "Misâl",
    root: "و ع د",
    bab: 2,
    meaning: "söz vermek",
    explanation:
      "İlk kök harfi vâvdır. وَعَدَ fiilinin muzârisinde vâv düşer. يَعِدُ ve أَعِدُ biçimlerinde kökten yalnızca ayn ve dâl kalır.",
    turkishPast: "söz verdi",
    turkishPresent: "söz veriyor",
    pastStem: "وَعَد",
    presentStem: "عِد",
  },
  {
    id: "qala",
    kind: "Ecvef",
    root: "ق و ل",
    bab: 1,
    meaning: "demek",
    explanation:
      "Ortadaki vâv, قَالَ biçiminde elife dönüşür. قُلْتُ biçiminde uzun ünlü düşer. Muzâride يَقُولُ ile يَقُلْنَ biçimlerini karşılaştır.",
    turkishPast: "dedi",
    turkishPresent: "diyor",
    pastStem: "قَال",
    pastBeforeConsonant: "قُل",
    presentStem: "قُول",
    presentBeforeNun: "قُل",
  },
  {
    id: "rama",
    kind: "Nâkıs",
    root: "ر م ي",
    bab: 2,
    meaning: "atmak",
    explanation:
      "Son kök harfi yâdır. رَمَى biçiminde elif-i maksûre olarak yazılır. رَمَيْتُ biçiminde yâ geri gelir. يَرْمُونَ biçiminde çoğul vâvından önce düşer.",
    turkishPast: "attı",
    turkishPresent: "atıyor",
    pastStem: "رَم",
    presentStem: "رْم",
    finalYa: true,
  },
  {
    id: "waqa",
    kind: "Lefîf-i mefrûk",
    root: "و ق ي",
    bab: 2,
    meaning: "korumak",
    explanation:
      "İlk ve son kök harfleri illetlidir. وَقَى fiilinde baştaki vâv muzâride düşer. يَقِي biçiminde sondaki yâ kalır, يَقُونَ biçiminde o da düşer.",
    turkishPast: "korudu",
    turkishPresent: "koruyor",
    pastStem: "وَق",
    presentStem: "ق",
    finalYa: true,
  },
  {
    id: "tawa",
    kind: "Lefîf-i makrûn",
    root: "ط و ي",
    bab: 2,
    meaning: "katlamak",
    explanation:
      "İki illet harfi yan yanadır. طَوَى fiilindeki vâv, طَوَيْتُ ve يَطْوِي biçimlerinde korunur. يَطْوُونَ biçiminde ilk vâv köke, ikincisi çoğul ekine aittir.",
    turkishPast: "katladı",
    turkishPresent: "katlıyor",
    pastStem: "طَو",
    presentStem: "طْو",
    finalYa: true,
  },
];

// All seven examples share the existing fourteen active slots in each tense.
const slots = data.forms
  .filter(
    (f) =>
      f.voice === "malum" && (f.category === "mazi" || f.category === "muzari"),
  )
  .map((slot) => {
    const past = slot.category === "mazi";
    const [prefix, ending] = slot.arabic.split(past ? "نَصَر" : "نْصُر");
    if (ending === undefined)
      throw new Error("Tanımsız şahıs kalıbı: " + slot.arabic);
    return { slot, past, prefix, ending };
  });

function finalYaEnding(slot: Slot, past: boolean, ending: string) {
  if (past) {
    if (ending.startsWith("ْ")) return "َي" + ending;
    if (slot.gender === "feminine") return ending;
    if (slot.number === "plural") return "َوْا";
    return slot.number === "dual" ? "َيَا" : "َى";
  }
  if (slot.number === "dual") return "ِيَانِ";
  if (slot.number === "plural" && slot.gender === "masculine") return "ُونَ";
  if (
    slot.gender === "feminine" &&
    (slot.number === "plural" || slot.person === "second")
  )
    return "ِينَ";
  return "ِي";
}

function arabic(
  verb: Example,
  { slot, past, prefix, ending }: (typeof slots)[number],
) {
  const closed = ending.startsWith("ْ");
  const pastStem = closed
    ? (verb.pastBeforeConsonant ?? verb.pastStem)
    : verb.pastStem;
  const presentStem = closed
    ? (verb.presentBeforeNun ?? verb.presentStem)
    : verb.presentStem;
  const stem = past ? pastStem : presentStem;
  const suffix = verb.finalYa ? finalYaEnding(slot, past, ending) : ending;
  return (prefix + stem + suffix).replace("أَأْ", "آ").normalize("NFKC");
}

function turkish(verb: Example, slot: Slot) {
  const singular = slot.number === "singular";
  if (slot.category === "muzari") {
    if (slot.person === "first")
      return verb.turkishPresent + (singular ? "um" : "uz");
    if (slot.person === "second")
      return verb.turkishPresent + (singular ? "sun" : "sunuz");
    return verb.turkishPresent + (slot.number === "plural" ? "lar" : "");
  }
  const past = verb.turkishPast;
  if (slot.person === "first") return past + (singular ? "m" : "k");
  if (slot.person === "second")
    return past + (singular ? "n" : "n" + past.slice(-1) + "z");
  if (slot.number === "plural")
    return past + (past.endsWith("i") ? "ler" : "lar");
  return past;
}

export const irregularForms: (Slot & { verb: string })[] = examples.flatMap(
  (verb) =>
    slots.map((paradigm) => {
      const { slot } = paradigm;
      const subject = slot.label
        .replace("O ikisi", "İkisi")
        .replace("Siz ikiniz", "İkiniz")
        .replace("(er.)", "(erkek)")
        .replace("(kad.)", "(kadın)");
      return {
        ...slot,
        verb: verb.id,
        arabic: arabic(verb, paradigm),
        meaning: subject + " " + turkish(verb, slot) + ".",
      };
    }),
);

export const irregularVerbs = examples.map(
  ({ id, kind, root, bab, meaning, explanation }) => {
    const lemma = (category: string) =>
      irregularForms.find(
        (f) =>
          f.verb === id &&
          f.category === category &&
          f.person === "third" &&
          f.gender === "masculine" &&
          f.number === "singular",
      )!.arabic;
    return {
      id,
      kind,
      root,
      bab,
      meaning,
      explanation,
      past: lemma("mazi"),
      present: lemma("muzari"),
      patternPast: "فَعَلَ",
      patternPresent: bab === 1 ? "يَفْعُلُ" : "يَفْعِلُ",
      passage: 2 * bab + 1,
    };
  },
);
