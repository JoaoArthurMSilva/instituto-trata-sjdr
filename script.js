const header = document.querySelector(".site-header");
const navigation = document.querySelector("#navigation");
const menuButton = document.querySelector(".menu-toggle");
const indicator = document.querySelector(".nav-indicator");
const progress = document.querySelector(".scroll-progress");
const navLinks = [...navigation.querySelectorAll("a")];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let activeLink = navLinks[0];
let motion;

function setActive(link, animated = true) {
  if (activeLink !== link) {
    activeLink.classList.remove("active");
    activeLink.removeAttribute("aria-current");
    activeLink = link;
    activeLink.classList.add("active");
    activeLink.setAttribute("aria-current", "page");
  }
  if (getComputedStyle(indicator).display === "none") return;
  const width = link.offsetWidth;
  const x = link.offsetLeft;
  if (motion && animated && !reducedMotion) {
    motion.animate(indicator, { x, width }, { type: "spring", stiffness: 350, damping: 34 });
  } else {
    indicator.style.width = width + "px";
    indicator.style.transform = "translateX(" + x + "px)";
  }
}
function closeMenu() {
  navigation.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Abrir menu");
}
menuButton.addEventListener("click", () => {
  const open = navigation.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
});
document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });
navLinks.forEach(link => link.addEventListener("click", () => {
  closeMenu();
  setActive(link);
}));

function updateScroll() {
  const page = document.documentElement;
  const scroll = window.scrollY;
  const total = page.scrollHeight - innerHeight;
  progress.style.transform = "scaleX(" + (total > 0 ? Math.min(scroll / total, 1) : 0) + ")";
  header.classList.toggle("scrolled", scroll > 36);
  const sorted = navLinks.map(link => ({
    link,
    top: document.querySelector(link.hash)?.getBoundingClientRect().top ?? Infinity
  })).sort((a, b) => a.top - b.top);
  let selected = sorted.filter(item => item.top < 145).at(-1)?.link || navLinks[0];
  if (total > 0 && scroll >= total - 4) selected = navLinks.at(-1);
  if (selected !== activeLink) setActive(selected);
}
addEventListener("scroll", updateScroll, { passive: true });
addEventListener("resize", () => { setActive(activeLink, false); updateScroll(); });
updateScroll();

