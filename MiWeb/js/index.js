/**
 * =========================================================
 * CutLab - index.js
 * Estructura ordenada y comentada por secciones
 * (Misma lógica, código más claro y mantenible)
 * =========================================================
 */

document.addEventListener("DOMContentLoaded", () => {
  // =======================================================
  // 0) CONSTANTES / SELECTORES
  // =======================================================
  const SELECTORS = {
    faders: ".fade-in",
    pricingToggleBtns: ".toggle-pricing button",
    priceStarter: ".pricing-card.starter .price",
    pricePro: ".pricing-card.pro .price",
    pricePremium: ".pricing-card.premium .price",
    form: "#contactForm",
    logoFab: ".logo-fab",
  };

  // =======================================================
  // 1) FADE-IN ON SCROLL (IntersectionObserver)
  //    - Revela elementos con .fade-in cuando entran al viewport
  // =======================================================
  (function fadeInOnScroll() {
    const faders = document.querySelectorAll(SELECTORS.faders);
    if (!faders.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target); // opcional: deja de observar tras mostrar
          }
        });
      },
      { threshold: 0.2 } // dispara cuando el 20% del elemento es visible
    );

    faders.forEach((el) => io.observe(el));
  })();

  // =======================================================
  // 2) TOGGLE PRICING (Monthly / Annually)
  //    - Cambia los precios mostrados en las tarjetas
  // =======================================================
  (function pricingToggle() {
    const toggleButtons = document.querySelectorAll(SELECTORS.pricingToggleBtns);
    if (!toggleButtons.length) return;

    const prices = {
      monthly: {
        starter: "$600/mo",
        pro: "$1999/mo",
        premium: "Let’s talk",
      },
      annually: {
        starter: "$4200/yr",
        pro: "$13,990/yr",
        premium: "Let’s talk",
      },
    };

    const starterPriceEl = document.querySelector(SELECTORS.priceStarter);
    const proPriceEl = document.querySelector(SELECTORS.pricePro);
    const premiumPriceEl = document.querySelector(SELECTORS.pricePremium);

    toggleButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        // Estado visual activo
        toggleButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        // Define el plan a mostrar
        const isAnnual = btn.textContent.includes("Annually");
        const planType = isAnnual ? "annually" : "monthly";

        // Actualiza textos de precios
        if (starterPriceEl) starterPriceEl.textContent = prices[planType].starter;
        if (proPriceEl) proPriceEl.textContent = prices[planType].pro;
        if (premiumPriceEl) premiumPriceEl.textContent = prices[planType].premium;
      });
    });
  })();

  // =======================================================
  // 3) CONTACT FORM (manejo básico de envío)
  //    - Previene envío por defecto, muestra confirmación
  // =======================================================
  (function contactFormHandler() {
    const form = document.querySelector(SELECTORS.form);
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      // Recolección simple de datos
      const name = form.querySelector('input[placeholder="Your Name"]')?.value.trim() || "";
      const email = form.querySelector('input[type="email"]')?.value.trim() || "";
      const company = form.querySelector('input[placeholder="Company"]')?.value.trim() || "";
      const budget = form.querySelector("select")?.value || "";
      const message = form.querySelector("textarea")?.value.trim() || "";

      // Aquí podrías enviar a tu backend con fetch()
      console.log("Form submitted:", { name, email, company, budget, message });

      alert(`✅ Thank you, ${name || "there"}! Your message has been sent.`);
      form.reset();
    });
  })();

  // =======================================================
  // 4) FLOATING LOGO (mostrar sólo tras hacer scroll)
  //    - Añade/quita la clase .show según el desplazamiento
  // =======================================================
  (function floatingLogoOnScroll() {
    const logoFab = document.querySelector(SELECTORS.logoFab);
    if (!logoFab) return;

    const onScroll = () => {
      if (window.scrollY > 100) {
        logoFab.classList.add("show");
      } else {
        logoFab.classList.remove("show");
      }
    };

    // Estado inicial + listener
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  })();
});
// =======================================================
// 5) WHATSAPP WIDGET (late-init robusto, sin warnings)
// =======================================================
(function whatsappWidget() {
  const MAX = 1000;

  function init() {
    const waBtn  = document.querySelector('.fab.wa');
    const panel  = document.querySelector('.wa-panel');
    if (!waBtn || !panel) return false; // aún no está en DOM

    const closeBtn   = panel.querySelector('.wa-close');
    const waSendBtn  = panel.querySelector('.wa-send');  // <-- rename
    const input      = panel.querySelector('.wa-text');
    const counter    = panel.querySelector('.wa-count');

    const resetEditor = () => {
  if (input) input.value = '';
  if (counter) counter.textContent = `0/${MAX}`;
};

const openPanel  = () => {
  panel.classList.add('open');
  setTimeout(() => input?.focus(), 0);
};

const closePanel = () => {
  panel.classList.remove('open');
  resetEditor(); // ← limpia al cerrar
};

waBtn.addEventListener('click', (e) => {
  e.preventDefault();
  if (panel.classList.contains('open')) {
    closePanel();   // cierra + limpia
  } else {
    openPanel();    // abre y enfoca
  }
});


    closeBtn?.addEventListener('click', (e) => { e.preventDefault(); closePanel(); });

    input?.addEventListener('input', () => {
      if (input.value.length > MAX) input.value = input.value.slice(0, MAX);
      if (counter) counter.textContent = `${input.value.length}/${MAX}`;
    });

    // Enviar por WhatsApp (usa wa.me y el número del data-attribute)
    waSendBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      const text = (input?.value || '').trim();
      if (!text) { input?.focus(); return; }

      const waNumber = (waBtn.getAttribute('data-wa-number') || '').replace(/\D/g,''); // <-- usa waBtn
      if (!waNumber) { alert('Falta configurar el número de WhatsApp.'); return; }

      const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
      const win = window.open(url, '_blank'); // abre en nueva pestaña
      if (!win) window.location.href = url;   // fallback si bloquea popups
    });

    // Cerrar con Escape o clic fuera (sin cerrarse sobre el botón/panel)
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePanel(); });
    document.addEventListener('click', (e) => {
      if (panel.contains(e.target) || waBtn.contains(e.target)) return;
      closePanel();
    });

    return true;
  }

  // Intenta iniciar; si aún no están los nodos, reintenta al load
  if (!init()) {
    const tryInit = () => { if (init()) window.removeEventListener('load', tryInit); };
    window.addEventListener('load', tryInit, { once: true });
  }
})();

