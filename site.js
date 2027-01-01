// Theme: dark unless the visitor has picked light.
const root = document.documentElement;
let saved = null;
try { saved = localStorage.getItem("theme"); } catch {}
root.dataset.theme = saved || "dark";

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

  // Home page grid: GitHub contributions, the last 90 days, oldest first.
  // Squares run down each column of 3, then on to the next column.
  // Draws the copy on this site first, then swaps in the daily update if it is newer.
  const figure = document.getElementById("contributions");
  if (!figure) return;
  const grid = figure.querySelector(".grid");
  const LEVELS = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"];
  let shown = "";
  const draw = ({ weeks }) => {
    const days = weeks.flatMap(week => week.contributionDays).slice(-90);
    const total = days.reduce((sum, day) => sum + day.contributionCount, 0);
    const version = days[days.length - 1].date + " " + String(total).padStart(6, "0");
    if (version <= shown) return;
    shown = version;
    grid.replaceChildren(...days.map(day => {
      const cell = document.createElement("i");
      const level = LEVELS.indexOf(day.contributionLevel);
      const n = day.contributionCount;
      const date = new Date(day.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
      cell.dataset.label = `${n || "No"} contribution${n === 1 ? "" : "s"} on ${date}`;
      if (level > 0) cell.className = "l" + level;
      return cell;
    }));
    figure.querySelector("b").textContent = total.toLocaleString("en-US");
    figure.hidden = false;
  };
  for (const url of ["/contributions.json", "https://cdn.jsdelivr.net/gh/JusticeG23/justice-garner.com@data/contributions.json"]) {
    fetch(url).then(r => r.ok ? r.json() : Promise.reject(r.status)).then(draw).catch(() => {});
  }

  // Label for the square under the pointer, or the last one tapped.
  const tip = figure.querySelector(".tip");
  const hide = () => { tip.hidden = true; };
  grid.addEventListener("pointerover", event => {
    const label = event.target.dataset.label;
    if (!label) return;
    tip.textContent = label;
    tip.hidden = false;
    const center = event.target.offsetLeft + event.target.offsetWidth / 2 - tip.offsetWidth / 2;
    tip.style.left = Math.max(0, Math.min(center, figure.clientWidth - tip.offsetWidth)) + "px";
    tip.style.top = grid.offsetTop - tip.offsetHeight - 8 + "px";
  });
  grid.addEventListener("pointerleave", event => { if (event.pointerType === "mouse") hide(); });
  document.addEventListener("pointerdown", event => { if (!grid.contains(event.target)) hide(); });
});
