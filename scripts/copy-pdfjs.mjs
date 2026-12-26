// Puts the PDF engine's own files where the browser can load them. The folder
// carries the version, so an update never mixes with files saved on phones.
import { cp, mkdir, readFile, rm } from "node:fs/promises";

const from = new URL("../node_modules/pdfjs-dist/", import.meta.url);
const root = new URL("../public/pdfjs/", import.meta.url);
const { version } = JSON.parse(
  await readFile(new URL("package.json", from), "utf8"),
);
const to = new URL(`${version}/`, root);

await rm(root, { recursive: true, force: true });
await mkdir(to, { recursive: true });
await Promise.all([
  cp(
    new URL("legacy/build/pdf.worker.min.mjs", from),
    new URL("pdf.worker.min.mjs", to),
  ),
  ...["wasm", "standard_fonts", "iccs"].map((name) =>
    cp(new URL(name, from), new URL(name, to), { recursive: true }),
  ),
]);
console.log(`PDF engine ${version} is ready.`);
