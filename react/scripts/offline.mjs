import { readFile, writeFile, readdir } from "node:fs/promises";
import { sep } from "node:path";

// Only cache the exported app shell and its resources, not the Next error pages.
const assets = (await readdir("out", { recursive: true }))
  .map((name) => name.split(sep).join("/"))
  .filter((name) => /\.(js|woff2|css|json|webp|png|pdf)$/.test(name));
const build = (await readFile(".next/BUILD_ID", "utf8")).trim();
const worker = await readFile("scripts/worker.js", "utf8");
await writeFile(
  "out/sw.js",
  "const release=" +
    JSON.stringify({ build, assets: ["./", ...assets] }) +
    ";\n" +
    worker,
);
