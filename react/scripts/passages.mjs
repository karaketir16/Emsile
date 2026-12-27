import { mkdir, readFile, copyFile, writeFile, cp } from "node:fs/promises";
import { basename } from "node:path";

const book = JSON.parse(
  await readFile("../assets/data/ibare/bina.json", "utf8"),
);
await mkdir("public/passages", { recursive: true });
await copyFile("../docs/البناء والأساس.pdf", "public/passages/bina.pdf");
const index = [];
for (const section of book.sections) {
  for (const file of section.passages) {
    const { tokens } = JSON.parse(await readFile("../" + file, "utf8"));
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
    await copyFile("../" + file, "public/passages/" + basename(file));
  }
}
await writeFile("public/passages/words.json", JSON.stringify(index));
await cp("../web/icons", "public/icons", { recursive: true });
await copyFile("../web/favicon.png", "public/favicon.png");
const manifest = JSON.parse(await readFile("../web/manifest.json", "utf8"));
manifest.theme_color = "#0a4b3d";
manifest.background_color = "#f8f7f1";
delete manifest.orientation;
await writeFile("public/manifest.json", JSON.stringify(manifest));
