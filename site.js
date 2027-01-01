// Theme: follow the system until the visitor picks one.
const root = document.documentElement;
let saved = null;
try { saved = localStorage.getItem("theme"); } catch {}
root.dataset.theme = saved || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");

addEventListener("DOMContentLoaded", () => {
  const button = document.getElementById("theme");
  const label = () => { button.textContent = root.dataset.theme === "dark" ? "light" : "dark"; };
  button.setAttribute("aria-label", "Switch color theme");
  label();
  button.onclick = () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch {}
    label();
  };

  // Home page grid: exactly 66% of the squares are lit, in a fixed scatter.
  const grid = document.querySelector(".grid");
  if (!grid) return;
  const COLS = 53, TOTAL = COLS * 7, APPROVED = Math.round(TOTAL * 0.66);
  let seed = 23;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lit = new Set([...Array(TOTAL).keys()]
    .map(i => [random(), i]).sort((a, b) => a[0] - b[0])
    .slice(0, APPROVED).map(pair => pair[1]));
  for (let i = 0; i < TOTAL; i++) {
    const cell = document.createElement("i");
    if (lit.has(i)) {
      cell.className = "ok";
      cell.style.setProperty("--d", (i % COLS) * 18 + "ms");
    }
    grid.append(cell);
  }
});
