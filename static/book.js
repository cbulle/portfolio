const book = document.getElementById("book");
const scaler = document.querySelector(".scaler");
const ind = document.getElementById("ind");
const slots = Array.from(book.querySelectorAll(".page-slot"));

// Nombre de pages pair : on insère une page blanche avant la 4e de couverture
if (slots.length % 2 !== 0) {
  const blank = document.createElement("section");
  blank.className = "page-slot page";
  slots.splice(slots.length - 1, 0, blank);
  book.insertBefore(blank, slots[slots.length - 1]);
}

// Folios (numéros de page, dans l'en-tête courant) et numéros du sommaire
slots.forEach((s, i) => {
  const folio = s.querySelector(".folio");
  if (folio) folio.textContent = i;
});
const slotOf = (sel) => slots.indexOf(document.querySelector(sel));
document.querySelectorAll(".toc [data-target]").forEach((li) => {
  const num = li.querySelector(".num");
  if (num) num.textContent = slotOf(li.dataset.target);
});

// ---------- Mobile : pages empilées, pas d'effet 3D ----------
const mobile = window.matchMedia("(max-width: 760px)").matches;
if (mobile) {
  document.body.classList.add("mobile");
  document.querySelectorAll("[data-target]").forEach((el) =>
    el.addEventListener("click", () => document.querySelector(el.dataset.target)?.scrollIntoView({ behavior: "smooth" }))
  );
} else {
  initLivre();
}

function initLivre() {
  // Assemblage des feuillets : recto = page de droite, verso = page de gauche
  book.innerHTML = "";
  const leaves = [];
  for (let i = 0; i < slots.length / 2; i++) {
    const leaf = document.createElement("div");
    leaf.className = "leaf";
    const front = document.createElement("div");
    front.className = "face front";
    front.appendChild(slots[2 * i]);
    const back = document.createElement("div");
    back.className = "face back";
    back.appendChild(slots[2 * i + 1]);
    leaf.append(front, back);
    leaf.addEventListener("click", (e) => {
      if (e.target.closest("a, button, [data-target]")) return;
      goTo(leaf.classList.contains("flipped") ? i : i + 1);
    });
    book.appendChild(leaf);
    leaves.push(leaf);
  }

  let cur = 0;
  function goTo(t) {
    cur = Math.max(0, Math.min(leaves.length, t));
    leaves.forEach((l, i) => {
      l.classList.toggle("flipped", i < cur);
      l.style.zIndex = i < cur ? i + 1 : leaves.length - i;
    });
    book.classList.toggle("closed-front", cur === 0);
    book.classList.toggle("closed-back", cur === leaves.length);
    ind.textContent =
      cur === 0 ? "Couverture"
      : cur === leaves.length ? "Quatrième de couverture"
      : `Pages ${2 * cur - 1} – ${2 * cur}`;
  }
  // Page n : recto du feuillet n/2 ou verso du feuillet (n-1)/2
  const goToSlot = (n) => n >= 0 && goTo(Math.ceil(n / 2));

  document.getElementById("prev").onclick = () => goTo(cur - 1);
  document.getElementById("next").onclick = () => goTo(cur + 1);
  document.querySelectorAll("[data-target]").forEach((el) =>
    el.addEventListener("click", () => goToSlot(slotOf(el.dataset.target)))
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "PageDown") goTo(cur + 1);
    if (e.key === "ArrowLeft" || e.key === "PageUp") goTo(cur - 1);
    if (e.key === "Home") goTo(0);
    if (e.key === "End") goTo(leaves.length);
  });
  let x0 = null;
  book.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
  book.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) goTo(cur + (dx < 0 ? 1 : -1));
    x0 = null;
  });

  // Le livre s'adapte à la taille de la fenêtre
  function ajuster() {
    const css = getComputedStyle(document.documentElement);
    const pw = parseFloat(css.getPropertyValue("--pw"));
    const ph = parseFloat(css.getPropertyValue("--ph"));
    const libre = window.innerHeight - document.querySelector(".controls").offsetHeight - 40;
    const s = Math.min((window.innerWidth - 40) / (2 * pw), libre / ph, 1.25);
    scaler.style.setProperty("--s", s.toFixed(3));
  }
  window.addEventListener("resize", ajuster);
  ajuster();

  // Un lien du type /#p-master ouvre directement le livre à cette page
  const depuisAncre = () => {
    const n = location.hash.length > 1 ? slotOf(location.hash) : -1;
    goTo(n > 0 ? Math.ceil(n / 2) : 0);
  };
  window.addEventListener("hashchange", depuisAncre);
  depuisAncre();
}
