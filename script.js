const revealTargets = document.querySelectorAll("[data-reveal]");
const faqItems = document.querySelectorAll(".faq-list details");
const root = document.documentElement;
const cursorGlow = document.querySelector(".cursor-glow");
const heroShowcase = document.querySelector(".hero-showcase");
const finalCta = document.querySelector(".final-cta");
const finalCtaNetwork = document.querySelector(".final-cta__network");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

faqItems.forEach((details) => {
  const summary = details.querySelector("summary");
  const content = details.querySelector(".faq-content");
  if (!summary || !content) return;

  summary.addEventListener("click", (event) => {
    event.preventDefault();

    if (details.dataset.animating === "true") return;
    details.dataset.animating = "true";

    if (details.open) {
      details.dataset.expanded = "false";

      window.setTimeout(() => {
        details.open = false;
        details.dataset.animating = "false";
      }, 420);
      return;
    }

    details.open = true;
    window.requestAnimationFrame(() => {
      details.dataset.expanded = "true";
    });

    window.setTimeout(() => {
      details.dataset.animating = "false";
    }, 520);
  });
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.18, rootMargin: "0px 0px -10% 0px" }
  );

  revealTargets.forEach((target) => observer.observe(target));
} else {
  revealTargets.forEach((target) => target.classList.add("is-visible"));
}

if (cursorGlow && window.matchMedia("(pointer: fine)").matches) {
  document.body.classList.add("has-pointer");

  window.addEventListener(
    "pointermove",
    (event) => {
      root.style.setProperty("--cursor-x", `${event.clientX}px`);
      root.style.setProperty("--cursor-y", `${event.clientY}px`);

      if (!heroShowcase) return;
      const rect = heroShowcase.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      heroShowcase.style.setProperty("--spot-x", `${Math.max(0, Math.min(100, x))}%`);
      heroShowcase.style.setProperty("--spot-y", `${Math.max(0, Math.min(100, y))}%`);
    },
    { passive: true }
  );
}

