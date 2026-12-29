import { test } from "@playwright/test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { irabDrills, terkipDrills } from "../app/grammar-drills";

type Passage = {
  tokens: { id: string; arabic: string; analysis: { kind: string } }[];
  phrases: { id: string; tokenIds: string[] }[];
};

const targetWords = [
  "الرَّحْمٰنِ",
  "بَابًا",
  "يَكُونَ",
  "عَمْرًا",
  "وَمَكْسُورًا",
  "يَكُونُ",
  "لَامُهُ",
  "الْبَابَ",
  "عَيْنُ",
  "زَيْدٌ",
  "لَازِمًا",
  "زَيْدٌ",
  "فِعْلِهِ",
  "فَاضِلًا",
  "وَاثْنَا",
  "أَحْرُفٍ",
  "زَيْدٌ",
  "وَاحِدٍ",
  "الْبَابَ",
  "الْفَاءِ",
  "قَاتَلَهُمُ",
  "حَرْفَانِ",
  "اِنْكِسَارَ",
  "الْإِبِلَ",
  "وَالْعُيُوبِ",
  "مَسْأَلَةٍ",
  "عَمْرٍو",
  "ثَلَاثَةُ",
  "الْمَغْفِرَةَ",
  "نَبَاتُ",
  "سَيْرًا",
  "أَبْلَغُ",
  "وَاحِدٌ",
  "أَصْلِيَّةً",
  "السِّتِّ",
  "الْوَاوِ",
  "الْقَلَمَ",
  "وَاللَّامِ",
  "زَيْدٌ",
  "الْجِلْبَابَ",
  "الْمَصْدَرَيْنِ",
  "نَوْعَيْنِ",
  "الْحَجَرَ",
  "بَابَانِ",
  "الْأُولَى",
  "شَعْرُ",
  "الْمَزِيدِ",
  "آخَرَ",
  "وَالْوَاوِ",
  "التَّاءِ",
  "بَيْنَ",
  "حَقِيقَةَ",
  "وَاثْنَانِ",
  "ظَهْرُهُ",
  "سِتَّةِ",
  "الْمُنْحَصِرَ",
  "حَرْفٌ",
  "قِسْمَيْنِ",
  "حَرَكَةُ",
  "مُتَحَرِّكَيْنِ",
  "السَّبْعَةُ",
];

const passages = Array.from({ length: 61 }, (_, i) => i + 1);

test("Her Binâ pasajında bir özgün i‘rab ve bir özgün terkip sorusu vardır", () => {
  for (const drills of [irabDrills, terkipDrills]) {
    assert.deepEqual(
      drills.map((d) => d.passage),
      passages,
    );
    assert.equal(
      new Set(drills.map((d) => d.prompt.trim())).size,
      passages.length,
    );
    for (const drill of drills) {
      assert.ok(
        drill.prompt.trim() && drill.explanation.trim(),
        String(drill.passage),
      );
    }
  }
});

for (const passage of passages) {
  test(`Binâ ${passage} soruları tahlilli tek kelimeye ve tek terkibe bağlanır`, () => {
    const path = resolve(
      __dirname,
      `../../assets/data/ibare/bina/passage_${passage}.json`,
    );
    const { tokens, phrases }: Passage = JSON.parse(readFileSync(path, "utf8"));
    const irab = irabDrills[passage - 1];
    const terkip = terkipDrills[passage - 1];
    const words = tokens.filter((t) => t.id === irab.token);
    assert.equal(words.length, 1);
    assert.equal(words[0].arabic, targetWords[passage - 1]);
    assert.ok(words[0].arabic.trim() && words[0].analysis.kind.trim());
    const choices = irab.choices.map((choice) => choice.normalize().trim());
    assert.equal(choices.length, 3);
    assert.ok(choices.every(Boolean));
    assert.equal(new Set(choices).size, 3);

    const groups = phrases.filter((g) => g.id === terkip.phrase);
    assert.equal(groups.length, 1);
    const ids = groups[0].tokenIds;
    const selected = new Set(ids);
    assert.ok(ids.length >= 2);
    assert.equal(selected.size, ids.length);
    assert.deepEqual(
      tokens.filter((t) => selected.has(t.id)).map((t) => t.id),
      ids,
    );
    assert.equal(
      phrases.filter(
        (g) =>
          g.tokenIds.length === ids.length &&
          g.tokenIds.every((id) => selected.has(id)),
      ).length,
      1,
    );
  });
}
