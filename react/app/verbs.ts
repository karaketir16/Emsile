import data from "../forms.json";
import { regularEntries } from "./regular";

type Template = (typeof data.forms)[number];
type Turkish = {
  stem: string;
  past: string;
  present: string;
  high: "ı" | "i" | "u" | "ü";
  beforeVowel?: string;
};

// Bab order and example pairs follow the corresponding passages in Metnü'l-Binâ.
function example(
  id: string,
  bab: number,
  root: string,
  meaning: string,
  patternPast: string,
  patternPresent: string,
  active?: Turkish,
  passive?: Turkish,
) {
  const [first, middle, last] = root.split(" ");
  const radicals: Record<string, string> = { ف: first, ع: middle, ل: last };
  function applyPattern(pattern: string) {
    return pattern.replace(/[فعل]/g, (letter) => radicals[letter]);
  }
  return {
    id,
    bab,
    root,
    meaning,
    patternPast,
    patternPresent,
    past: applyPattern(patternPast),
    present: applyPattern(patternPresent),
    passage: 2 * bab + 1,
    active,
    passive,
  };
}

// These positions are part of saved exercise and review IDs. Append new examples at the end.
export const verbs = [
  example("nasara", 1, "ن ص ر", "yardım etmek", "فَعَلَ", "يَفْعُلُ"),
  example(
    "daraba",
    2,
    "ض ر ب",
    "vurmak",
    "فَعَلَ",
    "يَفْعِلُ",
    { stem: "vur", past: "vurdu", present: "vuruyor", high: "u" },
    { stem: "vurul", past: "vuruldu", present: "vuruluyor", high: "u" },
  ),
  example(
    "fataha",
    3,
    "ف ت ح",
    "açmak",
    "فَعَلَ",
    "يَفْعَلُ",
    { stem: "aç", past: "açtı", present: "açıyor", high: "ı" },
    { stem: "açıl", past: "açıldı", present: "açılıyor", high: "ı" },
  ),
  example(
    "alima",
    4,
    "ع ل م",
    "bilmek",
    "فَعِلَ",
    "يَفْعَلُ",
    { stem: "bil", past: "bildi", present: "biliyor", high: "i" },
    { stem: "bilin", past: "bilindi", present: "biliniyor", high: "i" },
  ),
  example("hasuna", 5, "ح س ن", "güzel olmak", "فَعُلَ", "يَفْعُلُ", {
    stem: "güzel ol",
    past: "güzel oldu",
    present: "güzel oluyor",
    high: "u",
  }),
  example(
    "hasiba",
    6,
    "ح س ب",
    "zannetmek",
    "فَعِلَ",
    "يَفْعِلُ",
    {
      stem: "zannet",
      beforeVowel: "zanned",
      past: "zannetti",
      present: "zannediyor",
      high: "i",
    },
    {
      stem: "zannedil",
      past: "zannedildi",
      present: "zannediliyor",
      high: "i",
    },
  ),
];

type Verb = (typeof verbs)[number];

// Reuse the original paradigm's slots, particles and inflectional endings.
// Reuse only the sound triliteral verb categories across the six patterns.
const regular = new Set([
  "mazi",
  "muzari",
  "nefyHal",
  "nefyIstikbal",
  "tekidNefyIstikbal",
  "cahdMutlak",
  "cahdMustagrak",
  "emrGaib",
  "emrHazir",
  "nehyGaib",
  "nehyHazir",
]);

const paradigm = data.forms
  .filter((form) => regular.has(form.category))
  .map((form) => {
    const passive = form.voice === "mechul";
    const past = form.category === "mazi";
    const imperative = form.category === "emrHazir" && !passive;
    let stem = passive ? "نْصَر" : "نْصُر";
    if (past) stem = passive ? "نُصِر" : "نَصَر";
    if (imperative) stem = "اُنْصُر";
    const [prefix, suffix] = form.arabic.split(stem);
    if (suffix === undefined)
      throw new Error("Bilinmeyen çekim kalıbı: " + form.arabic);
    return {
      form,
      passive,
      past,
      imperative,
      prefix: prefix.replace(/^لا /, "لَا "),
      suffix,
    };
  });

