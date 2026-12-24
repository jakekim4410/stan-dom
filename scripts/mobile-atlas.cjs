const fs = require("node:fs");
const sharp = require("sharp");
const files = [
  ...Array.from({ length: 10 }, (_, i) => "units/" + i + ".png"),
  ...Array.from({ length: 8 }, (_, i) => "omen" + i + ".webp"),
  ...Array.from({ length: 5 }, (_, i) => "champions" + i + ".webp"),
  "steeds.webp",
  "rebel.png",
  "guard.png",
  "impact.png",
];
(async () => {
  fs.mkdirSync("public/lite/units", { recursive: true });
  let before = 0,
    after = 0;
  for (const path of files) {
    const a = sharp("public/" + path);
    const { width, height } = await a.metadata();
    const out = await a
      .resize(Math.ceil(width / 2), Math.ceil(height / 2), { fit: "fill" })
      .webp({ quality: 85 })
      .toFile("public/lite/" + path.replace(".png", ".webp"));
    before += width * height * 4;
    after += out.width * out.height * 4;
  }
  console.log({ before, after });
})();
