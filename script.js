const WHATSAPP_NUMBER = "5511995004187";
const DEFAULT_WHATSAPP_MESSAGE =
  "Olá, Marcelo! Vi seu site e gostaria de conversar sobre a criação de um projeto.";

document.querySelectorAll("[data-whatsapp]").forEach((link) => {
  const message =
    link.getAttribute("data-whatsapp-message") || DEFAULT_WHATSAPP_MESSAGE;
  link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    message,
  )}`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
});

document.getElementById("current-year").textContent = new Date().getFullYear();

const header = document.querySelector(".header");
const menuButton = document.querySelector(".menu-button");
const nav = document.querySelector(".nav");

const updateHeader = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 14);
};

const closeMenu = () => {
  nav.classList.remove("is-open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Abrir menu");
  document.body.classList.remove("menu-open");
};

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";

  menuButton.setAttribute("aria-expanded", String(!isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Fechar menu" : "Fechar menu");
  nav.classList.toggle("is-open", !isOpen);
  document.body.classList.toggle("menu-open", !isOpen);
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -30px",
    },
  );

  revealElements.forEach((element) => observer.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

// Animação em cascata: cards do mesmo grupo entram um após o outro
const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

if (!reducedMotion) {
  const groups = [
    ".service-grid",
    ".process-grid",
    ".portfolio-grid",
    ".benefit-list",
  ];
  groups.forEach((selector) => {
    document.querySelectorAll(selector).forEach((group) => {
      group.querySelectorAll(".reveal").forEach((element, index) => {
        element.style.transitionDelay = `${Math.min(index * 90, 360)}ms`;
      });
    });
  });
}

// Barra de progresso do scroll
const scrollProgress = document.getElementById("scroll-progress");
let progressTicking = false;

const updateProgress = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const progress = max > 0 ? (window.scrollY / max) * 100 : 0;
  scrollProgress.style.width = `${progress}%`;
  progressTicking = false;
};

window.addEventListener(
  "scroll",
  () => {
    if (progressTicking) return;
    progressTicking = true;
    requestAnimationFrame(updateProgress);
  },
  { passive: true },
);
updateProgress();

// Tilt 3D nos cards — reage ao mouse, só em dispositivos com mouse
// e sem preferência por movimento reduzido
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

if (finePointer.matches && !reducedMotion) {
  document.querySelectorAll("[data-tilt]").forEach((element) => {
    const base = element.getAttribute("data-tilt-base") || "";
    const desktopOnly = element.hasAttribute("data-tilt-desktop-only");
    let rafId = null;

    element.addEventListener("mousemove", (event) => {
      if (desktopOnly && window.innerWidth <= 900) return;
      const rect = element.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        element.style.transform =
          `${base} rotateY(${x * 8}deg) rotateX(${y * -8}deg)`.trim();
      });
    });

    element.addEventListener("mouseleave", () => {
      if (rafId) cancelAnimationFrame(rafId);
      element.style.transform = "";
    });
  });
}
