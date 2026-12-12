export {};
// Replace these temporary fonts in order. The final font comes from your CSS.
const fonts = [
  "Impact, sans-serif",
  "Georgia, serif",
  "Courier New, monospace",
  "Comic Sans MS, cursive",
  "Arial Black, sans-serif",
  "Palatino Linotype, serif",
  "Consolas, monospace",
  "Trebuchet MS, sans-serif",
  "Segoe Print, cursive",
];

const input = (id: string) => document.querySelector<HTMLInputElement>("#" + id)!;
const el = (id: string) => document.getElementById(id)!;
const growth = input("growth"), duration = input("duration"), count = input("count");
const seek = input("seek"), loop = input("loop");
const heading = document.querySelector("h1")!;
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const greetings = [
  ["ja", "Japanese", "JP", "ジョセフ", "こんにちは、ジョセフです。"],
  ["ko", "Korean", "KR", "조셉", "안녕하세요, 저는 조셉입니다."],
  ["ar", "Arabic", "Arabic", "جوزيف", "مرحبًا، أنا جوزيف"],
  ["zh-Hans", "Chinese", "SC", "约瑟夫", "你好，我是约瑟夫。"],
  ["hi", "Hindi", "Devanagari", "जोसेफ", "नमस्ते, मैं जोसेफ हूँ।"],
  ["el", "Greek", "", "Τζόζεφ", "Γεια, είμαι ο Τζόζεφ."],
  ["ru", "Russian", "", "Джозеф", "Привет, я Джозеф."],
  ["he", "Hebrew", "Hebrew", "ג׳וזף", "היי, אני ג׳וזף."],
  ["th", "Thai", "Thai", "โจเซฟ", "สวัสดีครับ ผมชื่อโจเซฟ"],
];
const family = (suffix: string) => suffix ? `"Noto Sans ${suffix}", "Noto Sans", sans-serif` : '"Noto Sans", sans-serif';
const modes = document.querySelectorAll<HTMLInputElement>('input[name="mode"]');
let mode = "fonts";
const line = el("line"), nameSlot = el("name");
const sample = document.createElement("bdi");
sample.id = "sample";
sample.dir = "auto";
sample.setAttribute("aria-hidden","true");
const english = line.textContent!;

// Keep the English line in flow. Fit each entire script without breaking shaping.
function render(index: number) {
  sample.remove();
  line.style.opacity = nameSlot.style.opacity = "1";
  heading.style.transform = "none";
  const available = heading.parentElement!.clientWidth - 8;
  const scale = Math.min(1, available / line.offsetWidth);
  heading.style.transform = `scale(${scale})`;
  if (index >= n) return "English";
  const [lang, language, suffix, name, greeting] = greetings[index % greetings.length];
  const font = fonts[index % fonts.length];
  const onlyName = mode === "name";
  const target = onlyName ? nameSlot : line;

  sample.lang = mode === "fonts" ? "en" : lang;
  sample.textContent = mode === "fonts" ? english : onlyName ? name : greeting;
  sample.style.fontFamily = mode === "fonts" ? font : family(suffix);
  // Put the name overlay inside the visible line, outside the hidden name.
  if (onlyName) {
    line.style.position = "relative";
    line.append(sample);
    sample.style.left = (target.offsetLeft + target.offsetWidth / 2) + "px";
  } else {
    heading.append(sample);
    sample.style.left = "50%";
  }
  target.style.opacity = "0";
  const fit = Math.min(1, target.offsetWidth / sample.offsetWidth);
  sample.style.transform = `translate(-50%, -50%) scale(${fit})`;
  return mode === "fonts" ? font.split(",")[0] : language;
}

let last = -1, frame = 0, start = 0;
let g = 1, total = 0, n = 1;

// Cumulative time as a fraction. Avoid overflowing growth ** count.
function boundary(k: number) {
  if (k <= 0) return 0;
  if (k >= n || g === 0) return 1;
  if (g === 1) return k / n;
  const log = Math.log(g);
  if (g < 1) return Math.expm1(k * log) / Math.expm1(n * log);
  return Math.exp((k-n)*log) * Math.expm1(-k*log) / Math.expm1(-n*log);
}
function indexAt(fraction: number) {
  let lo = 0, hi = n;
  while (lo < hi) {
    const mid = lo + Math.floor((hi-lo)/2);
    if (boundary(mid+1) <= fraction) lo = mid+1;
    else hi = mid;
  }
  return lo;
}