//======= PARA INSTAGRAM =======
(function igDeepLink(){
  const ig = document.querySelector('.fab.ig');
  if (!ig) return;
  ig.addEventListener('click', (e) => {
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const deep = ig.getAttribute('data-mobile');
    if (!isMobile || !deep) return; // en desktop queda igual
    e.preventDefault();
    const openDeep = window.open(deep, '_self'); // intenta app
    // fallback a la web si la app no responde
    setTimeout(() => { window.open(ig.href, '_blank'); }, 700);
  });
})();

// =======================================================
// 6) MENÚ HAMBURGUESA (mobile)
// =======================================================
(function mobileNav(){
  const toggle = document.querySelector('.nav-toggle');
  const menu   = document.getElementById('primary-nav');
  if (!toggle || !menu) return;

  const open = () => {
    menu.classList.add('open');
    toggle.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
  };
  const close = () => {
    menu.classList.remove('open');
    toggle.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  };

  toggle.addEventListener('click', (e) => {
    e.preventDefault();
    (menu.classList.contains('open') ? close : open)();
  });

  // Cerrar al elegir una opción
  menu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => close());
  });

  // Cerrar con Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });

  // Cerrar si crecen la pantalla >768 (evita quedarse abierto al rotar)
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) close();
  }, { passive:true });
})();
