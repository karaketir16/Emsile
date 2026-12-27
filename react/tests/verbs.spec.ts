import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";
import { verbs, extraForms } from "../app/verbs";

function find(verb: string, category: string, arabic: string, voice = "malum") {
  const form = extraForms.find(
    (f) =>
      f.verb === verb &&
      f.category === category &&
      f.voice === voice &&
      f.arabic === arabic.normalize("NFKC"),
  );
  expect(form, [verb, category, voice, arabic].join(" ")).toBeDefined();
  return form!;
}

test("Altı babın vezni ve örnek çifti Binâ metnini izler", () => {
  expect(verbs.map((v) => v.id)).toEqual([
    "nasara",
    "daraba",
    "fataha",
    "alima",
    "hasuna",
    "hasiba",
  ]);
  for (const [index, v] of verbs.entries()) {
    expect(v.bab).toBe(index + 1);
    const path = resolve(
      __dirname,
      "../../assets/data/ibare/bina",
      "passage_" + v.passage + ".json",
    );
    const { tokens } = JSON.parse(readFileSync(path, "utf8"));
    expect([v.patternPast, v.patternPresent, v.past, v.present]).toEqual([
      tokens[2].arabic,
      tokens[3].arabic,
      tokens[5].arabic,
      tokens[6].arabic,
    ]);
    expect(v.root).toBe(tokens[5].analysis.fields.root);
    if (v.id !== "nasara") {
      find(v.id, "mazi", v.past);
      find(v.id, "muzari", v.present);
    }
  }
});

test("Şahıs hücreleri tekrarsızdır, lâzım fiilde meçhul yoktur", () => {
  expect(extraForms).toHaveLength(1130);
  expect(extraForms.some((f) => f.verb === "nasara")).toBe(false);
  for (const verb of verbs.slice(1)) {
    const rows = extraForms.filter((f) => f.verb === verb.id);
    const transitive = verb.id !== "hasuna";
    expect(rows).toHaveLength(transitive ? 252 : 122);
    expect(rows.some((f) => f.voice === "mechul")).toBe(transitive);
    expect(
      new Set(
        rows.map((f) =>
          [f.category, f.voice, f.person, f.gender, f.number].join("/"),
        ),
      ).size,
    ).toBe(rows.length);
    for (const category of [
      "mazi",
      "muzari",
      "nefyHal",
      "nefyIstikbal",
      "tekidNefyIstikbal",
      "cahdMutlak",
      "cahdMustagrak",
    ]) {
      expect(
        rows.filter((f) => f.category === category && f.voice === "malum"),
      ).toHaveLength(14);
      expect(
        rows.filter((f) => f.category === category && f.voice === "mechul"),
      ).toHaveLength(transitive ? 14 : 0);
    }
    for (const category of ["emrGaib", "nehyGaib", "emrHazir", "nehyHazir"]) {
      const person = category.endsWith("Gaib") ? "third" : "second";
      const active = rows.filter(
        (f) => f.category === category && f.voice === "malum",
      );
      expect(active).toHaveLength(6);
      expect(active.every((f) => f.person === person)).toBe(true);
      expect(
        rows.filter((f) => f.category === category && f.voice === "mechul"),
      ).toHaveLength(transitive ? 8 : 0);
    }
  }
});

test("Bab harekeleri, emir hemzesi, nûn birleşmesi ve Türkçe ekler", () => {
  expect(find("daraba", "emrHazir", "اِضْرِبْ").meaning).toBe("Sen (erkek) vur.");
  expect(find("daraba", "cahdMustagrak", "لَمَّا يَضْرِبُوا").meaning).toBe(
    "Onlar (erkek) henüz vurmadılar.",
  );
  expect(find("daraba", "nefyIstikbal", "لا تُضْرَبُ", "mechul").meaning).toBe(
    "O (kadın) vurulmayacak.",
  );
  expect(find("fataha", "mazi", "فَتَحْتُمَا").meaning).toBe(
    "İkiniz (erkek) açtınız.",
  );
  expect(find("fataha", "emrHazir", "اِفْتَحِي").meaning).toBe("Sen (kadın) aç.");
  expect(find("fataha", "muzari", "تُفْتَحِينَ", "mechul").meaning).toBe(
    "Sen (kadın) açılıyorsun.",
  );
  expect(find("alima", "tekidNefyIstikbal", "لَنْ تَعْلَمِي").meaning).toBe(
    "Sen (kadın) asla bilmeyeceksin.",
  );
  expect(find("alima", "emrHazir", "اِعْلَمُوا").meaning).toBe(
    "Siz (erkek) bilin.",
  );
  expect(find("alima", "mazi", "عُلِمْنَا", "mechul").meaning).toBe(
    "Biz bilindik.",
  );
  expect(find("hasuna", "mazi", "حَسُنَّا").meaning).toBe("Biz güzel olduk.");
  expect(find("hasuna", "muzari", "يَحْسُنَّ").meaning).toBe(
    "Onlar (kadın) güzel oluyorlar.",
  );
  expect(find("hasuna", "emrHazir", "اُحْسُنَّ").meaning).toBe(
    "Siz (kadın) güzel olun.",
  );
  expect(find("hasiba", "emrHazir", "اِحْسِبَا").meaning).toBe(
    "İkiniz (erkek) zannedin.",
  );
  expect(find("hasiba", "nefyHal", "مَا أَحْسِبُ").meaning).toBe(
    "Ben zannetmiyorum.",
  );
  expect(find("hasiba", "tekidNefyIstikbal", "لَنْ نُحْسَبَ", "mechul").meaning).toBe(
    "Biz asla zannedilmeyeceğiz.",
  );
});
