import { expect, test } from "@playwright/test";
import { forms, verbCatalog, type Form, type CatalogVerb } from "../app/data";

// Independent of the exported نصر slots. Each column is a separate grammatical
// person, even where two or more columns have the same Arabic surface form.
const persons = "3ms 3md 3mp 3fs 3fd 3fp 2ms 2md 2mp 2fs 2fd 2fp 1cs 1cp".split(
  " ",
);
const past = "َ َا ُوا َتْ َتَا ْنَ ْتَ ْتُمَا ْتُمْ ْتِ ْتُمَا ْتُنَّ ْتُ ْنَا".split(" ");
const indicative = "ُ َانِ ُونَ ُ َانِ ْنَ ُ َانِ ُونَ ِينَ َانِ ْنَ ُ ُ".split(" ");
const jussive = "ْ َا ُوا ْ َا ْنَ ْ َا ُوا ِي َا ْنَ ْ ْ".split(" ");
const subjunctive = jussive.map((ending) => (ending === "ْ" ? "َ" : ending));
const prefixes = "ي ي ي ت ت ي ت ت ت ت ت ت أ ن".split(" ");
const paradigm: Record<string, [string, string[]]> = {
  mazi: ["", past],
  muzari: ["", indicative],
  nefyHal: ["مَا ", indicative],
  nefyIstikbal: ["لَا ", indicative],
  tekidNefyIstikbal: ["لَنْ ", subjunctive],
  cahdMutlak: ["لَمْ ", jussive],
  cahdMustagrak: ["لَمَّا ", jussive],
  emrGaib: ["لِ", jussive],
  emrHazir: ["لِ", jussive],
  nehyGaib: ["لَا ", jussive],
  nehyHazir: ["لَا ", jussive],
};
const special: Record<string, [string, string]> = {
  akhadha: ["أَخَذ", "أْخُذ"],
  madda: ["مَدّ", "مُدّ"],
  waada: ["وَعَد", "عِد"],
  qala: ["قَال", "قُول"],
  rama: ["رَم", "رْم"],
  waqa: ["وَق", "ق"],
  tawa: ["طَو", "طْو"],
};
const weakPast = "َى َيَا َوْا َتْ َتَا َيْنَ َيْتَ َيْتُمَا َيْتُمْ َيْتِ َيْتُمَا َيْتُنَّ َيْتُ َيْنَا".split(" ");
const weakPresent = "ِي ِيَانِ ُونَ ِي ِيَانِ ِينَ ِي ِيَانِ ُونَ ِينَ ِيَانِ ِينَ ِي ِي".split(" ");

function expectedArabic(
  v: CatalogVerb,
  category: string,
  passive: boolean,
  i: number,
) {
  const [particle, endings] = paradigm[category];
  const isPast = category === "mazi";
  if (special[v.id]) {
    let [p, m] = special[v.id];
    if (v.id === "akhadha" && !isPast && i === 12) return "آخُذُ";
    if (v.id === "madda" || v.id === "qala") {
      if (i >= 5) p = v.id === "madda" ? "مَدَد" : "قُل";
      if (i === 5 || i === 11) m = v.id === "madda" ? "مْدُد" : "قُل";
    }
    const weak = ["rama", "waqa", "tawa"].includes(v.id);
    return isPast
      ? p + (weak ? weakPast : past)[i]
      : prefixes[i] + "َ" + m + (weak ? weakPresent : indicative)[i];
  }
  const [a, b, c] = v.root.split(" ");
  const [p, m] = ["َُ", "َِ", "ََ", "َِ", "ُُ", "ِِ"][v.bab - 1];
  let body: string;
  if (isPast) body = passive ? a + "ُ" + b + "ِ" + c : a + "َ" + b + p + c;
  else {
    const prefix =
      category === "emrHazir" && !passive
        ? m === "ُ"
          ? "اُ"
          : "اِ"
        : particle + prefixes[i] + (passive ? "ُ" : "َ");
    body = prefix + a + "ْ" + b + (passive ? "َ" : m) + c;
  }
  return (body + endings[i]).replace(/([نت])ْ\1/g, "$1ّ");
}