async function initialize() {
  window.lucide?.createIcons();
  setActive(activeLink, false);
  if (reducedMotion) return;
  try {
    motion = await import("https://cdn.jsdelivr.net/npm/motion@11.18.2/+esm");
  } catch {
    return;
  }
  const { animate, inView, stagger } = motion;
  const ease = [.22, 1, .36, 1];

  function drawIcons(scope, duration = .8) {
    scope.querySelectorAll("svg :is(path,line,rect,circle,polyline,polygon)").forEach(path => {
      if (typeof path.getTotalLength !== "function") return;
      const length = path.getTotalLength();
      path.style.strokeDasharray = length;
      animate(path, { strokeDashoffset: [length, 0] }, { duration, ease });
    });
  }
  function countNumbers(scope) {
    scope.querySelectorAll("[data-count]").forEach(number => {
      if (number.dataset.animated) return;
      number.dataset.animated = "true";
      const target = Number(number.dataset.count);
      const decimals = Number(number.dataset.decimals || 0);
      const suffix = number.dataset.suffix || "";
      animate(0, target, {
        duration: 1.1,
        ease,
        onUpdate: value => {
          number.textContent = value.toLocaleString("pt-BR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
        }
      });
    });
  }
  function reveal(selector, keyframes, settings = {}) {
    inView(selector, entry => { animate(entry.target, keyframes, { duration: .65, ease, ...settings }); }, { amount: .2 });
  }
  function tilt(element, degrees, lift) {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    element.addEventListener("pointermove", event => {
      const rect = element.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      animate(element, { rotateX: -y * degrees, rotateY: x * degrees, y: lift }, { duration: .2, ease: "easeOut" });
    });
    element.addEventListener("pointerleave", () => animate(element, { rotateX: 0, rotateY: 0, y: 0 }, { type: "spring", stiffness: 250, damping: 27 }));
  }

  animate(".header-inner", { opacity: [.35, 1], y: [-10, 0] }, { duration: .55, ease });
  animate(".hero-badge", { scale: [.88,1], opacity: [0,1] }, { duration: .45, ease });
  drawIcons(document.querySelector(".hero-badge"), .65);
  animate(".hero-badge svg", { scale: [1,1.12,1], opacity: [1,.75,1] }, { duration: .5, repeat: Infinity, repeatDelay: 3 });
  animate(".headline-line > span", { y: [28,0], opacity: [0,1] }, { duration: .65, delay: stagger(.09), ease });
  animate(".hero-copy p, .hero-copy .actions", { opacity: [0,1], y: [16,0] }, { duration: .6, delay: stagger(.12,{startDelay:.25}), ease });
  animate(".hero-main", { clipPath: ["inset(100% 0 0 0)","inset(0 0 0 0)"], scale: [1.06,1], opacity: [.6,1] }, { duration: .9, ease });
  animate(".hero-secondary", { scale: [.92,1], opacity: [0,1] }, { duration: .85, delay: .18, ease });
  animate(".floating-team, .floating-impact", { scale: [.85,1], opacity: [0,1] }, { type: "spring", stiffness: 175, damping: 18, delay: stagger(.12,{startDelay:.35}) });
  animate(".hero-note", { clipPath: ["inset(0 100% 0 0)","inset(0 0 0 0)"], opacity: [.5,1] }, { duration: 1.1, delay: .45, ease });
  document.querySelectorAll(".hero-visual .floating-card").forEach(card => { drawIcons(card); tilt(card, 8, -4); });
  countNumbers(document.querySelector(".hero-visual"));
  document.querySelectorAll(".button, .video-link").forEach(button => {
    button.addEventListener("pointerenter", () => animate(button, { scale: 1.03 }, { type: "spring", stiffness: 350, damping: 25 }));
    button.addEventListener("pointerleave", () => animate(button, { scale: 1 }, { type: "spring", stiffness: 350, damping: 25 }));
    button.addEventListener("pointerdown", () => animate(button, { scale: .96 }, { duration: .12 }));
    button.addEventListener("pointerup", () => animate(button, { scale: 1 }, { type: "spring" }));
  });
  document.querySelectorAll(".treatment-card").forEach(card => tilt(card, 7, -8));
  inView(".treatment-grid", () => {
    animate(".treatment-card", { opacity: [0,1], y: [30,0], scale: [.96,1] }, { duration: .55, delay: stagger(.08), ease });
  }, { amount: .15 });
  reveal(".about-photo", { clipPath: ["inset(0 0 100% 0)","inset(0 0 0 0)"], opacity: [0,1] }, { duration: .8 });
  reveal(".clinic-badge", { opacity: [0,1], x: [-24,0] });
  inView(".about-copy", () => {
    animate(".about-copy > *", { opacity: [0,1], y: [18,0] }, { duration: .6, delay: stagger(.08), ease });
  }, { amount: .2 });
  inView(".kpi-grid", entry => { 
    const element = entry.target;
    animate(element, { opacity: [0,1], scaleX: [.96,1] }, { duration: .85, ease });
    animate(".kpi-icon", { scale: [.6,1], opacity: [0,1] }, { type: "spring", stiffness: 210, damping: 20, delay: stagger(.08) });
    drawIcons(element);
    countNumbers(element);
  });
  reveal(".specialists-photo", { clipPath: ["inset(0 0 100% 0)","inset(0 0 0 0)"], opacity: [0,1] }, { duration: .8 });
  reveal(".specialists-badge", { opacity: [0,1], x: [-18,0] });
  inView(".specialists-copy", () => {
    animate(".specialists-copy > *", { opacity: [0,1], y: [16,0] }, { duration: .65, delay: stagger(.07), ease });
    animate(".specialist-step", { opacity: [0,1], x: [16,0] }, { duration: .6, delay: stagger(.1,{ startDelay:.2 }), ease });
    drawIcons(document.querySelector(".specialists-steps"));
  }, { amount: .15 });
  reveal(".team-roster h2", { opacity: [0, 1], y: [15, 0] });
  reveal(".team-card", { opacity: [0, 1], y: [20, 0], scale: [.98, 1] });
  inView(".contact-area", () => {
    animate(".contact-copy > *", { opacity: [0,1], y: [14,0] }, { duration: .6, delay: stagger(.08), ease });
    animate(".contact-item", { opacity: [0,1], x: [-14,0] }, { duration: .5, delay: stagger(.08,{startDelay:.1}), ease });
    animate(".contact-map", { opacity: [0,1], y: [18,0] }, { duration: .7, ease });
  }, { amount: .15 });
  inView(".why-grid", entry => { 
    const element = entry.target;
    animate(".why-copy > *", { opacity: [0,1], y: [18,0] }, { duration: .6, delay: stagger(.08), ease });
    animate(".feature", { opacity: [0,1], y: [22,0] }, { duration: .55, delay: stagger(.09), ease });
    drawIcons(element);
  }, { amount: .15 });
  inView(".final-banner", entry => { 
    const element = entry.target;
    animate(element, { opacity: [0,1], y: [22,0], scale: [.98,1] }, { duration: .65, ease });
    animate(".brand-symbol", { scale: [.75,1], rotate: [-12,0] }, { type: "spring", stiffness: 200, damping: 20 });
  });
  inView(".footer-line", () => animate(".footer-line a", { opacity: [0,1], y: [10,0] }, { duration: .45, delay: stagger(.055), ease }));

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: .08, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener("click", event => {
        const destination = document.querySelector(link.hash);
        if (!destination) return;
        event.preventDefault();
        lenis.scrollTo(destination, { offset: -82 });
        history.replaceState(null, "", link.hash);
      });
    });
  }
  gsap.to(".blob-blush", { scale: 1.04, rotation: 3, duration: 9, yoyo: true, repeat: -1, ease: "sine.inOut" });
  gsap.to(".blob-gold", { scale: .97, rotation: -3, duration: 9.5, yoyo: true, repeat: -1, ease: "sine.inOut" });
  gsap.to(".hero-photo", { y: 8, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: .7 } });
  gsap.to(".hero-secondary img", { y: -14, scale: 1.08, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: .7 } });
  gsap.fromTo(".clinic-photo", { scale: 1.08 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".about-photo", start: "top bottom", end: "bottom top", scrub: .9 } });
}
if (document.readyState === "complete") initialize();
else addEventListener("load", initialize, { once: true });



