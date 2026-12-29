import { group, tableRoute, verbCatalog, type CatalogVerb } from "./data";

export const ruleNames = {
  ilal: "İ‘lâl",
  idgam: "İdğam",
  ibdal: "İbdâl",
  hazif: "Hazif",
  kalip: "Kalıba yerleştirme",
};
export type Rule = keyof typeof ruleNames;
export const variants = {
  mazi: "Mâzi",
  muzari: "Muzâri",
  ben: "Muzâri · Ben",
  iftial: "İftiâl · Mâzi",
};
type Variant = keyof typeof variants;
type Change = {
  rule: Rule;
  name: string;
  // Zero-based Arabic letters, in reading order. Marks belong to their letter.
  from: number[];
  to: number[];
  result: string;
  why: string;
};
type Question = { prompt: string; choices: [string, string, string] };
type Special = { changes: Change[]; question: Question; meaning?: string };
export type LabCase = {
  id: string;
  verb: CatalogVerb;
  variant: Variant;
  pattern: string;
  base: string;
  final: string;
  meaning: string;
  table?: string;
  changes: Change[];
  rule: Rule;
  question: Question;
};

const finalAlif = (result: string): Change => ({
  rule: "ilal",
  name: "Kalb",
  from: [2],
  to: [2],
  result,
  why: "Sondaki hareketli yâdan önce fetha bulunur. Yâ elife dönüşür. Bu üç harfli fiilde elifin aslı yâ olduğu için ى yazılır ve uzun â okunur.",
});
const quietYa = (result: string): Change => {
  const finalIndex = result.replace(/\p{M}/gu, "").length - 1;
  return {
    rule: "ilal",
    name: "Teskîn",
    from: [finalIndex],
    to: [finalIndex],
    result,
    why: "Son yâ üzerindeki dammeyi söylemek ağır gelir. Yâ kalır, damme okunmaz. Merfû muzâride ref alâmeti bu yâ üzerinde takdir edilir.",
  };
};
const dropWaw = (result: string): Change => ({
  rule: "hazif",
  name: "Vâvın düşmesi",
  from: [1],
  to: [],
  result,
  why: "Bu misalde sâkin vâv, fethalı muzâri harfi ile ikinci kök harfinin kesresi arasında kalır ve düşer. Baştaki يَ muzâri ön ekidir.",
});
const mergeDal: Change = {
  rule: "idgam",
  name: "İki dâlın birleşmesi",
  from: [1, 2],
  to: [1],
  result: "مَدَّ",
  why: "Sâkin dâl, ardından gelen hareketli dâlla birleşir. Şedde iki kök harfini birlikte gösterir. مَدَدْتُ biçiminde iki dâlı ayrı ayrı görebilirsin.",
};
const specials: Partial<Record<string, Special>> = {
  "qala/mazi": {
    changes: [
      {
        rule: "ilal",
        name: "Kalb",
        from: [1],
        to: [1],
        result: "قَالَ",
        why: "Vâv hareketlidir. Önceki kāf fethalı olduğu için vâv elife dönüşür. Uzun â sesi böyle oluşur. Ortadaki kök harfini يَقُولُ biçiminde görebilirsin.",
      },
    ],
    question: {
      prompt: "Ortadaki hareketli vâv bu mâzide neye dönüşür?",
      choices: ["Elife", "Yâya", "Hemzeye"],
    },
  },
  "qala/muzari": {
    changes: [
      {
        rule: "ilal",
        name: "Nakil",
        from: [1, 2],
        to: [1, 2],
        result: "يَقُولُ",
        why: "Vâvın dammesi önceki sâkin kāfa geçer. Vâv sâkin kalır ve kāfın dammesini uzatır. Böylece uzun û okunur.",
      },
    ],
    question: {
      prompt: "Vâvın dammesi hangi harfe geçer?",
      choices: ["Kāfa", "Muzâri yâsına", "Lâma"],
    },
  },
  "madda/mazi": {
    changes: [
      {
        rule: "idgam",
        name: "Birleşmeye hazırlık",
        from: [1],
        to: [1],
        result: "مَدْدَ",
        why: "İki dâl da hareketli. Mîm zaten fethalı olduğu için ilk dâlın fethası kaldırılır. İlk dâl sâkin olur.",
      },
      mergeDal,
    ],
    question: {
      prompt: "İdğam için ilk dâlda ne değişir?",
      choices: ["Fethası kalkar", "Kesre alır", "Kökten çıkar"],
    },
  },
  "madda/muzari": {
    changes: [
      {
        rule: "idgam",
        name: "Hareke nakli",
        from: [1, 2],
        to: [1, 2],
        result: "يَمُدْدُ",
        why: "Mîm sâkindir. İlk dâlın dammesi mîme taşınır. Artık ilk dâl sâkin, ikinci dâl hareketlidir.",
      },
      {
        ...mergeDal,
        from: [2, 3],
        to: [2],
        result: "يَمُدُّ",
        why: "İlk dâl ikinciye katılır. İki dâlın yerinde şeddeli bir dâl görürsün. Sondaki damme ikinci dâlın harekesidir.",
      },
    ],
    question: {
      prompt: "İki dâl birleşmeden önce ilk dâlın dammesi nereye taşınır?",
      choices: ["Mîme", "Yâya", "İkinci dâla"],
    },
  },
  "waada/muzari": {
    changes: [dropWaw("يَعِدُ")],
    question: {
      prompt: "Muzâri yapılırken hangi kök harfi düşer?",
      choices: ["Vâv", "Ayn", "Dâl"],
    },
  },
  "rama/mazi": {
    changes: [finalAlif("رَمَى")],
    question: {
      prompt: "Sondaki yâ mâzide nasıl yazılır?",
      choices: ["Elif-i maksûre ile", "Hemze ile", "Şeddeli yâ ile"],
    },
  },
  "rama/muzari": {
    changes: [quietYa("يَرْمِي")],
    question: {
      prompt: "Merfû muzâride son yânın dammesine ne olur?",
      choices: ["Yâ üzerinde takdir edilir", "Mîme taşınır", "Fethaya dönüşür"],
    },
  },
  "waqa/mazi": {
    changes: [finalAlif("وَقَى")],
    question: {
      prompt: "Bu mâzide hangi illet harfi elife dönüşür?",
      choices: ["Sondaki yâ", "Baştaki vâv", "Her ikisi"],
    },
  },
  "waqa/muzari": {
    changes: [
      {
        ...dropWaw("يَقِيُ"),
        why: "İlk kök harfi vâvdır. Bu fiilde fethalı muzâri yâsı ile kāfın kesresi arasında kalan vâv düşer. Sondaki yâ ise üçüncü kök harfidir.",
      },
      quietYa("يَقِي"),
    ],
    question: {
      prompt: "Bu muzâride iki illet harfinden hangisi düşer?",
      choices: ["İlk kök harfi vâv", "Son kök harfi yâ", "İki illet harfi de"],
    },
  },
  "tawa/mazi": {
    changes: [
      {
        ...finalAlif("طَوَى"),
        why: "Yan yana iki illet harfi var. Ortadaki vâv korunur. Fethalı vâvdan sonraki hareketli yâ elife dönüşür ve ى yazılır.",
      },
    ],
    question: {
      prompt: "Mâzide hangi harf aslıyla kalır?",
      choices: ["Ortadaki vâv", "Sondaki yâ", "Her iki illet harfi"],
    },
  },
  "tawa/muzari": {
    changes: [quietYa("يَطْوِي")],
    question: {
      prompt:
        "Sondaki yâ üzerindeki damme takdir edilince vâvın harekesi ne olur?",
      choices: ["Kesre olarak kalır", "Dammeye dönüşür", "Fethaya dönüşür"],
    },
  },
  "akhadha/ben": {
    changes: [
      {
        rule: "ibdal",
        name: "İki hemze",
        from: [0, 1],
        to: [0],
        result: "آخُذُ",
        why: "İlk hemze birinci tekil şahsı, ikinci hemze ilk kök harfini gösterir. Fethalı hemzeden sonraki sâkin hemze elife dönüşür. İkisi آ ile yazılır.",
      },
    ],
    question: {
      prompt: "Hangi hemze elife dönüşür?",
      choices: ["İkinci, sâkin hemze", "İlk, fethalı hemze", "Her ikisi"],
    },
  },
  "sabara/iftial": {
    meaning: "O sabır gösterdi.",
    changes: [
      {
        rule: "ibdal",
        name: "Tânın tı harfine dönüşmesi",
        from: [2],
        to: [2],
        result: "اِصْطَبَرَ",
        why: "İftiâl kalıbının ت harfi ص harfinden sonra ط olur. Değişen harf kalıba aittir. Kök ص ب ر olarak kalır.",
      },
    ],
    question: {
      prompt: "Sâddan sonra iftiâl kalıbının tâsı hangi harfe dönüşür?",
      choices: ["ط", "د", "ذ"],
    },
  },
  "waada/iftial": {
    meaning: "O, biriyle sözleşti.",
    changes: [
      {
        rule: "ibdal",
        name: "Vâvın tâya dönüşmesi",
        from: [1],
        to: [1],
        result: "اِتْتَعَدَ",
        why: "İftiâl kalıbında ilk kök harfi olan vâv tâya dönüşür. Onun ardından gelen ikinci tâ kalıbın ek harfidir.",
      },
      {
        rule: "idgam",
        name: "İki tânın birleşmesi",
        from: [1, 2],
        to: [1],
        result: "اِتَّعَدَ",
        why: "İlk tâ sâkin, ikincisi hareketlidir. İdğamla birleşen iki tâ şeddeyle gösterilir.",
      },
    ],
    question: {
      prompt: "İdğamdan önce hangi değişim olur?",
      choices: ["Vâv tâya dönüşür", "Tâ vâva dönüşür", "Ayn düşer"],
    },
  },
};

