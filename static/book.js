const book = document.getElementById("book");
const slots = Array.from(book.querySelectorAll(".page-slot"));
if (slots.length % 2 !== 0) {
  const blank = document.createElement("section");
  blank.className = "page-slot plain";
  blank.innerHTML = "<div class='orn'>❦</div>";
  slots.splice(slots.length - 1, 0, blank);
}

book.innerHTML = "";
const leaves = [];
for (let i = 0; i < slots.length / 2; i++) {
  const leaf = document.createElement("div");
  leaf.className = "leaf";
  const front = document.createElement("div"); front.className = "face front"; front.appendChild(slots[2 * i]);
  const back = document.createElement("div"); back.className = "face back"; back.appendChild(slots[2 * i + 1]);
  leaf.append(front, back);
  leaf.onclick = e => { if (!e.target.closest("a, button, [data-goto]")) goTo(leaf.classList.contains("flipped") ? i : i + 1); };
  book.appendChild(leaf);
  leaves.push(leaf);
}

let cur = 0;
function goTo(t) {
  cur = Math.max(0, Math.min(leaves.length, t));
  leaves.forEach((l, i) => { l.classList.toggle("flipped", i < cur); l.style.zIndex = i < cur ? i + 1 : leaves.length - i; });
  book.classList.toggle("closed-front", cur === 0);
  book.classList.toggle("closed-back", cur === leaves.length);
  document.getElementById("ind").textContent = cur === 0 ? "Couverture" : cur === leaves.length ? "Dos" : `Double-page ${cur}`;
}
document.getElementById("prev").onclick = () => goTo(cur - 1);
document.getElementById("next").onclick = () => goTo(cur + 1);
document.querySelectorAll("[data-jump]").forEach(b => b.onclick = () => goTo(+b.dataset.jump));
document.querySelectorAll("[data-goto]").forEach(li => li.onclick = () => goTo(Math.ceil(+li.dataset.goto / 2)));
goTo(0);