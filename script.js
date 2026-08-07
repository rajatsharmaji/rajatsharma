// ══════════════════════════════════════════
// THE ARTIFICIAL INTELLIGENCER — Press Room JS
// ══════════════════════════════════════════

// 1. Auto-date the masthead (a real newspaper is always today's edition)
function setMasthead() {
  const now = new Date();
  const dateFmt = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const dateEl = document.getElementById("mastDate");
  if (dateEl) dateEl.textContent = dateFmt.format(now);

  // Volume = years since 2000 in Roman numerals; No. = day of year
  const toRoman = (num) => {
    const map = [
      [1000, "M"],
      [900, "CM"],
      [500, "D"],
      [400, "CD"],
      [100, "C"],
      [90, "XC"],
      [50, "L"],
      [40, "XL"],
      [10, "X"],
      [9, "IX"],
      [5, "V"],
      [4, "IV"],
      [1, "I"],
    ];
    let out = "";
    for (const [v, s] of map) {
      while (num >= v) {
        out += s;
        num -= v;
      }
    }
    return out;
  };
  const volEl = document.getElementById("mastVol");
  if (volEl) {
    const year = now.getFullYear();
    const dayOfYear = Math.floor((now - new Date(year, 0, 0)) / 86400000);
    volEl.textContent = `Vol. ${toRoman(year - 2000)} · No. ${dayOfYear}`;
  }
}

// 2. Ink-dry reveal on scroll
function initReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

// 3. Smooth anchor scrolling with sticky-nav offset
function initNav() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const target = document.querySelector(anchor.getAttribute("href"));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setMasthead();
  initReveal();
  initNav();
  console.log(
    "%cTHE ARTIFICIAL INTELLIGENCER",
    "font-family: serif; font-size: 20px; font-weight: 900;",
  );
  console.log("Edition synced. The presses are running.");
});