function arabic(verb: Verb, slot: (typeof paradigm)[number]) {
  const [first, middle, last] = verb.root.split(" ");
  // Remove the indicative ending and the third-person prefix before adding the slot's affixes.
  let stem = verb.present.slice(2, -1);
  if (slot.past) {
    stem = slot.passive
      ? first + "ُ" + middle + "ِ" + last
      : verb.past.slice(0, -1);
  } else if (slot.passive) {
    stem = first + "ْ" + middle + "َ" + last;
  } else if (slot.imperative) {
    stem = (verb.patternPresent === "يَفْعُلُ" ? "اُ" : "اِ") + stem;
  }
  // Merge identical radicals at the suffix boundary (حَسُنَّا، سَكَتُّ).
  return (slot.prefix + stem + slot.suffix)
    .replace("نْن", "نّ")
    .replace("تْت", "تّ")
    .normalize("NFKC");
}

function conjugate(word: Turkish, form: Template) {
  const { person, number, category } = form;
  const singular = number === "singular";
  const { stem, high } = word;
  const front = high === "i" || high === "ü";
  const low = front ? "e" : "a";
  const unrounded = front ? "i" : "ı";
  const negative = stem + "m" + low;
  const thirdPlural = person === "third" && number === "plural";

  switch (category) {
    case "mazi":
    case "cahdMutlak":
    case "cahdMustagrak": {
      const base = category === "mazi" ? word.past : negative + "d" + unrounded;
      const past = category === "cahdMustagrak" ? "henüz " + base : base;
      if (person === "first") return past + (singular ? "m" : "k");
      if (person === "second")
        return past + (singular ? "n" : "n" + past.slice(-1) + "z");
      return past + (thirdPlural ? "l" + low + "r" : "");
    }
    case "muzari":
    case "nefyHal": {
      const present =
        category === "muzari" ? word.present : stem + "m" + high + "yor";
      if (person === "first") return present + (singular ? "um" : "uz");
      if (person === "second") return present + (singular ? "sun" : "sunuz");
      return present + (thirdPlural ? "lar" : "");
    }
    case "nefyIstikbal":
    case "tekidNefyIstikbal": {
      const prefix = category === "tekidNefyIstikbal" ? "kesinlikle " : "";
      const future = prefix + negative + "y" + low + "c" + low;
      if (person === "first")
        return future + "ğ" + unrounded + (singular ? "m" : "z");
      if (person === "second")
        return (
          future + "ks" + unrounded + "n" + (singular ? "" : unrounded + "z")
        );
      return future + "k" + (thirdPlural ? "l" + low + "r" : "");
    }
    case "emrHazir":
    case "emrGaib":
    case "nehyHazir":
    case "nehyGaib": {
      const forbid = category.startsWith("nehy");
      const command = forbid ? negative : stem;
      const beforeVowel = forbid ? negative + "y" : (word.beforeVowel ?? stem);
      const vowel = forbid ? unrounded : high;
      if (person === "first")
        return (
          beforeVowel +
          low +
          (singular ? "y" + unrounded + "m" : "l" + unrounded + "m")
        );
      if (person === "second")
        return singular ? command : beforeVowel + vowel + "n";
      return command + "s" + vowel + "n" + (thirdPlural ? "l" + low + "r" : "");
    }
    default:
      throw new Error("Bilinmeyen fiil grubu: " + category);
  }
}

// Grammatical gender belongs to the Arabic slot, not the Turkish pronoun.
export function subjectFor({ person, number }: Template) {
  if (person === "first") return number === "singular" ? "Ben" : "Biz";
  if (person === "second")
    return number === "singular" ? "Sen" : number === "dual" ? "İkiniz" : "Siz";
  return number === "singular" ? "O" : number === "dual" ? "İkisi" : "Onlar";
}

function generateForms(examples: Verb[]): (Template & { verb: string })[] {
  const forms: (Template & { verb: string })[] = [];
  for (const verb of examples) {
    for (const slot of paradigm) {
      const gloss = slot.passive ? verb.passive : verb.active;
      if (!gloss) continue;
      forms.push({
        ...slot.form,
        verb: verb.id,
        arabic: arabic(verb, slot),
        meaning:
          subjectFor(slot.form) + " " + conjugate(gloss, slot.form) + ".",
      });
    }
  }
  return forms;
}

