const chapter = document.querySelector(".cinema");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let frame = 0;

function renderFrame() {
  frame = 0;
  if (reduceMotion.matches) return;
  const { top, height } = chapter.getBoundingClientRect();
  const travel = Math.max(1, height - chapter.firstElementChild.clientHeight);
  const progress = Math.min(1, Math.max(0, -top / travel));
  chapter.style.setProperty("--progress", progress.toFixed(3));
  chapter.style.setProperty("--zoom", (1 + progress * 0.16).toFixed(3));
}

function requestFrame() {
  if (!frame) frame = requestAnimationFrame(renderFrame);
}

if (chapter) {
  addEventListener("scroll", requestFrame, { passive: true });
  addEventListener("resize", requestFrame);
  reduceMotion.addEventListener("change", requestFrame);
  requestFrame();
}
