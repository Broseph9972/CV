import { fonts, loadFonts, settings } from "./greeting";
const { duration, growth, fontCount } = settings;
const firstDelay = duration * (growth - 1) / (growth ** fontCount - 1);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function cycleFonts(heading: HTMLElement) {
  // Keep the real words in place so the browser wraps them in the final font.
  const original = Array.from(heading.childNodes);
  const words = (heading.textContent ?? "").split(/(\s+)/).map(text => {
    if (!text.trim()) return text;

    const slot = document.createElement("span");
    slot.style.position = "relative";
    const label = document.createElement("span");
    label.textContent = text;
    label.style.opacity = "0";

    const preview = document.createElement("span");
    preview.textContent = text;
    preview.setAttribute("aria-hidden", "true");
    preview.style.cssText = `
      position: absolute; left: 0; top: 50%; width: max-content;
      transform-origin: left center; font-kerning: normal;
      pointer-events: none; user-select: none;
    `;
    slot.append(label, preview);
    return { slot, label, preview };
  });
  heading.replaceChildren(...words.map(word => typeof word === "string" ? word : word.slot));

  const started = performance.now();
  function show(index: number) {
    if (index >= fontCount || reducedMotion.matches) {
      heading.replaceChildren(...original);
      return;
    }

    for (const word of words) {
      if (typeof word === "string") continue;
      const { label, preview } = word;
      preview.style.fontFamily = fonts[index % fonts.length];
      preview.style.transform = "none";
      const target = label.getBoundingClientRect();
      const size = preview.getBoundingClientRect();
      if (!size.width || !size.height) continue;
      const x = target.width / size.width;
      const y = target.height / size.height;
      preview.style.transform = `translateY(-50%) scale(${x}, ${y})`;
    }
    // Schedule from the start so rendering time doesn't accumulate.
    const end = firstDelay * (growth ** (index + 1) - 1) / (growth - 1);
    setTimeout(() => show(index + 1), end - (performance.now() - started));
  }
  show(0);
}

const greeting = document.querySelector<HTMLElement>(".hero-text h1");
if (greeting && !reducedMotion.matches) {
  loadFonts().then(() => cycleFonts(greeting));
}