if (finalCta && finalCtaNetwork && !prefersReducedMotion) {
  const context = finalCtaNetwork.getContext("2d");
  const pointer = { x: 0, y: 0, active: false };
  let points = [];
  let animationFrame = 0;
  let lastTime = performance.now();

  function randomRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function spawnPoint(rect, zone = "spread", index = 0, total = 1) {
    const speed = 0.38 + Math.random() * 0.58;
    const columns = Math.max(1, Math.ceil(Math.sqrt(total * (rect.width / Math.max(rect.height, 1)))));
    const rows = Math.ceil(total / Math.max(columns, 1));
    const column = index % columns;
    const row = Math.floor(index / columns);
    const paddingX = rect.width * 0.055;
    const paddingY = rect.height * 0.07;
    const usableWidth = rect.width - paddingX * 2;
    const usableHeight = rect.height - paddingY * 2;
    const homeX = paddingX + ((column + 0.5) / columns) * usableWidth;
    const homeY = paddingY + ((row + 0.5) / rows) * usableHeight;
    let x = homeX + randomRange(-usableWidth / columns * 0.24, usableWidth / columns * 0.24);
    let y = homeY + randomRange(-usableHeight / rows * 0.28, usableHeight / rows * 0.28);
    let angle = Math.random() * Math.PI * 2;

    if (zone === "left") {
      x = randomRange(rect.width * 0.08, rect.width * 0.24);
      y = randomRange(rect.height * 0.12, rect.height * 0.88);
      angle = randomRange(-0.65, 0.65);
    } else if (zone === "right") {
      x = randomRange(rect.width * 0.76, rect.width * 0.92);
      y = randomRange(rect.height * 0.12, rect.height * 0.88);
      angle = Math.PI + randomRange(-0.65, 0.65);
    } else if (zone === "top") {
      x = randomRange(rect.width * 0.08, rect.width * 0.92);
      y = randomRange(rect.height * 0.08, rect.height * 0.24);
      angle = Math.PI / 2 + randomRange(-0.65, 0.65);
    } else if (zone === "bottom") {
      x = randomRange(rect.width * 0.08, rect.width * 0.92);
      y = randomRange(rect.height * 0.76, rect.height * 0.92);
      angle = -Math.PI / 2 + randomRange(-0.65, 0.65);
    }

    x = Math.max(rect.width * 0.06, Math.min(rect.width * 0.94, x));
    y = Math.max(rect.height * 0.08, Math.min(rect.height * 0.92, y));

    return {
      x,
      y,
      homeX,
      homeY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 1.7 + Math.random() * 1.45,
      seed: Math.random() * Math.PI * 2,
    };
  }

  function resizeNetwork() {
    const rect = finalCta.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    finalCtaNetwork.width = Math.max(1, Math.floor(rect.width * ratio));
    finalCtaNetwork.height = Math.max(1, Math.floor(rect.height * ratio));
    finalCtaNetwork.style.width = `${rect.width}px`;
    finalCtaNetwork.style.height = `${rect.height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const pointCount = Math.max(76, Math.min(132, Math.round(rect.width / 12)));
    points = Array.from({ length: pointCount }, (_, index) => spawnPoint(rect, "spread", index, pointCount));
  }

  function drawNetwork() {
    const now = performance.now();
    const delta = Math.min(32, now - lastTime);
    lastTime = now;
    const rect = finalCta.getBoundingClientRect();
    context.clearRect(0, 0, rect.width, rect.height);

    points = points.map((point, index) => {
      point.seed += delta * 0.00135;
      point.vx += Math.cos(point.seed + point.y * 0.008) * 0.017;
      point.vy += Math.sin(point.seed * 1.18 + point.x * 0.007) * 0.017;
      point.vx += (point.homeX - point.x) * 0.0012;
      point.vy += (point.homeY - point.y) * 0.0012;

      const edgeBandX = rect.width * 0.14;
      const edgeBandY = rect.height * 0.16;
      if (point.x < edgeBandX) point.vx += (1 - point.x / edgeBandX) * 0.055;
      if (point.x > rect.width - edgeBandX) point.vx -= (1 - (rect.width - point.x) / edgeBandX) * 0.055;
      if (point.y < edgeBandY) point.vy += (1 - point.y / edgeBandY) * 0.052;
      if (point.y > rect.height - edgeBandY) point.vy -= (1 - (rect.height - point.y) / edgeBandY) * 0.052;

      if (pointer.active) {
        const dx = point.x - pointer.x;
        const dy = point.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        const radius = 175;
        if (distance < radius && distance > 0.01) {
          const force = (radius - distance) / radius;
          point.vx += (dx / distance) * force * force * 3.8;
          point.vy += (dy / distance) * force * force * 3.8;
        }
      }

      const velocity = Math.hypot(point.vx, point.vy);
      const maxVelocity = 2.9;
      if (velocity > maxVelocity) {
        point.vx = (point.vx / velocity) * maxVelocity;
        point.vy = (point.vy / velocity) * maxVelocity;
      }

      point.vx *= 0.972;
      point.vy *= 0.972;
      point.x += point.vx * (delta / 16.67);
      point.y += point.vy * (delta / 16.67);

      const minX = rect.width * 0.025;
      const maxX = rect.width * 0.975;
      const minY = rect.height * 0.035;
      const maxY = rect.height * 0.965;
      if (point.x < minX || point.x > maxX || point.y < minY || point.y > maxY) {
        const refreshed = spawnPoint(rect, "spread", index, points.length);
        refreshed.x = Math.max(minX, Math.min(maxX, point.x));
        refreshed.y = Math.max(minY, Math.min(maxY, point.y));
        refreshed.vx = point.x < minX ? Math.abs(point.vx) : point.x > maxX ? -Math.abs(point.vx) : point.vx;
        refreshed.vy = point.y < minY ? Math.abs(point.vy) : point.y > maxY ? -Math.abs(point.vy) : point.vy;
        return refreshed;
      }

      return point;
    });

    for (let i = 0; i < points.length; i += 1) {
      for (let j = i + 1; j < points.length; j += 1) {
        const a = points[i];
        const b = points[j];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (distance > 168) continue;
        const alpha = (1 - distance / 168) * 0.38;
        context.strokeStyle = `rgba(231, 171, 35, ${alpha})`;
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x, b.y);
        context.stroke();
      }
    }

    points.forEach((point) => {
      context.fillStyle = "rgba(255, 205, 82, 0.72)";
      context.beginPath();
      context.arc(point.x, point.y, point.size, 0, Math.PI * 2);
      context.fill();
    });

    animationFrame = window.requestAnimationFrame(drawNetwork);
  }

  finalCta.addEventListener(
    "pointermove",
    (event) => {
      const rect = finalCta.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    },
    { passive: true }
  );

  finalCta.addEventListener("pointerleave", () => {
    pointer.active = false;
  });

  window.addEventListener("resize", resizeNetwork, { passive: true });
  resizeNetwork();
  drawNetwork();

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      window.cancelAnimationFrame(animationFrame);
      return;
    }
    window.cancelAnimationFrame(animationFrame);
    lastTime = performance.now();
    drawNetwork();
  });
}

function updateScrollAtmosphere() {
  const progress = Math.min(window.scrollY / 900, 1);
  root.style.setProperty("--header-opacity", String(0.55 + progress * 0.4));
  root.style.setProperty("--shine-x", `${-12 + progress * 24}%`);
}

updateScrollAtmosphere();
window.addEventListener("scroll", updateScrollAtmosphere, { passive: true });
