const reviews = [
  { name: "Nivaldo P.", initials: "NP", text: "Destacou a cordialidade da recepção, a competência profissional e a sua recuperação." },
  { name: "Jucimar R.", initials: "JR", text: "Elogiou os profissionais, o atendimento e o resultado do tratamento." },
  { name: "Mika N.", initials: "MN", text: "Compartilhou sua experiência de recuperação após uma lesão no joelho durante o futebol." },
  { name: "Avaliação no Google", initials: "G", text: "Relatou que a clínica possui um espaço tranquilo e uma equipe que trata todos com respeito." }
];

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let currentReview = 0;
let motion;
const grid = document.querySelector("#review-grid");
const dots = document.querySelector(".dots");

function renderReviews(animate = false) {
  const indexes = [(currentReview + reviews.length - 1) % reviews.length, currentReview, (currentReview + 1) % reviews.length];
  grid.replaceChildren(...indexes.map((index, position) => {
    const review = reviews[index];
    const card = document.createElement("article");
    card.className = "review-card" + (position === 1 ? " featured" : "");
    card.innerHTML = '<div class="avatar" aria-hidden="true"></div><h3></h3><p></p><div class="stars" aria-label="5 estrelas">★★★★★</div>';
    card.querySelector(".avatar").textContent = review.initials;
    card.querySelector("h3").textContent = review.name;
    card.querySelector("p").textContent = review.text;
    return card;
  }));
  dots.querySelectorAll("button").forEach((button, index) => {
    button.classList.toggle("active", index === currentReview);
    button.setAttribute("aria-current", index === currentReview ? "true" : "false");
  });
  if (animate && motion && !reducedMotion) {
    motion.animate(grid.querySelectorAll(".review-card"), { opacity: [0.45, 1], y: [12, 0] }, { duration: .4, delay: motion.stagger(.06) });
    motion.animate(grid.querySelector(".featured"), { scale: [.94, 1.06] }, { type: "spring", stiffness: 180, damping: 20 });
  }
}
reviews.forEach((review, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", "Exibir depoimento " + (index + 1));
  button.addEventListener("click", () => {
    currentReview = index;
    renderReviews(true);
  });
  dots.append(button);
});
renderReviews();

const menu = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#navigation");
function closeMenu() {
  navigation.classList.remove("open");
  menu.setAttribute("aria-expanded", "false");
  menu.setAttribute("aria-label", "Abrir menu");
}
menu.addEventListener("click", () => {
  const expanded = navigation.classList.toggle("open");
  menu.setAttribute("aria-expanded", String(expanded));
  menu.setAttribute("aria-label", expanded ? "Fechar menu" : "Abrir menu");
});
navigation.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });
document.querySelector("#booking-form").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const message = "Olá, Instituto Trata! Gostaria de solicitar um horário de avaliação.\nNome: " + data.get("name") + "\nE-mail: " + data.get("email") + (data.get("message") ? "\nMensagem: " + data.get("message") : "");
  const status = document.querySelector(".form-status");
  status.textContent = "Continue pelo WhatsApp para confirmar o envio.";
  window.open("https://wa.me/5532999132037?text=" + encodeURIComponent(message), "_blank", "noopener,noreferrer");
});
function headerScroll() {
  document.querySelector("header").classList.toggle("scrolled", scrollY > 40);
}
addEventListener("scroll", headerScroll, { passive: true });
headerScroll();

async function initializeAnimations() {
  if (window.lucide) window.lucide.createIcons();
  if (reducedMotion) return;
  try {
    motion = await import("https://cdn.jsdelivr.net/npm/motion@11.18.2/+esm");
  } catch {
    return;
  }
  const { animate, inView, stagger } = motion;
  const ease = [.22, 1, .36, 1];
  const appear = (target, options = {}) => {
    inView(target, element => {
      animate(element, { opacity: [0, 1], y: [options.y ?? 24, 0], x: [options.x ?? 0, 0] }, { duration: options.duration ?? .55, ease });
    }, { amount: .2 });
  };
  animate(".hero h1>span>span", { y: [28, 0], opacity: [0, 1] }, { duration: .65, delay: stagger(.09), ease });
  animate([".hero-description", ".hero-actions"].join(","), { y: [16, 0], opacity: [0, 1] }, { duration: .55, delay: stagger(.08, { startDelay: .24 }), ease });
  animate(".hero-photo-motion", { scale: [1.05, 1], opacity: [.6, 1] }, { duration: .9, ease });
  document.querySelectorAll(".pill").forEach(button => {
    button.addEventListener("pointerenter", () => animate(button, { scale: 1.03 }, { type: "spring", stiffness: 350, damping: 25 }));
    button.addEventListener("pointerleave", () => animate(button, { scale: 1 }, { type: "spring", stiffness: 350, damping: 25 }));
    button.addEventListener("pointerdown", () => animate(button, { scale: .97 }, { duration: .12 }));
    button.addEventListener("pointerup", () => animate(button, { scale: 1 }, { type: "spring" }));
  });
  inView(".service-grid", () => {
    animate(".service-card", { opacity: [0, 1], y: [24, 0] }, { duration: .55, delay: stagger(.07), ease });
    document.querySelectorAll(".service-card svg :is(path,line,rect,circle,polyline,polygon)").forEach(path => {
      if (typeof path.getTotalLength !== "function") return;
      const length = path.getTotalLength();
      path.style.strokeDasharray = length;
      animate(path, { strokeDashoffset: [length, 0] }, { duration: .8, ease });
    });
  }, { amount: .2 });
  document.querySelectorAll(".service-card").forEach(card => {
    card.addEventListener("pointerenter", () => animate(card, { y: -6 }, { type: "spring", stiffness: 280, damping: 25 }));
    card.addEventListener("pointerleave", () => animate(card, { y: 0 }, { type: "spring", stiffness: 280, damping: 25 }));
  });
  inView(".benefits-content", () => {
    animate(".benefits-photo", { clipPath: ["inset(0 0 100% 0)", "inset(0 0 0% 0)"] }, { duration: .75, ease });
    animate(".benefits-copy li", { opacity: [0, 1], y: [12, 0] }, { duration: .5, delay: stagger(.08), ease });
    animate(".benefits-copy li svg", { scale: [.6, 1] }, { duration: .5, delay: stagger(.08), ease });
  });
  appear(".recovery-copy", { duration: .6 });
  inView(".review-grid", () => renderReviews(true));
  appear(".booking-card", { x: 24, y: 0, duration: .6 });
  appear(".footer-about", { y: 20 });
  inView(".footer-details", () => animate(".footer-details>div", { opacity: [0, 1], y: [18, 0] }, { duration: .55, delay: stagger(.06), ease }));
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: .08, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener("click", event => {
      const destination = document.querySelector(link.getAttribute("href"));
      if (destination) { event.preventDefault(); lenis.scrollTo(destination, { offset: -75 }); history.replaceState(null, "", link.getAttribute("href")); }
    }));
  }
  gsap.to(".hero-photo", { y: 36, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: .6 } });
  gsap.to(".wave-back", { x: -26, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: .6 } });
  gsap.to(".wave-front", { x: 18, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: .6 } });
  gsap.fromTo(".blob", { y: -20 }, { y: 20, ease: "none", scrollTrigger: { trigger: ".services", scrub: 1 } });
  gsap.fromTo(".recovery-photo", { scale: 1.08 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".recovery", start: "top bottom", end: "bottom top", scrub: .8 } });
}
if (document.readyState === "complete") initializeAnimations();
else window.addEventListener("load", initializeAnimations, { once: true });
