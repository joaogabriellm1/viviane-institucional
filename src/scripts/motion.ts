const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const targets = [
  "main .section .site-container > h2",
  "main .section .stack",
  "main .section .section-heading",
  "main .section .feature-title",
  "main .section .education-heading",
  "main .section .trajectory-photo",
  "main .section .book-cover",
  "main .section .service-card",
  "main .section .feature",
  "main .section .education-card",
  "main .section .principles article",
  "main .section .publication",
  "main .section .contact-grid > div",
  "main .section .location",
  "main .section .map",
  "main .section .service-photo",
  "main .section .formation",
  "main .section .form-heading",
  "main .section .cta",
  "main .article-cover",
  "main .article-grid > h1",
].join(",");

let observer: IntersectionObserver | undefined;
let elements: HTMLElement[] = [];
let interactions: AbortController | undefined;
let progressFrame = 0;

function updateProgress() {
  if (progressFrame) return;
  progressFrame = requestAnimationFrame(() => {
    const root = document.documentElement;
    const distance = root.scrollHeight - window.innerHeight;
    const progress = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0;
    root.style.setProperty("--page-progress", String(progress));
    progressFrame = 0;
  });
}

function reset() {
  observer?.disconnect();
  observer = undefined;
  for (const element of elements) {
    delete element.dataset.motion;
    element.style.removeProperty("--motion-delay");
  }
  elements = [];
  interactions?.abort();
  interactions = undefined;
}

function setupReveals() {
  if (reducedMotion.matches || !("IntersectionObserver" in window)) return;

  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      (entry.target as HTMLElement).dataset.motion = "visible";
      observer?.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0 });

  for (const element of document.querySelectorAll<HTMLElement>(targets)) {
    if (element.parentElement?.closest("[data-motion]") || element.closest("dialog")) continue;
    const siblings = element.parentElement?.children;
    const index = siblings ? Array.from(siblings).indexOf(element) : 0;
    element.style.setProperty("--motion-delay", `${Math.min(index, 4) * 65}ms`);
    const rect = element.getBoundingClientRect();
    const inView = rect.top < window.innerHeight * .94 && rect.bottom > 0;
    element.dataset.motion = inView ? "visible" : "pending";
    elements.push(element);
    if (!inView) observer.observe(element);
  }
}

function setupHeroTracking(hero: HTMLElement, signal: AbortSignal) {
  const light = hero.querySelector<HTMLElement>(".hero-light");
  const image = hero.querySelector<HTMLElement>(".hero-image");
  let pointer: { x: number; y: number } | null = null;
  let frame = 0;
  let lastTime = 0;
  const current = { x: .82, y: .2, imageX: 0, imageY: 0 };

  function animate(time: number) {
    frame = 0;
    const rect = hero.getBoundingClientRect();
    const x = pointer ? Math.max(0, Math.min(1, (pointer.x - rect.left) / rect.width)) : .82;
    const y = pointer ? Math.max(0, Math.min(1, (pointer.y - rect.top) / rect.height)) : .2;
    const target = { x, y, imageX: pointer ? (x - .5) * 14 : 0, imageY: pointer ? (y - .5) * 10 : 0 };
    const elapsed = lastTime ? Math.min(time - lastTime, 50) : 16.7;
    const ease = 1 - Math.exp(-elapsed / (pointer ? 75 : 170));
    lastTime = time;
    let moving = false;

    for (const key of ["x", "y", "imageX", "imageY"] as const) {
      const difference = target[key] - current[key];
      const tolerance = key === "x" || key === "y" ? .0002 : .01;
      if (Math.abs(difference) <= tolerance) current[key] = target[key];
      else {
        current[key] += difference * ease;
        moving = true;
      }
    }

    light?.style.setProperty("--light-offset-x", `${(current.x - .82) * rect.width}px`);
    light?.style.setProperty("--light-offset-y", `${(current.y - .2) * rect.height}px`);
    image?.style.setProperty("--hero-x", `${current.imageX}px`);
    image?.style.setProperty("--hero-y", `${current.imageY}px`);
    if (moving) frame = requestAnimationFrame(animate);
    else lastTime = 0;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(animate);
  }
  function track(event: PointerEvent) {
    pointer = { x: event.clientX, y: event.clientY };
    schedule();
  }
  function leave() {
    pointer = null;
    schedule();
  }
  hero.addEventListener("pointerenter", track, { signal, passive: true });
  hero.addEventListener("pointermove", track, { signal, passive: true });
  hero.addEventListener("pointerleave", leave, { signal });
  window.addEventListener("resize", schedule, { signal, passive: true });
  window.addEventListener("scroll", () => { if (pointer) schedule(); }, { signal, passive: true });
  signal.addEventListener("abort", () => {
    cancelAnimationFrame(frame);
    light?.style.removeProperty("--light-offset-x");
    light?.style.removeProperty("--light-offset-y");
    image?.style.removeProperty("--hero-x");
    image?.style.removeProperty("--hero-y");
  }, { once: true });
}

function setupPointerEffects() {
  if (reducedMotion.matches || !finePointer.matches) return;
  interactions = new AbortController();
  const { signal } = interactions;

  for (const hero of document.querySelectorAll<HTMLElement>(".hero")) {
    setupHeroTracking(hero, signal);
  }

  for (const card of document.querySelectorAll<HTMLElement>(".service-card, .book-cover")) {
    const clear = () => {
      for (const name of ["--tilt-x", "--tilt-y", "--spot-x", "--spot-y"]) card.style.removeProperty(name);
    };
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      card.style.setProperty("--tilt-x", `${(.5 - y) * 5}deg`);
      card.style.setProperty("--tilt-y", `${(x - .5) * 5}deg`);
      card.style.setProperty("--spot-x", `${x * 100}%`);
      card.style.setProperty("--spot-y", `${y * 100}%`);
    }, { signal, passive: true });
    card.addEventListener("pointerleave", clear, { signal });
    signal.addEventListener("abort", clear, { once: true });
  }
}

function setup() {
  reset();
  setupReveals();
  setupPointerEffects();
  updateProgress();
}

setup();
window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress, { passive: true });
window.addEventListener("load", updateProgress);
reducedMotion.addEventListener("change", setup);
finePointer.addEventListener("change", setup);
window.addEventListener("pageshow", (event) => {
  if (event.persisted) setup();
});
