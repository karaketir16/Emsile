import { mkdir, readFile, copyFile } from "node:fs/promises";
import { basename } from "node:path";

const book = JSON.parse(
  await readFile("../assets/data/ibare/bina.json", "utf8"),
);
await mkdir("public/passages", { recursive: true });
for (const section of book.sections) {
  for (const file of section.passages) {
    await copyFile("../" + file, "public/passages/" + basename(file));
  }
}