// These are the passive senses selected for this course. Absence means
// that only the active paradigm is taught for this item.
const passiveStems: Record<string, string> = {
  nasara: "yardım edil",
  daraba: "vurul",
  fataha: "açıl",
  alima: "bilin",
  hasiba: "zannedil",
  kataba: "yazıl",
  talaba: "isten",
  taraka: "bırakıl",
  dhakara: "anıl",
  tabakha: "pişiril",
  rasama: "çizil",
  khalaqa: "yaratıl",
  harasa: "korun",
  ghasala: "yıkan",
  hamala: "taşın",
  ghafara: "bağışlan",
  arafa: "tanın",
  kasara: "kırıl",
  hafara: "kazıl",
  khatama: "mühürlen",
  aqada: "bağlan",
  ghalaba: "yenil",
  kasaba: "kazanıl",
  saraqa: "çalın",
  gharasa: "dikil",
  kashafa: "ortaya çıkarıl",
  habasa: "hapsedil",
  qasama: "bölün",
  hadama: "yıkıl",
  manaa: "engellen",
  jamaa: "toplan",
  zaraa: "ekil",
  qataa: "kesil",
  dafaa: "itil",
  rafaa: "kaldırıl",
  sharaha: "açıklan",
  sanaa: "yapıl",
  bahatha: "araştırıl",
  sahaba: "çekil",
  baatha: "gönderil",
  shariba: "içil",
  samia: "işitil",
  fahima: "anlaşıl",
  hafiza: "ezberlen",
  labisa: "giyil",
  hamida: "övül",
};
const subjects =
  "O İkisi Onlar O İkisi Onlar Sen İkiniz Siz Sen İkiniz Siz Ben Biz".split(
    " ",
  );
const recipients =
  "Ona İkisine Onlara Ona İkisine Onlara Sana İkinize Size Sana İkinize Size Bana Bize".split(
    " ",
  );
const personSuffix = [0, 0, 1, 0, 0, 1, 2, 3, 3, 2, 3, 3, 4, 5];
const high: Record<string, string> = {
  a: "ı",
  ı: "ı",
  e: "i",
  i: "i",
  o: "u",
  u: "u",
  ö: "ü",
  ü: "ü",
};
function attach(stem: string, suffix: string) {
  let result = stem;
  for (const letter of suffix) {
    const last = result.match(/[aeıioöuü]/g)?.at(-1) ?? "e";
    const chars: Record<string, string> = {
      A: "eiöü".includes(last) ? "e" : "a",
      I: high[last],
      D: /[çfhkpsşt]$/.test(result) ? "t" : "d",
    };
    result += chars[letter] ?? letter;
  }
  return result;
}
function expectedTurkish(
  v: CatalogVerb,
  c: string,
  passive: boolean,
  i: number,
) {
  const impersonal = passive && v.id === "nasara";
  const j = impersonal ? 0 : personSuffix[i];
  let subject = (impersonal ? recipients : subjects)[i];
  let stem = passive ? passiveStems[v.id] : v.meaning.slice(0, -3);
  const softened = stem.replace(/(gi|e)t$/, "$1d");
  let suffix: string;
  if (c === "mazi" || c.startsWith("cahd")) {
    if (c === "cahdMustagrak") subject += " henüz";
    suffix =
      (c === "mazi" ? "" : "mA") + "DI" + ["", "lAr", "n", "nIz", "m", "k"][j];
  } else if (c === "muzari" || c === "nefyHal") {
    if (c === "nefyHal") stem += "m";
    else stem = softened.replace(/[ae]$/, "");
    suffix =
      (/[ıiuü]$/.test(stem) ? "yor" : "Iyor") +
      ["", "lar", "sun", "sunuz", "um", "uz"][j];
  } else if (c.endsWith("Istikbal")) {
    if (c === "tekidNefyIstikbal") subject += " kesinlikle";
    suffix = "mAyAcA" + ["k", "klAr", "ksIn", "ksInIz", "ğIm", "ğIz"][j];
  } else {
    const negative = c.startsWith("nehy");
    if (negative) stem = attach(stem, "mA");
    const buffer = /[aeıioöuü]$/.test(stem) ? "y" : "";
    if (!negative && j >= 3) stem = softened;
    suffix = [
      "sIn",
      "sInlAr",
      "",
      buffer + "In",
      buffer + "AyIm",
      buffer + "AlIm",
    ][j];
  }
  return subject + " " + attach(stem, suffix) + ".";
}

