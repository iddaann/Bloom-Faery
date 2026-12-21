// ANIMASI: tiap bagian diberi nomor supaya mudah dicari.

/* ---------- 1. Muncul saat di-scroll ---------- */
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.intersectionRatio >= 0.12) e.target.classList.add("in");
      else if (!e.isIntersecting && e.boundingClientRect.top > 0) e.target.classList.remove("in");
    }),
  { threshold: [0, 0.12] },
);
$$(".r").forEach((el) => io.observe(el));

/* ---------- 2. Bar progres & menu aktif ---------- */
addEventListener(
  "scroll",
  () => {
    $("#bar").style.transform =
      `scaleX(${scrollY / (document.documentElement.scrollHeight - innerHeight || 1)})`;
    let aktif = "home";
    $$("main section").forEach((s) => {
      if (s.getBoundingClientRect().top < 200) aktif = s.id;
    });
    $$(".menu a").forEach((a) => a.classList.toggle("on", a.hash === "#" + aktif));
  },
  { passive: true },
);

/* ---------- 3. Teks berjalan & tombol jeda ---------- */
$("#run").textContent = "✿ bunga  ✿ peri  ✿ manik  ✿ bloom faery  ".repeat(8);
let paused = false;
$("#pause").onclick = (e) => {
  paused = !paused;
  document.body.classList.toggle("paused", paused);
  e.target.setAttribute("aria-pressed", paused);
  e.target.textContent = paused ? "Putar animasi" : "Jeda animasi";
};

/* ---------- 4. Scroll halus (Lenis) ---------- */
if (!calm && window.Lenis) {
  const lenis = new Lenis({ lerp: 0.08 });
  const raf = (t) => {
    lenis.raf(t);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      lenis.scrollTo(a.hash);
    }),
  );
}

/* ---------- 5. Efek kursor & klik ---------- */
if (!calm) {
  if (matchMedia("(pointer:fine)").matches) {
    $$(".card,.item").forEach((el) => {
      el.onpointermove = (e) => {
        const b = el.getBoundingClientRect();
        el.style.rotate = `${((e.clientX - b.left) / b.width) * 6 - 3}deg`;
        el.style.scale = 1.03;
      };
      el.onpointerleave = () => {
        el.style.rotate = el.style.scale = "";
      };
    });
    $$(".btn").forEach((el) => {
      el.onpointermove = (e) => {
        const b = el.getBoundingClientRect();
        el.style.translate = `${(e.clientX - b.left - b.width / 2) * 0.25}px ${(e.clientY - b.top - b.height / 2) * 0.4}px`;
      };
      el.onpointerleave = () => (el.style.translate = "");
    });
  }
  addEventListener("click", (e) => {
    if (paused) return;
    for (let i = 0; i < 7; i++) {
      const p = document.createElement("span");
      p.className = "petal";
      p.textContent = "✿";
      p.setAttribute("aria-hidden", "true");
      p.style.left = e.clientX + "px";
      p.style.top = e.clientY + "px";
      document.body.append(p);
      const a = (i / 7) * 6.28;
      p.animate(
        [
          { transform: "none", opacity: 1 },
          {
            transform: `translate(${Math.cos(a) * 70}px,${Math.sin(a) * 70}px) rotate(200deg)`,
            opacity: 0,
          },
        ],
        { duration: 700, easing: "ease-out" },
      ).onfinish = () => p.remove();
    }
  });
}

/* ---------- 6. Garis pita ---------- */
const main = $("main"),
  lines = $$("#pita path");
function drawLine() {
  const p = calm
    ? 1
    : Math.min(
        1,
        Math.max(0, (innerHeight * 0.8 - main.getBoundingClientRect().top) / main.offsetHeight),
      );
  lines.forEach((l) => (l.style.strokeDashoffset = 1 - p));
}
function buildLine() {
  const W = main.clientWidth,
    H = main.offsetHeight,
    n = Math.max(2, Math.round(H / 420)),
    h = H / n;
  lines.forEach((l, k) => {
    let x = W * (k ? 0.08 : 0.3),
      d = `M${x} ${k * 60}`;
    for (let i = 1; i <= n; i++) {
      const nx = W * ((i + k) % 2 ? 0.92 : 0.08),
        y = i * h;
      d += ` C${x} ${y - h * 0.3} ${nx} ${y - h * 0.7} ${nx} ${y}`;
      x = nx;
    }
    l.setAttribute("d", d);
  });
  drawLine();
}
new ResizeObserver(buildLine).observe(main);
addEventListener("scroll", drawLine, { passive: true });
