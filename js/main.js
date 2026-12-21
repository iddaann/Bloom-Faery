// TAMPILAN: katalog, menu, filter, dan tombol toko.

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("js");

/* ---------- 1. Katalog ---------- */
$("#grid").innerHTML = PRODUK.map(([nama, kategori], i) => {
  const arah = ["l", "z", "rt"][i % 3];
  const foto = `gambar/produk${i + 1}.jpg`;
  return `
    <article class="item r ${arah}" data-k="${kategori}" style="transition-delay:${(i % 3) * 0.12}s">
      <div class="slot">${foto}<img src="${foto}" alt="Gelang ${nama}"></div>
      <h3>${nama}</h3>
      <p>Koleksi ${kategori}. Harga dan ukuran bisa ditanyakan ke penjual.</p>
    </article>`;
}).join("");

// Foto yang belum ada dibuang supaya kotak penanda terlihat
$$("img").forEach((img) => {
  img.onerror = () => img.remove();
  if (img.complete && !img.naturalWidth) img.remove();
});

/* ---------- 2. Menu HP ---------- */
const menu = $("#menu");
const burger = $("#burger");
const setMenu = (buka) => {
  menu.classList.toggle("open", buka);
  burger.setAttribute("aria-expanded", buka);
};
burger.onclick = () => setMenu(!menu.classList.contains("open"));
menu.onclick = () => setMenu(false);
addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

/* ---------- 3. Filter katalog ---------- */
$$("[data-f]").forEach((tombol) => {
  tombol.onclick = () => {
    $$("[data-f]").forEach((t) => t.setAttribute("aria-pressed", t === tombol));
    $$(".item").forEach((item) => {
      item.hidden = tombol.dataset.f !== "all" && item.dataset.k !== tombol.dataset.f;
      item.classList.add("in");
      if (!item.hidden && !calm)
        item.animate(
          [
            { opacity: 0, scale: 1 },
            { opacity: 1, scale: 1 },
          ],
          { duration: 500, easing: "ease-out" },
        );
    });
  };
});

/* ---------- 4. Tombol toko ---------- */
$$("[data-shop]").forEach((tombol) => {
  tombol.onclick = () => {
    const url = LINKS[tombol.dataset.shop];
    if (url) window.open(url, "_blank", "noopener");
    else $("#note").textContent = "Tautan toko ini belum tersedia.";
  };
});