// Reference inventory by grammatical slot. Broken plurals get their own
// entries rather than being inferred from the sound plural ending.
const nominal: Record<string, [string, string]> = {
  masdar: ["cs cd cp", "نَصْرًا نَصْرَانِ نَصَرَاتٌ"],
  ismFail: [
    "ms md mp mb mb mb fs fd fp fb",
    "نَاصِرٌ نَاصِرَانِ نَاصِرُونَ نُصَّارٌ نُصَّرٌ نَصَرَةٌ نَاصِرَةٌ نَاصِرَتَانِ نَاصِرَاتٌ نَوَاصِرُ",
  ],
  ismMeful: [
    "ms md mp fs fd fp cb cb",
    "مَنْصُورٌ مَنْصُورَانِ مَنْصُورُونَ مَنْصُورَةٌ مَنْصُورَتَانِ مَنْصُورَاتٌ مَنَاصِيرُ مَنَاصِرُ",
  ],
  ismZamanMekan: ["cs cd cb", "مَنْصَرٌ مَنْصَرَانِ مَنَاصِرُ"],
  ismAlet: ["cs cd cb", "مِنْصَرٌ مِنْصَرَانِ مَنَاصِرُ"],
  masdarMerre: ["cs cd cp", "نَصْرَةً نَصْرَتَيْنِ نَصَرَاتٌ"],
  masdarNev: ["cs cd cp", "نِصْرَةً نِصْرَتَيْنِ نِصْرَاتٌ"],
  ismTasgir: ["ms md mp fs fd fp", "نُصَيْرٌ نُصَيْرَانِ نُصَيْرُونَ نُصَيْرَةٌ نُصَيْرَتَانِ نُصَيْرَاتٌ"],
  ismMensub: ["ms md mp fs fd fp", "نَصْرِيٌّ نَصْرِيَّانِ نَصْرِيُّونَ نَصْرِيَّةٌ نَصْرِيَّتَانِ نَصْرِيَّاتٌ"],
  mubalagaIsmFail: [
    "ms md mp fs fd fp",
    "نَصَّارٌ نَصَّارَانِ نَصَّارُونَ نَصَّارَةٌ نَصَّارَتَانِ نَصَّارَاتٌ",
  ],
  ismTafdil: [
    "ms md mp mb fs fd fp fb",
    "أَنْصَرُ أَنْصَرَانِ أَنْصَرُونَ أَنَاصِرُ نُصْرَى نُصْرَيَانِ نُصْرَيَاتٌ نُصَرُ",
  ],
};
// Number and semantic anchors for the teaching glosses, independent of
// word order. These checks do not establish lexical attestation.
const nominalSense: Record<string, RegExp> = {
  masdar: /^yardım|^iki yardım/,
  ismFail: /^yardım eden/,
  ismMeful: /^yardım edilen/,
  ismZamanMekan: /zaman.*yer/,
  ismAlet: /alet/,
  masdarMerre: /kez/,
  masdarNev: /biçim/,
  ismTasgir: /küçük/,
  ismMensub: /ilgili/,
  mubalagaIsmFail: /^çok yardım eden/,
  ismTafdil: /^daha çok yardım eden/,
};

