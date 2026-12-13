// The homepage and playground use the same order and timings.
export const settings = {
  mode: "fonts",
  duration: 1740,
  growth: 1.2,
  fontCount: 17,
};

export const fonts = [
  "augiepixel, OS Pixel Sans, monospace",
  "Excalifont, cursive",
  "OS Pixel Sans, monospace",
  "Slim Jim, Impact, sans-serif",
  "JetBrains Mono, monospace",
  "Palatino Linotype, Palatino, Book Antiqua, Georgia, serif",
];

export function loadFonts() {
  const files = [
    ["augiepixel", "augiepixel.ttf"],
    ["Excalifont", "Excalifont-Regular.woff2"],
    ["OS Pixel Sans", "OSPixelSans.ttf"],
    ["Slim Jim", "SlimJim.ttf"],
    ["JetBrains Mono", "JetBrainsMono-Bold.woff2"],
  ];
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return Promise.allSettled(files.map(([family, file]) => {
    const face = new FontFace(family, `url("${base}/fonts/${file}")`, {weight: "700"});
    document.fonts.add(face);
    return face.load();
  }));
}
