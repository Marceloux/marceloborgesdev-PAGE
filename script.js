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
const heroEl = document.querySelector(".hero");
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
      // Durante o zoom do mockup, o tilt não pode brigar com o transform
      if (
        heroEl &&
        (heroEl.classList.contains("is-zooming") ||
          heroEl.classList.contains("is-zooming-mobile"))
      )
        return;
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
      if (
        heroEl &&
        (heroEl.classList.contains("is-zooming") ||
          heroEl.classList.contains("is-zooming-mobile"))
      )
        return;
      if (rafId) cancelAnimationFrame(rafId);
      element.style.transform = "";
    });
  });
}

// Teste a Bibi — chat de demonstração (respostas simuladas no front-end,
// sem backend e sem IA de verdade). Nenhum preço, prazo ou cliente inventado.
const BIBI_WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Olá, Marcelo! Testei a Bibi no seu site e quero conversar com ela de verdade no WhatsApp.",
)}`;

function bibiResponder(rawText, state) {
  const text = (rawText || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();

  const has = (...words) => words.some((w) => text.includes(w));

  // Fluxo de agendamento: a Bibi ofereceu 2 horários e aguarda a escolha
  if (state.awaitingTime) {
    if (has("10", "primeiro", "manha", "de manha")) {
      return {
        state: { awaitingTime: false },
        reply:
          "Pronto! Simulei o agendamento para amanhã às 10h. ✓\n\nLembrando: isto é uma demonstração — nenhum horário foi marcado de verdade. Para agendar para valer, é só chamar no WhatsApp.",
      };
    }
    if (has("15", "segundo", "tarde", "de tarde")) {
      return {
        state: { awaitingTime: false },
        reply:
          "Pronto! Simulei o agendamento para amanhã às 15h. ✓\n\nLembrando: isto é uma demonstração — nenhum horário foi marcado de verdade. Para agendar para valer, é só chamar no WhatsApp.",
      };
    }
    if (has("cancelar", "nao", "desist")) {
      return {
        state: { awaitingTime: false },
        reply:
          "Sem problema! O agendamento foi cancelado. Se quiser, é só pedir de novo ou falar com o Marcelo no WhatsApp.",
      };
    }
    return {
      state,
      reply:
        "Pode escolher um dos dois horários: amanhã às 10h ou às 15h. É só escrever 10h ou 15h. 🙂",
    };
  }

  if (has("humano", "atendente", "pessoa", "falar com alguem", "falar com o marcelo", "quero falar")) {
    return {
      state,
      reply:
        `Claro! Vou te passar para o Marcelo agora. É só tocar aqui: <a href="${BIBI_WHATSAPP_URL}" target="_blank" rel="noopener noreferrer">falar no WhatsApp</a> — ele responde pessoalmente.`,
    };
  }

  if (has("agendar", "agendamento", "horario", "marcar", "consulta", "marcar horario")) {
    return {
      state: { awaitingTime: true },
      reply:
        "Ótimo! Tenho dois horários livres amanhã: às 10h ou às 15h.\n\nQual você prefere? É só escrever 10h ou 15h.",
    };
  }

  if (has("preco", "custa", "custo", "valor", "quanto", "mensalidade", "plano")) {
    if (has("site", "landing", "pagina")) {
      return {
        state,
        reply:
          "A landing page sai a partir de R$ 1.500. O site institucional é sob orçamento — depende do tamanho do projeto.\n\nQuer que eu chame o Marcelo para fazer o seu orçamento?",
      };
    }
    return {
      state,
      reply:
        "A Bibi custa R$ 147/mês + R$ 497 de implantação (uma única vez).\n\nE tem o piloto de Natal: R$ 97/mês para os 3 primeiros clientes. Quer garantir uma vaga?",
    };
  }

  if (has("site", "landing", "pagina", "criar um site", "quero um site")) {
    return {
      state,
      reply:
        "A landing page sai a partir de R$ 1.500, e o site institucional é sob orçamento.\n\nO Marcelo cria páginas modernas e responsivas, focadas em transformar visita em contato no WhatsApp. Quer falar com ele?",
    };
  }

  if (has("o que voce faz", "o que faz", "funcao", "serve", "capaz", "consegue fazer", "faz o que")) {
    return {
      state,
      reply:
        "Eu atendo no WhatsApp 24h: respondo dúvidas, agendo horários, qualifico clientes e vendo — e passo para o humano só quando precisa. Basicamente, trabalho enquanto você dorme. 😊",
    };
  }

  if (has("oi", "ola", "hey", "bom dia", "boa tarde", "boa noite")) {
    return {
      state,
      reply:
        "Oi! Eu sou a Bibi. 👋\n\nPosso te falar o preço, agendar um horário ou chamar o Marcelo. O que você quer?",
    };
  }

  if (has("obrigad", "valeu", "brigad")) {
    return {
      state,
      reply:
        "Por nada! 😊 Se precisar de mais alguma coisa, estou por aqui — ou fala com o Marcelo no WhatsApp.",
    };
  }

  return {
    state,
    reply:
      "Hmm, não entendi. Aqui na demonstração eu respondo sobre o preço da Bibi, o preço do site, agendamento e falar com um humano.\n\nPode escolher uma das opções abaixo ou escrever de novo. 🙂",
  };
}

// Expõe o cérebro da demonstração para testes automatizados
window.__bibiResponder = bibiResponder;

(function initBibiChat() {
  const chatBody = document.getElementById("bibi-chat");
  const chatForm = document.getElementById("bibi-chat-form");
  const chatInput = document.getElementById("bibi-chat-text");
  if (!chatBody || !chatForm || !chatInput) return;

  let chatState = { awaitingTime: false };
  let typingTimer = null;

  const scrollChat = () => {
    chatBody.scrollTop = chatBody.scrollHeight;
  };

  const addMessage = (text, who) => {
    const bubble = document.createElement("div");
    bubble.className = `chat-msg chat-msg--${who}`;
    if (who === "bibi") {
      bubble.innerHTML = text;
    } else {
      bubble.textContent = text;
    }
    chatBody.appendChild(bubble);
    scrollChat();
    return bubble;
  };

  const bibiSay = (text) => {
    const typing = document.createElement("div");
    typing.className = "chat-msg chat-msg--bibi chat-msg--typing";
    typing.innerHTML = "<i></i><i></i><i></i>";
    chatBody.appendChild(typing);
    scrollChat();
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => {
      typing.remove();
      addMessage(text, "bibi");
    }, 800 + Math.random() * 400);
  };

  const sendUserMessage = (text) => {
    const clean = (text || "").trim();
    if (!clean) return;
    addMessage(clean, "user");
    const result = bibiResponder(clean, chatState);
    chatState = result.state;
    bibiSay(result.reply);
  };

  chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    sendUserMessage(chatInput.value);
    chatInput.value = "";
    chatInput.focus();
  });

  document.querySelectorAll("[data-chip]").forEach((chip) => {
    chip.addEventListener("click", () => sendUserMessage(chip.textContent));
  });

  // Mensagem inicial da Bibi
  setTimeout(() => {
    addMessage(
      "Oi! Eu sou a Bibi. 👋\n\nPosso te falar o preço, agendar um horário ou chamar o Marcelo. O que você quer?",
      "bibi",
    );
  }, 500);
})();

// Rolagem suave com inércia leve (estilo shader.se, adaptada): intercepta
// apenas o wheel no desktop, com mouse. Teclado, touch, barra de rolagem e
// links-âncora continuam funcionando — as âncoras animam pelo mesmo sistema.
const smoothScrollEnabled =
  window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
  !reducedMotion;

if (smoothScrollEnabled) {
  document.documentElement.classList.add("js-smooth");

  const maxScrollY = () =>
    Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  let targetY = window.scrollY;
  let currentY = window.scrollY;
  let scrollRafId = 0;
  let anchorJumpUntil = 0;

  const scrollStep = () => {
    scrollRafId = 0;
    const diff = targetY - currentY;
    if (Math.abs(diff) < 0.4) {
      currentY = targetY;
      window.scrollTo(0, currentY);
      return;
    }
    currentY += diff * 0.14;
    window.scrollTo(0, currentY);
    scrollRafId = requestAnimationFrame(scrollStep);
  };

  const kickScroll = () => {
    if (!scrollRafId) scrollRafId = requestAnimationFrame(scrollStep);
  };

  window.addEventListener(
    "wheel",
    (event) => {
      // Durante um salto de âncora, deixa o navegador terminar o movimento
      if (performance.now() < anchorJumpUntil) return;
      const scale =
        event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      targetY = Math.min(
        maxScrollY(),
        Math.max(0, targetY + event.deltaY * scale),
      );
      event.preventDefault();
      kickScroll();
    },
    { passive: false },
  );

  // Rolagem vinda de outra fonte (teclado, barra, touch): sincroniza o estado
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollRafId) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
    },
    { passive: true },
  );

  window.addEventListener("resize", () => {
    targetY = Math.min(maxScrollY(), targetY);
  });

  // Links-âncora: anima até a seção com o mesmo sistema de inércia
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    const hash = link.getAttribute("href");
    if (!hash || hash.length < 2) return;
    link.addEventListener("click", (event) => {
      const el = document.querySelector(hash);
      if (!el) return;
      event.preventDefault();
      anchorJumpUntil = performance.now() + 1200;
      targetY = Math.min(
        maxScrollY(),
        Math.max(0, el.getBoundingClientRect().top + window.scrollY - 84),
      );
      kickScroll();
      history.replaceState(null, "", hash);
    });
  });
}

// Zoom no mockup do hero ao rolar (estilo shader.se): o hero fica preso na
// tela enquanto a rolagem amplia o card do navegador até preencher a
// viewport — como entrar dentro da página — e depois dissolve para os
// serviços. Só no desktop com mouse e sem preferência por movimento reduzido.
// Reversível: rolar para cima desfaz o zoom.
const heroZoomEnabled =
  window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
  window.innerWidth > 900 &&
  !reducedMotion;

if (heroZoomEnabled && heroEl) {
  document.documentElement.classList.add("js-zoom");

  const heroPin = heroEl.parentElement;
  const browserCard = heroEl.querySelector(".browser-card");
  const heroVisual = heroEl.querySelector(".hero__visual");
  const zoomFadeEls = Array.from(
    heroEl.querySelectorAll(
      ".hero__content, .hero__divider, .scroll-hint, .visual-orbit, .floating-card, .hero__glow",
    ),
  );

  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const smooth01 = (a, b, x) => {
    const t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };

  let pinRange = 1;
  let scaleMax = 1;
  let zoomTx = 0;
  let zoomTy = 0;
  let measured = false;
  let lastState = "";

  function measureZoom() {
    // Mede com o hero no topo (estático em scroll 0 ou fixo durante o pin)
    if (window.scrollY > pinRange) return;
    pinRange = Math.max(1, heroPin.offsetHeight - window.innerHeight);
    const vr = heroVisual.getBoundingClientRect();
    const cw = browserCard.offsetWidth;
    const ch = browserCard.offsetHeight;
    const cx = vr.left + browserCard.offsetLeft + cw / 2;
    const cy = vr.top + browserCard.offsetTop + ch / 2;
    scaleMax =
      Math.max(window.innerWidth / cw, window.innerHeight / ch) * 1.06;
    zoomTx = window.innerWidth / 2 - cx;
    zoomTy = window.innerHeight / 2 - cy;
    measured = true;
  }

  function clearZoomStyles() {
    heroEl.classList.remove("is-pinned", "is-zooming");
    browserCard.style.transform = "";
    browserCard.style.opacity = "";
    zoomFadeEls.forEach((el) => {
      el.style.opacity = "";
    });
    heroEl.style.removeProperty("--zoom-fade");
    lastState = "";
  }

  measureZoom();
  // Re-mede depois da entrada (reveal) e do carregamento das fontes
  setTimeout(measureZoom, 1000);
  window.addEventListener("load", measureZoom);
  window.addEventListener("resize", () => {
    if (window.innerWidth <= 900) {
      // Janela estreitou: desliga o zoom e devolve o hero ao normal
      document.documentElement.classList.remove("js-zoom");
      clearZoomStyles();
      measured = false;
      return;
    }
    document.documentElement.classList.add("js-zoom");
    measured = false;
    measureZoom();
  });

  function zoomTick() {
    if (document.documentElement.classList.contains("js-zoom")) {
      if (!measured) measureZoom();
      const p = clamp01(window.scrollY / pinRange);
      const z = smooth01(0, 0.7, p);
      const fade = clamp01(p / 0.3);
      const out = smooth01(0.85, 1, p);
      const pinned = window.scrollY <= pinRange;

      const state = [
        p.toFixed(4),
        z.toFixed(4),
        fade.toFixed(4),
        out.toFixed(4),
        pinned,
      ].join("|");
      if (state !== lastState) {
        lastState = state;
        heroEl.classList.toggle("is-pinned", pinned);
        heroEl.classList.toggle("is-zooming", pinned && p > 0.005);
        heroEl.style.setProperty("--zoom-fade", fade.toFixed(3));
        if (z > 0) {
          browserCard.style.transform =
            `translate(${(zoomTx * z).toFixed(1)}px, ${(zoomTy * z).toFixed(1)}px) ` +
            `perspective(1200px) rotateY(${(-7 * (1 - z)).toFixed(2)}deg) ` +
            `rotateX(${(2 * (1 - z)).toFixed(2)}deg) ` +
            `scale(${(1 + (scaleMax - 1) * z).toFixed(3)})`;
          browserCard.style.opacity = (1 - out).toFixed(3);
        } else {
          browserCard.style.transform = "";
          browserCard.style.opacity = "";
        }
        const fadeOpacity =
          fade >= 1 ? "0" : fade <= 0 ? "" : (1 - fade).toFixed(3);
        zoomFadeEls.forEach((el) => {
          el.style.opacity = fadeOpacity;
        });
      }
    }
    requestAnimationFrame(zoomTick);
  }
  requestAnimationFrame(zoomTick);
}

// Zoom no mockup do hero no celular (touch / telas <= 900px): o mesmo efeito
// do desktop, mas sem pin e sem travar a rolagem nativa de toque. O zoom é
// guiado só pela posição do scroll (transform/opacity), com escala final
// menor (~1,8–2,2×) — o mockup cresce enquanto o hero rola para fora da
// tela e dissolve para os serviços. Reversível: rolar para cima desfaz.
// Não ativa quando o zoom de desktop está ativo, nem com movimento reduzido.
if (heroEl && heroEl.querySelector(".browser-card")) {
  const mobileCard = heroEl.querySelector(".browser-card");
  const mobileFadeEls = Array.from(
    heroEl.querySelectorAll(
      ".hero__content, .hero__divider, .scroll-hint, .visual-orbit, .floating-card, .hero__glow",
    ),
  );
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;

  const clamp01m = (v) => Math.min(1, Math.max(0, v));
  const smooth01m = (a, b, x) => {
    const t = clamp01m((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };

  let mobileMeasured = false;
  let mobileBaseCX = 0;
  let mobileBaseCY = 0;
  let mobileScaleMax = 1.8;
  let lastMobileState = "";

  function clearMobileZoom() {
    heroEl.classList.remove("is-zooming-mobile");
    mobileCard.style.transform = "";
    mobileCard.style.opacity = "";
    mobileFadeEls.forEach((el) => {
      el.style.opacity = "";
    });
    heroEl.style.removeProperty("--zoom-fade");
    mobileMeasured = false;
    lastMobileState = "";
  }

  // Mede a posição natural do card (sem transform inline aplicado).
  // Só é válido medir quando o transform está limpo.
  function measureMobileZoom() {
    const r = mobileCard.getBoundingClientRect();
    mobileBaseCX = r.left + r.width / 2;
    mobileBaseCY = r.top + r.height / 2 + window.scrollY;
    mobileScaleMax = Math.min(
      2.2,
      Math.max(1.8, (window.innerWidth / r.width) * 1.05),
    );
    mobileMeasured = true;
  }

  function updateMobileZoomGate() {
    const desktopActive =
      document.documentElement.classList.contains("js-zoom");
    const shouldBeActive =
      !reducedMotion &&
      !desktopActive &&
      (coarsePointer || window.innerWidth <= 900);
    document.documentElement.classList.toggle(
      "js-zoom-mobile",
      shouldBeActive,
    );
    if (!shouldBeActive) clearMobileZoom();
  }

  updateMobileZoomGate();
  // Re-mede depois do carregamento das fontes e ao mudar a janela
  setTimeout(() => {
    mobileMeasured = false;
  }, 1000);
  window.addEventListener("load", () => {
    mobileMeasured = false;
  });
  window.addEventListener("resize", () => {
    clearMobileZoom();
    updateMobileZoomGate();
  });

  function mobileZoomTick() {
    if (document.documentElement.classList.contains("js-zoom-mobile")) {
      const vh = window.innerHeight;
      const rect = heroEl.getBoundingClientRect();
      if (rect.bottom < -40 || rect.top > vh + 40) {
        if (lastMobileState !== "") clearMobileZoom();
      } else {
        // Mede só com o transform limpo, senão a base fica contaminada
        if (!mobileMeasured && mobileCard.style.transform === "") {
          measureMobileZoom();
        }
        if (mobileMeasured) {
          const p = clamp01m(-rect.top / (vh * 0.8));
          const z = smooth01m(0, 0.7, p);
          const fade = clamp01m(p / 0.3);
          const out = smooth01m(0.85, 1, p);
          const state = [
            p.toFixed(4),
            z.toFixed(4),
            fade.toFixed(4),
            out.toFixed(4),
          ].join("|");
          if (state !== lastMobileState) {
            lastMobileState = state;
            const zooming = p > 0.005;
            heroEl.classList.toggle("is-zooming-mobile", zooming);
            heroEl.style.setProperty("--zoom-fade", fade.toFixed(3));
            if (z > 0) {
              const tx = window.innerWidth / 2 - mobileBaseCX;
              const ty = vh / 2 - (mobileBaseCY - window.scrollY);
              mobileCard.style.transform =
                `translate(${(tx * z).toFixed(1)}px, ${(ty * z).toFixed(1)}px) ` +
                `translateX(50%) ` +
                `scale(${(1 + (mobileScaleMax - 1) * z).toFixed(3)})`;
              mobileCard.style.opacity = (1 - out).toFixed(3);
            } else {
              mobileCard.style.transform = "";
              mobileCard.style.opacity = "";
            }
            const fadeOpacity =
              fade >= 1 ? "0" : fade <= 0 ? "" : (1 - fade).toFixed(3);
            mobileFadeEls.forEach((el) => {
              el.style.opacity = fadeOpacity;
            });
          }
        }
      }
    }
    requestAnimationFrame(mobileZoomTick);
  }
  requestAnimationFrame(mobileZoomTick);
}