function nominalGlossMatches(f: Form) {
  const text = f.meaning.toLocaleLowerCase("tr");
  const dual = /(^| )iki /.test(text);
  const plural = /lar|ler|birkaç/.test(text);
  return (
    text.includes("yardım") &&
    nominalSense[f.category]?.test(text) &&
    dual === (f.number === "dual") &&
    plural === (f.number === "plural")
  );
}
const exclamations: Record<string, [string, string, string]> = {
  fiilTaaccubEvvel: [
    "مَا أَنْصَرَ",
    "هُ هُمَا هُمْ هَا هُمَا هُنَّ كَ كُمَا كُمْ كِ كُمَا كُنَّ نِي نَا",
    "ne çok",
  ],
  fiilTaaccubSani: [
    "أَنْصِرْ ",
    "بِهِ بِهِمَا بِهِمْ بِهَا بِهِمَا بِهِنَّ بِكَ بِكُمَا بِكُمْ بِكِ بِكُمَا بِكُنَّ بِي بِنَا",
    "ne kadar da çok",
  ],
};
const personCode: Record<string, string> = {
  third: "3",
  second: "2",
  first: "1",
  none: "",
};
const genderCode: Record<string, string> = {
  masculine: "m",
  feminine: "f",
  common: "c",
};
const numberCode: Record<string, string> = {
  singular: "s",
  dual: "d",
  plural: "p",
};
function code(f: Form) {
  return (
    personCode[f.person] +
    genderCode[f.gender] +
    (f.broken && f.number === "plural" ? "b" : numberCode[f.number])
  );
}

test("17.609 çekimin kalıp, şahıs, çatı, kip, ek ve Türkçe karşılık denetimi", () => {
  const errors: string[] = [];
  const groups = new Map<string, Form[]>();
  for (const [id, f] of forms.entries()) {
    if (
      f.id !== id ||
      !f.label.trim() ||
      !f.meaning.trim() ||
      (f.person === "none" && !nominalGlossMatches(f)) ||
      /(^|[^\p{L}])(erkek|kadın|asla)|undefined| {2}/iu.test(f.meaning) ||
      (f.broken && f.number !== "plural")
    )
      errors.push("#" + id + " " + f.meaning);
    const key = [f.verb, f.category, f.voice].join("/");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(f);
  }
  function check(key: string, slots: string[], ar: string[], tr?: string[]) {
    const rows = groups.get(key) ?? [];
    groups.delete(key);
    if (rows.length !== slots.length)
      errors.push(key + " " + rows.length + "/" + slots.length);
    for (const [index, f] of rows.entries()) {
      if (
        code(f) !== slots[index] ||
        f.arabic !== ar[index]?.normalize("NFKC") ||
        (tr && f.meaning !== tr[index])
      ) {
        errors.push(
          [
            key,
            f.id,
            code(f),
            slots[index],
            f.arabic,
            ar[index],
            f.meaning,
            tr?.[index],
          ].join(" | "),
        );
      }
    }
  }
  for (const v of verbCatalog) {
    const categories = special[v.id]
      ? ["mazi", "muzari"]
      : Object.keys(paradigm);
    for (const category of categories) {
      for (const passive of passiveStems[v.id] ? [false, true] : [false]) {
        const person = category.endsWith("Gaib")
          ? "3"
          : category.endsWith("Hazir")
            ? "2"
            : "";
        const slots = persons.filter(
          (s) => s.startsWith(person) || (passive && s.startsWith("1")),
        );
        check(
          [v.id, category, passive ? "mechul" : "malum"].join("/"),
          slots,
          slots.map((s) =>
            expectedArabic(v, category, passive, persons.indexOf(s)),
          ),
          slots.map((s) =>
            expectedTurkish(v, category, passive, persons.indexOf(s)),
          ),
        );
      }
    }
  }
  for (const [category, [pattern, ar]] of Object.entries(nominal)) {
    check(
      "nasara/" + category + (category === "ismMeful" ? "/mechul" : "/malum"),
      pattern.split(" "),
      ar.split(" "),
    );
  }
  for (const [category, [base, suffixes, emphasis]] of Object.entries(
    exclamations,
  )) {
    check(
      "nasara/" + category + "/malum",
      persons,
      suffixes.split(" ").map((suffix) => base + suffix),
      subjects.map((subject, i) =>
        [
          subject,
          emphasis,
          "yardım",
          ["etti!", "ettiler!", "ettin!", "ettiniz!", "ettim!", "ettik!"][
            personSuffix[i]
          ],
        ].join(" "),
      ),
    );
  }
  expect(forms).toHaveLength(17609);
  expect(verbCatalog).toHaveLength(100);
  expect([...groups.keys()]).toEqual([]);
  expect(errors.slice(0, 20), errors.length + " hata").toEqual([]);
});
