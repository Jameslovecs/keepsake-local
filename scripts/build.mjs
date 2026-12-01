import { cp, mkdir, rm, readdir } from "node:fs/promises";
await rm("dist", { recursive: true, force: true });
await cp("src", "dist", { recursive: true });
await mkdir("dist/vendor/core", { recursive: true });
await mkdir("dist/vendor/lang", { recursive: true });
await cp(
  "node_modules/tesseract.js/dist/tesseract.min.js",
  "dist/vendor/tesseract.min.js",
);
await cp(
  "node_modules/tesseract.js/dist/worker.min.js",
  "dist/vendor/worker.min.js",
);
await cp("node_modules/tesseract.js-core", "dist/vendor/core", {
  recursive: true,
});
await cp(
  "node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
  "dist/vendor/lang/eng.traineddata.gz",
);
for (const pkg of [
  "tesseract.js",
  "tesseract.js-core",
  "@tesseract.js-data/eng",
]) {
  const target = "dist/vendor/licenses/" + pkg.replaceAll("/", "-");
  await mkdir(target, { recursive: true });
  for (const f of await readdir("node_modules/" + pkg))
    if (/license|notice|copying/i.test(f))
      await cp("node_modules/" + pkg + "/" + f, target + "/" + f, {
        recursive: true,
      });
}
console.log("Built static app with self-hosted OCR assets.");
