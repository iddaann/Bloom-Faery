// PARALLAX. Ubah kecepatan di daftar KECEPATAN (0 = diam).
// KEHALUSAN: makin kecil makin lembut (0.04 - 0.2).

const KEHALUSAN = 0.08;
const KECEPATAN = {
  // section awal: mengikuti jarak scroll
  awal: {
    h1: 0.3,
    ".model": -0.12,
    ".float:nth-of-type(odd)": 0.18,
    ".float:nth-of-type(even)": -0.14,
    ".tag": 0.2,
  },
  // section lain: mengikuti posisi elemen di layar
  isi: {
    h2: 0.1,
    ".cards .card:nth-child(2)": -0.08,
    ".market .shop:nth-child(even)": -0.06,
    "footer .logo": -0.18,
  },
};

if (!calm) {
  const layers = [];
  const tambah = (el, speed, awal) => layers.push({ el, speed, awal, y: 0, x: 0, top: 0 });

  // bunga dekoratif di belakang konten
  $$("main section").forEach((section, i) => {
    [
      [0.3, i % 2 ? 4 : 86, 12, 90],
      [-0.2, i % 2 ? 90 : 6, 68, 48],
    ].forEach(([speed, left, top, size]) => {
      const bunga = document.createElement("span");
      bunga.className = "bunga";
      bunga.textContent = "✿";
      bunga.setAttribute("aria-hidden", "true");
      bunga.style.cssText = `left:${left}%;top:${top}%;font-size:${size}px`;
      section.append(bunga);
      tambah(bunga, speed, false);
    });
  });
  for (const [sel, speed] of Object.entries(KECEPATAN.awal))
    $$(sel).forEach((el) => tambah(el, speed, true));
  for (const [sel, speed] of Object.entries(KECEPATAN.isi))
    $$(sel).forEach((el) => tambah(el, speed, false));

  // posisi asli diukur sekali (offsetTop tidak terpengaruh geseran)
  const ukur = () =>
    layers.forEach((l) => {
      let top = l.el.offsetHeight / 2;
      for (let el = l.el; el; el = el.offsetParent) top += el.offsetTop;
      l.top = top;
    });
  new ResizeObserver(ukur).observe($("main"));
  addEventListener("load", ukur);
  ukur();

  let kursor = 0;
  if (matchMedia("(pointer: fine)").matches)
    addEventListener("pointermove", (e) => (kursor = e.clientX / innerWidth - 0.5));

  const batas = (nilai, maksimum) =>
    Math.max(-maksimum, Math.min(maksimum, nilai));

  const bebasTumpang = (l, targetX, targetY) => {
    if (!l.el.matches(".float, .tag")) return [targetX, targetY];

    const rect = l.el.getBoundingClientRect();
    const dasar = {
      left: rect.left - l.x,
      top: rect.top - l.y,
      right: rect.right - l.x,
      bottom: rect.bottom - l.y,
    };

    const penghalang = $$(".hero h1, .hero .intro");
    for (let faktor = 1; faktor >= 0; faktor -= 0.25) {
      const x = targetX * faktor;
      const y = targetY * faktor;
      const kandidat = {
        left: dasar.left + x,
        top: dasar.top + y,
        right: dasar.right + x,
        bottom: dasar.bottom + y,
      };
      const bertabrakan = penghalang.some((el) => {
        const r = el.getBoundingClientRect();
        return (
          kandidat.left < r.right &&
          kandidat.right > r.left &&
          kandidat.top < r.bottom &&
          kandidat.bottom > r.top
        );
      });
      if (!bertabrakan) return [x, y];
    }
    return [0, 0];
  };

  let lalu = performance.now();
  const gerak = (kini) => {
    // hasil sama halusnya di layar 60 Hz maupun 120 Hz
    const t = 1 - Math.pow(1 - KEHALUSAN, (kini - lalu) / 16.7);
    lalu = kini;
    const k = innerWidth < 760 ? 0.45 : 1;
    layers.forEach((l, i) => {
      const mentahY =
        (l.awal ? scrollY : l.top - scrollY - innerHeight / 2) * l.speed * k;
      const targetY = batas(mentahY, l.awal ? (innerWidth < 760 ? 10 : 16) : 8);
      const targetX = l.el.matches(".float, .tag")
        ? batas(kursor * (i % 2 ? -16 : 12), 16)
        : 0;
      const aman = bebasTumpang(l, targetX, targetY);
      l.y += (aman[1] - l.y) * t;
      l.x += (aman[0] - l.x) * t;
      l.el.style.translate = `${l.x.toFixed(2)}px ${l.y.toFixed(2)}px`;
    });
    $(".ghost").style.translate = `${-scrollY * 0.25}px 0`;
    requestAnimationFrame(gerak);
  };
  requestAnimationFrame(gerak);
}
