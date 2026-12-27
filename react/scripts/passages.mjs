import { mkdir, readFile, copyFile, writeFile, cp } from "node:fs/promises";
import { basename } from "node:path";

const book = JSON.parse(
  await readFile("../assets/data/ibare/bina.json", "utf8"),
);
await mkdir("public/passages", { recursive: true });
await copyFile("../docs/البناء والأساس.pdf", "public/passages/bina.pdf");
await copyFile(
  "../docs/Emsile_Ders_Notu_Zafer_ESEN_01.01.2025.pdf",
  "public/passages/emsile.pdf",
);
const index = [];
const parts = JSON.parse(await readFile("content/word-parts.json", "utf8"));
const unused = new Set(Object.keys(parts));
for (const section of book.sections) {
  for (const file of section.passages) {
    const passage = JSON.parse(await readFile("../" + file, "utf8"));
    const { tokens } = passage;
    for (const token of tokens) {
      const chunks = parts[token.id];
      if (!chunks) continue;
      if (
        chunks.length < 2 ||
        chunks
          .map((p) => p.arabic)
          .join("")
          .normalize() !== token.arabic.normalize()
      )
        throw Error("Kelime ve parçaları eşleşmiyor " + token.id);
      token.parts = chunks;
      unused.delete(token.id);
    }
    index.push(
      tokens.map(({ id, arabic, gloss, analysis }) => ({
        id,
        arabic,
        gloss,
        root: analysis.fields?.root,
        pattern: analysis.fields?.pattern,
        kind: analysis.kind,
      })),
    );
    await writeFile(
      "public/passages/" + basename(file),
      JSON.stringify(passage),
    );
  }
}
if (unused.size) throw Error("Bilinmeyen kelimeler " + [...unused].join(", "));
await writeFile("public/passages/words.json", JSON.stringify(index));
await cp("../web/icons", "public/icons", { recursive: true });
await copyFile("../web/favicon.png", "public/favicon.png");
const manifest = JSON.parse(await readFile("../web/manifest.json", "utf8"));
manifest.theme_color = "#0a4b3d";
manifest.background_color = "#f8f7f1";
delete manifest.orientation;
await writeFile("public/manifest.json", JSON.stringify(manifest));
