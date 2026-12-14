/* GetVision — Landing interactions */
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  $("#year").textContent = new Date().getFullYear();

  /* Links "Entrar"/"Cadastrar" apontam para o sistema (meta app-url) */
  const appUrl = ($('meta[name="app-url"]')?.content || "").replace(/\/$/, "");
  if (appUrl) $$('a[href="/login"], a[href="/register"]').forEach((a) => { a.href = appUrl + a.getAttribute("href"); });

  /* ---- Nav: estado ao rolar, esconder ao descer, menu mobile ---- */
  const nav = $("#nav");
  const progress = $(".scroll-progress");
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.setProperty("--p", max > 0 ? y / max : 0);
    nav.classList.toggle("scrolled", y > 20);
    nav.classList.toggle("hide", y > 400 && y > lastY && !nav.classList.contains("open"));
    lastY = y;
    parallax();
    stepsLine();
  };

  const toggle = $(".nav-toggle");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
  $$(".nav-links a").forEach((a) => a.addEventListener("click", () => { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", false); }));

  /* Link ativo conforme a seção visível */
  const links = $$(".nav-links a");
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === `#${e.target.id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  links.forEach((l) => { const s = $(l.getAttribute("href")); if (s) spy.observe(s); });

  /* ---- Reveal on scroll ---- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal, .reveal-mask, .step").forEach((el) => io.observe(el));

  /* ---- Contadores do mockup ---- */
  const money = new Intl.NumberFormat("pt-BR");
  const runCounters = (root) => {
    $$("[data-count]", root).forEach((el) => {
      const target = +el.dataset.count;
      const isMoney = el.dataset.format === "money";
      const dur = 1800, start = performance.now() + 700;
      const tick = (now) => {
        const t = Math.min(Math.max((now - start) / dur, 0), 1);
        const v = Math.round(target * (1 - Math.pow(1 - t, 4)));
        el.textContent = isMoney ? money.format(v) : v;
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  };
  const mockup = $(".mockup");
  $$(".bars span").forEach((b, i) => b.style.setProperty("--i", i));
  new IntersectionObserver(([e], obs) => {
    if (!e.isIntersecting) return;
    mockup.classList.add("in");
    runCounters(mockup);
    obs.disconnect();
  }, { threshold: 0.3 }).observe(mockup);

  /* ---- Olho do logo segue o cursor ---- */
  const eye = $(".eye");
  const pupil = $(".eye-pupil");
  if (eye && !reduced) {
    window.addEventListener("pointermove", (ev) => {
      const r = eye.getBoundingClientRect();
      const dx = ev.clientX - (r.left + r.width / 2);
      const dy = ev.clientY - (r.top + r.height / 2);
      const a = Math.atan2(dy, dx);
      const d = Math.min(Math.hypot(dx, dy) / 30, 1);
      pupil.style.transform = `translate(${Math.cos(a) * 22 * d}px, ${Math.sin(a) * 10 * d}px)`;
    }, { passive: true });
  }

  /* ---- Tilt 3D ---- */
  if (fine && !reduced) {
    $$("[data-tilt]").forEach((card) => {
      const max = card.classList.contains("mockup") ? 8 : 6;
      card.addEventListener("pointermove", (ev) => {
        const r = card.getBoundingClientRect();
        const px = (ev.clientX - r.left) / r.width - 0.5;
        const py = (ev.clientY - r.top) / r.height - 0.5;
        card.style.setProperty("--ry", `${px * max}deg`);
        card.style.setProperty("--rx", `${-py * max}deg`);
      });
      card.addEventListener("pointerleave", () => { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); });
    });

    /* Botões magnéticos */
    $$(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (ev) => {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty("--mx", `${(ev.clientX - r.left - r.width / 2) * 0.18}px`);
        btn.style.setProperty("--my", `${(ev.clientY - r.top - r.height / 2) * 0.28}px`);
      });
      btn.addEventListener("pointerleave", () => { btn.style.setProperty("--mx", "0px"); btn.style.setProperty("--my", "0px"); });
    });

    /* Spotlight nos cards de recursos */
    $$(".feature").forEach((f) => f.addEventListener("pointermove", (ev) => {
      const r = f.getBoundingClientRect();
      f.style.setProperty("--x", `${ev.clientX - r.left}px`);
      f.style.setProperty("--y", `${ev.clientY - r.top}px`);
    }));
  }

  /* ---- Parallax da foto ---- */
  const pImgs = $$("[data-parallax]");
  function parallax() {
    if (reduced) return;
    pImgs.forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const center = r.top + r.height / 2 - innerHeight / 2;
      img.style.setProperty("--py", `${-center * +img.dataset.parallax - r.height * 0.08}px`);
    });
  }

  /* ---- Linha de progresso dos passos ---- */
  const steps = $(".steps");
  const line = $(".steps-line");
  function stepsLine() {
    if (!steps) return;
    const r = steps.getBoundingClientRect();
    const p = Math.min(Math.max((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3), 0), 1);
    line.style.setProperty("--lp", p);
  }

  /* ---- FAQ com abrir/fechar animado ---- */
  $$(".faq details").forEach((d) => {
    const sum = $("summary", d);
    sum.addEventListener("click", (ev) => {
      ev.preventDefault();
      if (d.open) {
        d.classList.add("closing");
        setTimeout(() => { d.open = false; d.classList.remove("closing"); }, 420);
      } else {
        $$(".faq details[open]").forEach((o) => { o.classList.add("closing"); setTimeout(() => { o.open = false; o.classList.remove("closing"); }, 420); });
        d.open = true;
        requestAnimationFrame(() => d.classList.add("opening"));
        setTimeout(() => d.classList.remove("opening"), 500);
      }
    });
  });

  window.addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
})();
