/* ═══════════════════════════════════════════
   NEURAL COMMAND CENTER — Interaction Engine
   ═══════════════════════════════════════════ */

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── 1. LIVING NEURAL NETWORK CANVAS (reacts to mouse) ── */
(() => {
  const canvas = document.getElementById("neural");
  const ctx = canvas.getContext("2d");
  let w, h;
  const mouse = { x: -9999, y: -9999 };
  const COUNT = window.innerWidth < 768 ? 32 : 80;
  const CONNECT = 140;
  const nodes = [];

  const resize = () => {
    w = canvas.width = innerWidth;
    h = canvas.height = innerHeight;
  };
  resize();
  addEventListener("resize", resize);

  class Node {
    constructor() {
      this.x = Math.random() * w;
      this.y = Math.random() * h;
      this.vx = (Math.random() - 0.5) * 0.35;
      this.vy = (Math.random() - 0.5) * 0.35;
      this.r = Math.random() * 1.6 + 0.9;
    }
    update() {
      const dx = mouse.x - this.x,
        dy = mouse.y - this.y;
      const d = Math.hypot(dx, dy);
      if (d < 220 && d > 1) {
        this.x += (dx / d) * 0.35;
        this.y += (dy / d) * 0.35;
      }
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > w) this.vx *= -1;
      if (this.y < 0 || this.y > h) this.vy *= -1;
    }
  }
  for (let i = 0; i < COUNT; i++) nodes.push(new Node());

  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < COUNT; i++) {
      nodes[i].update();
      for (let j = i + 1; j < COUNT; j++) {
        const a = nodes[i],
          b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < CONNECT) {
          ctx.strokeStyle = `rgba(56,189,248,${(1 - d / CONNECT) * 0.28})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      const dm = Math.hypot(nodes[i].x - mouse.x, nodes[i].y - mouse.y);
      if (dm < 190) {
        ctx.strokeStyle = `rgba(167,139,250,${(1 - dm / 190) * 0.5})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(125,211,252,0.85)";
      ctx.beginPath();
      ctx.arc(nodes[i].x, nodes[i].y, nodes[i].r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!reduced) requestAnimationFrame(frame);
  }
  frame();
  addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  addEventListener("mouseleave", () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });
})();

/* ── 2. CURSOR GLOW ── */
(() => {
  const glow = document.getElementById("cursorGlow");
  if (!glow || reduced) return;
  addEventListener("mousemove", (e) => {
    glow.style.transform = `translate(${e.clientX - 280}px, ${e.clientY - 280}px)`;
  });
})();

/* ── 3. TYPING HEADLINE ── */
(() => {
  const el = document.getElementById("typed");
  if (!el) return;
  const phrases = [
    "autonomous AI agents.",
    "RAG pipelines that recall.",
    "voice AI with memory.",
    "enterprise GenAI systems.",
  ];
  if (reduced) {
    el.textContent = phrases[0];
    return;
  }
  let pi = 0,
    ci = 0,
    deleting = false;
  (function tick() {
    const word = phrases[pi];
    el.textContent = word.slice(0, ci);
    if (!deleting && ci < word.length) {
      ci++;
      setTimeout(tick, 55);
    } else if (!deleting) {
      deleting = true;
      setTimeout(tick, 2000);
    } else if (ci > 0) {
      ci--;
      setTimeout(tick, 28);
    } else {
      deleting = false;
      pi = (pi + 1) % phrases.length;
      setTimeout(tick, 400);
    }
  })();
})();

/* ── 4. SCROLL REVEAL + TRIGGERS ── */
(() => {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");

        // Trigger skill bars
        en.target.querySelectorAll(".bar i").forEach((b) => {
          b.style.width = b.dataset.level + "%";
        });
        // Trigger counters
        en.target.querySelectorAll(".num[data-target]").forEach(runCounter);

        io.unobserve(en.target);
      });
    },
    { threshold: 0.18 },
  );

  document
    .querySelectorAll(".reveal, .hero-stats")
    .forEach((el) => io.observe(el));

  function runCounter(el) {
    const target = parseFloat(el.dataset.target);
    const decimals = parseInt(el.dataset.decimals || "0");
    const suffix = el.dataset.suffix || "";
    if (reduced) {
      el.textContent = target.toFixed(decimals) + suffix;
      return;
    }
    const dur = 1600,
      start = performance.now();
    (function step(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(step);
    })(start);
  }
})();

/* ── 5. SCROLL SPY (side rail) ── */
(() => {
  const links = document.querySelectorAll("[data-spy]");
  if (!links.length) return;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((l) =>
          l.classList.toggle("active", l.dataset.spy === en.target.id),
        );
      });
    },
    { rootMargin: "-40% 0px -55% 0px" },
  );
  ["about", "skills", "projects", "experience", "contact"].forEach((id) => {
    const s = document.getElementById(id);
    if (s) io.observe(s);
  });
})();

/* ── 6. 3D TILT CARDS ── */
(() => {
  if (reduced || window.matchMedia("(hover: none)").matches) return;
  document.querySelectorAll(".tilt").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(1000px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
})();

/* ── 7. MAGNETIC BUTTONS ── */
(() => {
  if (reduced || window.matchMedia("(hover: none)").matches) return;
  document.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - r.left - r.width / 2) * 0.18;
      const dy = (e.clientY - r.top - r.height / 2) * 0.18;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });
})();

/* ── 8. LIVE AGENT LOG (featured project) ── */
(() => {
  const log = document.querySelector("#agentLog .log-body");
  if (!log) return;
  const lines = [
    { p: "▸ agent-01", t: '  task received · "file Q3 report"' },
    { p: "✓ agent-01", t: "  asana.task created", ok: true },
    { p: "✓ agent-02", t: "  github.pr #142 opened", ok: true },
    { p: "✓ agent-01", t: "  summary mailed to team", ok: true },
    { p: "▸ system  ", t: "  all tasks complete · 4.2s" },
  ];
  if (reduced) {
    lines.forEach((l) => addLine(l, l.t));
    return;
  }
  let li = 0;
  function addLine(l, text) {
    const div = document.createElement("div");
    div.className = "log-line";
    div.innerHTML = `<span class="${l.ok ? "ok" : "p"}">${l.p}</span><span class="t">${text}</span>`;
    log.appendChild(div);
    return div;
  }
  function typeLine() {
    if (li >= lines.length) {
      setTimeout(() => {
        log.innerHTML = "";
        li = 0;
        typeLine();
      }, 3200);
      return;
    }
    const l = lines[li];
    const div = document.createElement("div");
    div.className = "log-line";
    div.innerHTML = `<span class="${l.ok ? "ok" : "p"}">${l.p}</span><span class="t"></span>`;
    log.appendChild(div);
    const span = div.querySelector(".t");
    let ci = 0;
    (function typeChar() {
      span.textContent = l.t.slice(0, ci);
      if (ci < l.t.length) {
        ci++;
        setTimeout(typeChar, 22);
      } else {
        li++;
        setTimeout(typeLine, 420);
      }
    })();
  }
  // Start only when visible
  const io = new IntersectionObserver(
    (en) => {
      if (en[0].isIntersecting) {
        typeLine();
        io.disconnect();
      }
    },
    { threshold: 0.3 },
  );
  io.observe(log);
})();
