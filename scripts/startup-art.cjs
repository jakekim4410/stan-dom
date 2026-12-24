const fs = require("node:fs"),
  sharp = require("sharp");
const frames = require("../app/frames.json"),
  champs = require("../app/champions.json"),
  atlas = require("../app/atlas.json");
(async () => {
  const layers = [];
  for (let i = 0; i < 76; i++) {
    const id = i - 70 + 6;
    const src =
      i < 60
        ? "units/" + Math.floor(i / 6) + ".png"
        : i < 70
          ? "champions" + Math.floor((i - 60) / 2) + ".webp"
          : id < 9
            ? "rebel.png"
            : "guard.png";
    const [left, top, width, height] =
      i < 60
        ? frames[i * 10]
        : i < 70
          ? champs[(i - 60) * 10]
          : atlas[Math.floor(id / 3)][(id % 3) * 6];
    const input = await sharp("public/" + src)
      .extract({ left, top, width, height })
      .resize(60, 44, {
        fit: "contain",
        position: "bottom",
        background: "#0000",
      })
      .png()
      .toBuffer();
    layers.push({ input, left: (i % 10) * 60, top: Math.floor(i / 10) * 44 });
  }
  const mini = await sharp({
    create: { width: 600, height: 352, channels: 4, background: "#0000" },
  })
    .composite(layers)
    .webp({ quality: 56, alphaQuality: 56 })
    .toBuffer();
  fs.writeFileSync(
    "app/standby.json",
    JSON.stringify("data:image/webp;base64," + mini.toString("base64")),
  );
  console.log("embedded", mini.length);
  for (const file of [
    "yellow",
    "palace",
    "legends",
    "heroes",
    "generals",

    "coast",
    ...Array.from({ length: 5 }, (_, i) => "ascend" + i),
  ]) {
    const src = sharp(
      "public/" + file + (file.startsWith("ascend") ? ".webp" : ".png"),
    );
    const info = await src
      .resize({
        width: file.startsWith("ascend")
          ? 720
          : file === "generals"
            ? 1440
            : 1100,
        withoutEnlargement: true,
      })
      .webp({ quality: 84 })
      .toFile("public/lite/" + file + ".webp");
    console.log(file, info.size);
  }
})();
sharp("public/yellow.png")
  .resize(112, 56)
  .webp({ quality: 55 })
  .toBuffer()
  .then((data) => {
    const path = "app/campaign.css";
    fs.writeFileSync(
      path,
      fs
        .readFileSync(path, "utf8")
        .replace(
          /  background: url\(\/lite\/yellow.webp\) center\/cover[^;]*(;base64,[^;]+)?;\r?\n  filter: hue-rotate/,
          "  background: url(/lite/yellow.webp) center/cover, url(data:image/webp;base64," +
            data.toString("base64") +
            ") center/cover;\n  filter: hue-rotate",
        ),
    );
  });