const nounGlosses: Record<string, [string, string, string]> = {
  masdar: ["Yardım etmek.", "İki yardım.", "Yardımlar."],
  ismFail: ["Yardım eden kişi.", "Yardım eden iki kişi.", "Yardım edenler."],
  ismMeful: [
    "Yardım edilen kişi.",
    "Yardım edilen iki kişi.",
    "Yardım edilenler.",
  ],
  masdarMerre: [
    "Bir kez yardım etmek.",
    "İki kez yardım etmek.",
    "Birkaç kez yardım etmek.",
  ],
  masdarNev: [
    "Bir biçimde yardım etmek.",
    "İki farklı biçimde yardım etmek.",
    "Yardım etme biçimleri.",
  ],
  ismTasgir: ["Küçük bir yardım.", "İki küçük yardım.", "Küçük yardımlar."],
  ismMensub: [
    "Yardımla ilgili olan.",
    "Yardımla ilgili iki şey.",
    "Yardımla ilgili olanlar.",
  ],
  mubalagaIsmFail: [
    "Çok yardım eden kişi.",
    "Çok yardım eden iki kişi.",
    "Çok yardım edenler.",
  ],
  ismTafdil: [
    "Daha çok yardım eden kişi.",
    "Daha çok yardım eden iki kişi.",
    "Daha çok yardım edenler.",
  ],
};

const help = turkish("yardım etti", "yardım ediyor");
const receiveHelp = turkish("yardım edildi", "yardım ediliyor");
const recipients: Record<string, string> = {
  O: "Ona",
  İkisi: "İkisine",
  Onlar: "Onlara",
  Sen: "Sana",
  İkiniz: "İkinize",
  Siz: "Size",
  Ben: "Bana",
  Biz: "Bize",
};

function nasaraMeaning(form: Template) {
  if (form.person === "none") {
    const index =
      form.number === "singular" ? 0 : form.number === "dual" ? 1 : 2;
    return nounGlosses[form.category]?.[index] ?? form.meaning;
  }
  const subject = subjectFor(form);
  if (form.category.startsWith("fiilTaaccub")) {
    const emphasis =
      form.category === "fiilTaaccubEvvel" ? "ne çok" : "ne kadar da çok";
    return (
      subject +
      " " +
      emphasis +
      " " +
      conjugate(help, { ...form, category: "mazi" }) +
      "!"
    );
  }
  if (form.voice === "mechul") {
    // In Turkish the recipient is dative. Bana yardım edildi / edilsin.
    const impersonal = { ...form, person: "third", number: "singular" };
    if (form.category === "emrHazir") impersonal.category = "emrGaib";
    if (form.category === "nehyHazir") impersonal.category = "nehyGaib";
    return recipients[subject] + " " + conjugate(receiveHelp, impersonal) + ".";
  }
  return subject + " " + conjugate(help, form) + ".";
}

// Keep the Flutter export intact, including the exact order of saved form IDs.
export const nasaraForms = data.forms.map((form) => ({
  ...form,
  verb: "nasara",
  arabic: form.arabic.replace(/^لا /, "لَا "),
  meaning: nasaraMeaning(form),
}));

export const extraForms = generateForms(verbs.slice(1));

function turkish(past: string, present: string): Turkish {
  // Strip -DI from the past. For verbs such as gitmek/gidiyor, the present
  // gives the softened stem for gidin. Vowel-final stems instead take -y-.
  const stem = past.slice(0, -2);
  const high = past.slice(-1);
  if (high !== "ı" && high !== "i" && high !== "u" && high !== "ü")
    throw new Error("Geçersiz geçmiş zaman: " + past);
  const beforeVowel = /[aeıioöuü]$/.test(stem)
    ? stem + "y"
    : present.slice(0, -4);
  return { stem, high, past, present, beforeVowel };
}

export const regularVerbs = regularEntries.map(
  ([id, root, bab, past, present, passive]) => {
    const pattern = verbs[bab - 1];
    const active = turkish(past, present);
    const infinitive = active.stem + (/[iü]$/.test(past) ? "mek" : "mak");
    return {
      ...example(
        id,
        bab,
        root,
        infinitive,
        pattern.patternPast,
        pattern.patternPresent,
        active,
        passive ? turkish(...passive) : undefined,
      ),
      kind: "Sahih-i sâlim",
    };
  },
);
export const regularForms = generateForms(regularVerbs);
