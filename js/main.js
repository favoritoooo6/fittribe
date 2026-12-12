(function () {
  const header = document.querySelector("[data-site-header]");
  const navToggle = document.querySelector("[data-nav-toggle]");
  const navPanel = document.querySelector("[data-nav-panel]");
  const navBackdrop = document.querySelector("[data-nav-backdrop]");
  const navLinks = document.querySelectorAll("[data-nav-link]");
  const anchorLinks = document.querySelectorAll('a[href^="#"]');
  const sections = document.querySelectorAll("section[id]");

  const programTrack = document.querySelector(".programs__track");
  const programCards = programTrack
    ? Array.from(programTrack.querySelectorAll(".program-card"))
    : [];
  const programPrev = document.getElementById("programs-prev");
  const programNext = document.getElementById("programs-next");

  const authPanel = document.querySelector("[data-auth-panel]");
  const authBackdrop = document.querySelector("[data-auth-backdrop]");
  const authCloseButtons = document.querySelectorAll("[data-auth-close]");
  const authOpenButtons = document.querySelectorAll("[data-auth-open]");
  const authTabButtons = document.querySelectorAll("[data-auth-tab]");
  const authTabFocusButtons = document.querySelectorAll("[data-auth-tab-focus]");
  const authForms = document.querySelectorAll("[data-auth-form]");
  const authMessage = document.querySelector("[data-auth-message]");

  const benefitsHub = document.querySelector(".benefits__hub");
  const benefitsSvg = document.querySelector(".benefits__lines");
  const benefitsCenter = document.querySelector(".benefits__center");
  const benefitNodes = document.querySelectorAll(".benefit-node[data-benefit-line]");

  let programIndex = 1;
  let programHoverLock = false;
  let lastAuthTrigger = null;

  function getHeaderOffset() {
    return header ? header.offsetHeight + 8 : 0;
  }

  function scrollToHash(hash, behavior = "smooth") {
    if (!hash || hash === "#") return;
    const target = document.querySelector(hash);
    if (!target) return;
    const top =
      target.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
    window.scrollTo({ top: Math.max(0, top), behavior });
  }

  function closeNav() {
    if (!navPanel || !navToggle) return;
    navPanel.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
  }

  function openNav() {
    if (!navPanel || !navToggle) return;
    navPanel.classList.add("is-open");
    navToggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("nav-open");
  }

  function handleStickyHeader() {
    if (!header) return;
    header.classList.toggle("header--scrolled", window.scrollY > 50);
  }

  function setActiveNavLink(id) {
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
    });
  }

  function updateActiveNavLink() {
    const offset = getHeaderOffset() + 80;
    let currentId = "home";
    sections.forEach((section) => {
      const top = section.getBoundingClientRect().top;
      if (top <= offset) currentId = section.id;
    });
    setActiveNavLink(currentId);
  }

  function setProgramActiveCard(index) {
    programCards.forEach((card, i) => {
      card.classList.toggle("is-active", i === index);
    });
  }

  function updateProgramButtons() {
    if (!programPrev || !programNext) return;
    programPrev.disabled = programIndex <= 0;
    programNext.disabled = programIndex >= programCards.length - 1;
  }

  function scrollProgramToIndex(index) {
    if (!programTrack || !programCards.length) return;
    programIndex = Math.max(0, Math.min(index, programCards.length - 1));
    const left = programCards[programIndex].offsetLeft;
    programTrack.scrollTo({ left, behavior: "smooth" });
    if (!programHoverLock) setProgramActiveCard(programIndex);
    updateProgramButtons();
  }

  anchorLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      closeNav();
      scrollToHash(href);
      history.pushState(null, "", href);
    });
  });

  if (navToggle) {
    navToggle.addEventListener("click", () => {
      if (navPanel.classList.contains("is-open")) closeNav();
      else openNav();
    });
  }

  if (navBackdrop) {
    navBackdrop.addEventListener("click", closeNav);
  }

  function setAuthTab(mode) {
    const isLogin = mode === "login";
    authTabButtons.forEach((btn) => {
      const active = btn.getAttribute("data-auth-tab") === mode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    authForms.forEach((form) => {
      const show = form.getAttribute("data-auth-form") === mode;
      form.classList.toggle("is-hidden", !show);
      form.hidden = !show;
    });
    if (authMessage) {
      authMessage.hidden = true;
      authMessage.textContent = "";
    }
  }

  function openAuth(mode) {
    if (!authPanel) return;
    if (document.activeElement instanceof HTMLElement) {
      lastAuthTrigger = document.activeElement;
    }
    closeNav();
    setAuthTab(mode === "register" ? "register" : "login");
    authPanel.classList.add("is-open");
    authPanel.setAttribute("aria-hidden", "false");
    if (authBackdrop) {
      authBackdrop.classList.add("is-open");
      authBackdrop.setAttribute("aria-hidden", "false");
    }
    document.body.classList.add("auth-open");
    const panel = authPanel.querySelector(
      `[data-auth-form="${mode === "register" ? "register" : "login"}"]`
    );
    const firstInput = panel && panel.querySelector("input");
    if (firstInput) setTimeout(() => firstInput.focus(), 300);
  }

  function closeAuth() {
    if (!authPanel || !authPanel.classList.contains("is-open")) return;

    const focused = document.activeElement;
    const restore =
      lastAuthTrigger && document.contains(lastAuthTrigger)
        ? lastAuthTrigger
        : null;

    if (focused instanceof HTMLElement && authPanel.contains(focused)) {
      if (restore && typeof restore.focus === "function") {
        restore.focus({ preventScroll: true });
      } else {
        focused.blur();
      }
    }

    authPanel.classList.remove("is-open");
    authPanel.setAttribute("aria-hidden", "true");
    if (authBackdrop) {
      authBackdrop.classList.remove("is-open");
      authBackdrop.setAttribute("aria-hidden", "true");
    }
    document.body.classList.remove("auth-open");
  }

  function showAuthMessage(text) {
    if (!authMessage) return;
    authMessage.textContent = text;
    authMessage.hidden = false;
  }

  function rectEdgeTowardPoint(rect, targetX, targetY) {
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = targetX - cx;
    const dy = targetY - cy;
    if (Math.abs(dx) < 1e-6 && Math.abs(dy) < 1e-6) {
      return { x: cx, y: cy };
    }
    const hw = rect.width / 2;
    const hh = rect.height / 2;
    const scale = Math.min(hw / Math.abs(dx), hh / Math.abs(dy));
    return { x: cx + dx * scale, y: cy + dy * scale };
  }

  function circleEdgeTowardPoint(circleRect, targetX, targetY) {
    const cx = circleRect.left + circleRect.width / 2;
    const cy = circleRect.top + circleRect.height / 2;
    const dx = targetX - cx;
    const dy = targetY - cy;
    const len = Math.hypot(dx, dy) || 1;
    const radius = circleRect.width / 2;
    return { x: cx + (dx / len) * radius, y: cy + (dy / len) * radius };
  }

  function clientToHubLocal(hubRect, clientX, clientY) {
    return {
      x: clientX - hubRect.left,
      y: clientY - hubRect.top,
    };
  }

  function rayRectNearEdge(rect, originX, originY, targetX, targetY) {
    const dx = targetX - originX;
    const dy = targetY - originY;
    const len = Math.hypot(dx, dy);
    if (len < 1e-6) {
      return { x: targetX, y: targetY };
    }
    const ux = dx / len;
    const uy = dy / len;

    const candidates = [];
    const { left, right, top, bottom } = rect;

    if (Math.abs(ux) > 1e-6) {
      const tLeft = (left - originX) / ux;
      const yLeft = originY + tLeft * uy;
      if (tLeft > 0 && yLeft >= top && yLeft <= bottom) {
        candidates.push({ t: tLeft, x: left, y: yLeft });
      }
      const tRight = (right - originX) / ux;
      const yRight = originY + tRight * uy;
      if (tRight > 0 && yRight >= top && yRight <= bottom) {
        candidates.push({ t: tRight, x: right, y: yRight });
      }
    }

    if (Math.abs(uy) > 1e-6) {
      const tTop = (top - originY) / uy;
      const xTop = originX + tTop * ux;
      if (tTop > 0 && xTop >= left && xTop <= right) {
        candidates.push({ t: tTop, x: xTop, y: top });
      }
      const tBottom = (bottom - originY) / uy;
      const xBottom = originX + tBottom * ux;
      if (tBottom > 0 && xBottom >= left && xBottom <= right) {
        candidates.push({ t: tBottom, x: xBottom, y: bottom });
      }
    }

    if (!candidates.length) {
      return rectEdgeTowardPoint(rect, originX, originY);
    }

    candidates.sort((a, b) => a.t - b.t);
    return { x: candidates[0].x, y: candidates[0].y };
  }

  function updateBenefitLines() {
    if (!benefitsHub || !benefitsCenter || !benefitsSvg) return;
    const hubRect = benefitsHub.getBoundingClientRect();
    if (hubRect.width < 10) return;

    benefitsSvg.setAttribute(
      "viewBox",
      `0 0 ${hubRect.width} ${hubRect.height}`
    );

    const centerRect = benefitsCenter.getBoundingClientRect();
    const centerX = centerRect.left + centerRect.width / 2;
    const centerY = centerRect.top + centerRect.height / 2;

    benefitNodes.forEach((node) => {
      const key = node.getAttribute("data-benefit-line");
      const line = benefitsSvg.querySelector(`.benefit-line--${key}`);
      if (!line) return;

      const nodeRect = node.getBoundingClientRect();
      const nodeCx = nodeRect.left + nodeRect.width / 2;
      const nodeCy = nodeRect.top + nodeRect.height / 2;

      const nodeEdge = rayRectNearEdge(
        nodeRect,
        centerX,
        centerY,
        nodeCx,
        nodeCy
      );
      const circleEdge = circleEdgeTowardPoint(
        centerRect,
        nodeEdge.x,
        nodeEdge.y
      );

      const start = clientToHubLocal(hubRect, circleEdge.x, circleEdge.y);
      const end = clientToHubLocal(hubRect, nodeEdge.x, nodeEdge.y);

      line.setAttribute("x1", start.x.toFixed(2));
      line.setAttribute("y1", start.y.toFixed(2));
      line.setAttribute("x2", end.x.toFixed(2));
      line.setAttribute("y2", end.y.toFixed(2));
    });
  }

  let benefitLineLoopId = null;

  function startBenefitLineLoop() {
    if (benefitLineLoopId !== null) return;
    const loop = () => {
      updateBenefitLines();
      benefitLineLoopId = requestAnimationFrame(loop);
    };
    benefitLineLoopId = requestAnimationFrame(loop);
  }

  function stopBenefitLineLoop() {
    if (benefitLineLoopId !== null) {
      cancelAnimationFrame(benefitLineLoopId);
      benefitLineLoopId = null;
    }
    updateBenefitLines();
  }

  authOpenButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      openAuth(btn.getAttribute("data-auth-open"));
    });
  });

  document.querySelectorAll(".pricing-card").forEach((card) => {
    card.addEventListener("click", () => {
      openAuth("register");
    });
  });

  document.querySelectorAll(".trainer-card").forEach((card) => {
    card.addEventListener("click", () => {
      openAuth("register");
    });
  });

  authCloseButtons.forEach((btn) => btn.addEventListener("click", closeAuth));
  if (authBackdrop) authBackdrop.addEventListener("click", closeAuth);

  authTabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setAuthTab(btn.getAttribute("data-auth-tab"));
    });
  });

  authTabFocusButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setAuthTab(btn.getAttribute("data-auth-tab-focus"));
    });
  });

  authForms.forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const mode = form.getAttribute("data-auth-form");
      showAuthMessage(
        mode === "register"
          ? "Account created (demo). Connect a backend to save users."
          : "Logged in (demo). Connect a backend for real authentication."
      );
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (authPanel && authPanel.classList.contains("is-open")) closeAuth();
      else closeNav();
    }
  });

  window.addEventListener(
    "scroll",
    () => {
      handleStickyHeader();
      updateActiveNavLink();
    },
    { passive: true }
  );

  if (programPrev) {
    programPrev.addEventListener("click", () =>
      scrollProgramToIndex(programIndex - 1)
    );
  }
  if (programNext) {
    programNext.addEventListener("click", () =>
      scrollProgramToIndex(programIndex + 1)
    );
  }

  programCards.forEach((card, index) => {
    card.addEventListener("mouseenter", () => {
      programHoverLock = true;
      setProgramActiveCard(index);
    });
    card.addEventListener("focus", () => {
      programHoverLock = true;
      setProgramActiveCard(index);
    });
    card.addEventListener("mouseleave", () => {
      programHoverLock = false;
      setProgramActiveCard(programIndex);
    });
    card.addEventListener("blur", () => {
      programHoverLock = false;
      setProgramActiveCard(programIndex);
    });
  });

  if (sections.length && navLinks.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveNavLink(entry.target.id);
        });
      },
      {
        rootMargin: `-${getHeaderOffset()}px 0px -55% 0px`,
        threshold: 0,
      }
    );
    sections.forEach((s) => observer.observe(s));
  }

  handleStickyHeader();
  updateActiveNavLink();
  setProgramActiveCard(programIndex);
  updateProgramButtons();

  if (programTrack && programCards[programIndex]) {
    programTrack.scrollLeft = programCards[programIndex].offsetLeft;
  }

  if (benefitsHub && benefitNodes.length) {
    window.addEventListener("resize", () => updateBenefitLines());
    window.addEventListener("load", () => updateBenefitLines());

    if (typeof ResizeObserver !== "undefined") {
      const hubObserver = new ResizeObserver(() => updateBenefitLines());
      hubObserver.observe(benefitsHub);
    }

    const centerImg = benefitsCenter.querySelector("img");
    if (centerImg && !centerImg.complete) {
      centerImg.addEventListener("load", () => updateBenefitLines(), { once: true });
    }

    benefitNodes.forEach((node) => {
      node.addEventListener("mouseenter", startBenefitLineLoop);
      node.addEventListener("mouseleave", stopBenefitLineLoop);
    });

    updateBenefitLines();
    requestAnimationFrame(() => updateBenefitLines());
  }
})();