export function fillPattern(root: string, pattern: string) {
  const radicals = root.split(" ");
  return pattern
    .replace(/[فعل]/gu, (letter) => radicals["فعل".indexOf(letter)])
    .normalize();
}
function regularQuestion(
  verb: CatalogVerb,
  pattern: string,
  base: string,
): Question {
  const vowels = ["َ", "ِ", "ُ"].filter((v) => !pattern.includes("ع" + v));
  const other = (v: string) =>
    fillPattern(verb.root, pattern.replace(/ع[َُِ]/u, "ع" + v));
  return {
    prompt: "Kökü verilen kalıba yerleştirince hangi biçim oluşur?",
    choices: [base, other(vowels[0]), other(vowels[1])],
  };
}
function build(verb: CatalogVerb, variant: Variant): LabCase {
  const id = verb.id + "/" + variant;
  const special = specials[id];
  const pattern =
    variant === "iftial"
      ? "اِفْتَعَلَ"
      : variant === "ben"
        ? "أَفْعُلُ"
        : variant === "mazi"
          ? verb.patternPast
          : verb.patternPresent;
  const base = fillPattern(verb.root, pattern);
  const changes = special?.changes ?? [];
  const category = variant === "mazi" ? "mazi" : "muzari";
  const rows = group(category, "malum", verb.id).items;
  const index =
    variant === "ben"
      ? rows.findIndex(
          (row) => row.person === "first" && row.number === "singular",
        )
      : 0;
  return {
    id,
    verb,
    variant,
    pattern,
    base,
    changes,
    rule: changes[0]?.rule ?? "kalip",
    final: changes.at(-1)?.result.normalize() ?? base,
    meaning: special?.meaning ?? rows[index].meaning,
    table:
      variant === "iftial"
        ? undefined
        : tableRoute(category, "malum", index, verb.id),
    question: special?.question ?? regularQuestion(verb, pattern, base),
  };
}
export const cases = verbCatalog.flatMap((verb) => {
  const items = [build(verb, "mazi"), build(verb, "muzari")];
  if (verb.id === "akhadha") items.push(build(verb, "ben"));
  if (verb.id === "sabara" || verb.id === "waada")
    items.push(build(verb, "iftial"));
  return items;
});
export const caseById = new Map(cases.map((c) => [c.id, c]));
export const demoIds: Record<Rule, string> = {
  ilal: "qala/mazi",
  idgam: "madda/muzari",
  ibdal: "sabara/iftial",
  hazif: "waada/muzari",
  kalip: "nasara/mazi",
};
export function labForWord(arabic: string) {
  return cases.find((item) => item.final === arabic.normalize())?.id;
}
