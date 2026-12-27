import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";

const types = {
  ".png": "image/png",
  ".pdf": "application/pdf",
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".webp": "image/webp",
  ".json": "application/json",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
};
const port = Number(process.env.EMSILE_PORT ?? 4173);
createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  if (path === "/" || path === "/Emsile") {
    res.writeHead(302, { location: "/Emsile/" }).end();
    return;
  }
  try {
    const file = resolve(
      "out",
      decodeURIComponent(path.slice(8)) || "index.html",
    );
    if (!path.startsWith("/Emsile/") || !file.startsWith(resolve("out") + sep))
      throw Error();
    const data = await readFile(file);
    res
      .writeHead(200, {
        "Content-Type": types[extname(file)] || "application/octet-stream",
      })
      .end(data);
  } catch {
    res.writeHead(404).end();
  }
}).listen(port, "127.0.0.1", () =>
  console.log(`http://127.0.0.1:${port}/Emsile/`),
);