// Draw only visible boundaries, even for millions of swaps.
const timeline = el("segments") as HTMLCanvasElement;
function paint(index: number) {
  const w = timeline.width = timeline.clientWidth;
  const ctx = timeline.getContext("2d")!;
  ctx.fillStyle = getComputedStyle(timeline).getPropertyValue("--accent");
  ctx.fillRect(w*boundary(index),0,w*(boundary(index+1)-boundary(index)),32);
  ctx.fillStyle = "white";
  let previous = 0;
  for (let x=1; x<w; x++) {
    const current = indexAt(x/w);
    if (current !== previous && x%2 === 0) {
      ctx.fillRect(x,0,1,32);
      previous = current;
    }
  }
}
function draw(ms: number) {

  seek.value = String(Math.min(ms,total));
  el("time").textContent = Math.round(Math.min(ms,total)) + " / " + total + " ms";
  const index = ms >= total ? n : indexAt(ms / total);
  if (index === last) return;
  last = index;
  const title = render(index);
  const delay = Number((total * (boundary(index+1)-boundary(index))).toFixed(3));
  el("face").textContent = index < n ? `${index+1} · ${title} · ${delay} ms` : "Final · English";
  paint(index);
}
function stop() {
  cancelAnimationFrame(frame);
  frame = 0;
  el("pause").textContent = "Play";
}
function tick(now: number) {
  const elapsed = Math.max(0,now-start);
  draw(elapsed);
  if (elapsed >= total) {
    if (!loop.checked) return stop();
    if (elapsed >= total + 700) start = now;
  }
  frame = requestAnimationFrame(tick);
}
function play(offset = 0) {
  stop();
  el("pause").textContent = "Pause";
  start = performance.now() - offset;
  tick(performance.now());
}
function update() {
  stop();
  last = -1;
  if (!controls.every(field => field.validity.valid)) return;
  g = growth.valueAsNumber;
  total = duration.valueAsNumber;
  n = count.valueAsNumber;
  seek.max = duration.value;
  el("settings").textContent = [
    `const mode = "${mode}";`,
    "const duration = " + total + ";",
    "const growth = " + g + ";",
    "const fontCount = " + n + ";",
  ].join("\n");
  el("copy").textContent = "Copy settings";
  if (motion.matches) draw(total);
  else play();
}
const controls = [growth,duration,count];
count.max = String(Number.MAX_SAFE_INTEGER);
function sync(field: HTMLInputElement) {
  const slider = input(field.id + "-slider");
  const value = field.valueAsNumber;
  slider.max = String(Math.min(field === count ? Number.MAX_SAFE_INTEGER : Number.MAX_VALUE,
    value ? value * 2 : Number(field.defaultValue)*2));
  slider.value = field.value;
}
for (const field of controls) {
  const slider = input(field.id + "-slider");
  slider.oninput = () => {
    field.value = field === count ? slider.value : String(Number(slider.valueAsNumber.toPrecision(5)));
    update();
  };
  slider.onchange = () => sync(field);
  field.oninput = () => {
    if (field.validity.valid) sync(field);
    update();
  };
  field.onchange = () => field.reportValidity();
}
seek.oninput = () => { stop(); draw(seek.valueAsNumber); };
el("replay").onclick = () => play();
el("pause").onclick = () => frame ? stop() : play(seek.value === seek.max ? 0 : seek.valueAsNumber);
loop.onchange = () => { if (loop.checked && !frame) play(); };
el("reset").onclick = () => {
  for (const field of controls) { field.value = field.defaultValue; sync(field); }
  mode = "fonts";
  modes[0].checked = true;
  loop.checked = false;
  update();
};
el("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(el("settings").textContent ?? "");
    el("copy").textContent = "Copied!";
  } catch { el("copy").textContent = "Select settings below"; }
};
window.onresize = () => { last = -1; draw(seek.valueAsNumber); };
for (const radio of modes) radio.onchange = () => {
  mode = radio.value;
  update();
};

// Load just the Unicode ranges used by the greetings before the first swap.
el("face").textContent = "Loading preview…";
Promise.allSettled([
  document.fonts.load('700 48px "Noto Sans"', english),
  ...greetings.map(([, , suffix, , greeting]) =>
    document.fonts.load("700 48px " + family(suffix), greeting)),
]).then(() => {
  mode = Array.from(modes).find(radio => radio.checked)!.value;
  update();
});
