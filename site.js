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

  // Home page grid: GitHub contributions, one square per day for the last 90 days, one column per week.
  // A daily workflow refreshes the "data" branch; the copy on main is a fallback.
  const figure = document.getElementById("contributions");
  if (!figure) return;
  const LEVELS = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"];
  const load = url => fetch(url).then(r => r.ok ? r.json() : Promise.reject(r.status));
  load("https://raw.githubusercontent.com/JusticeG23/justice-garner.com/data/contributions.json")
    .catch(() => load("/contributions.json"))
    .then(({ weeks }) => {
      const grid = figure.querySelector(".grid");
      const days = weeks.flatMap(week => week.contributionDays).slice(-90);
      const weekday = day => new Date(day.date).getUTCDay();
      days.forEach((day, i) => {
        const cell = document.createElement("i");
        const column = Math.floor((i + weekday(days[0])) / 7);
        const level = LEVELS.indexOf(day.contributionLevel);
        cell.style.gridArea = `${weekday(day) + 1} / ${column + 1}`;
        cell.title = `${day.contributionCount} on ${day.date}`;
        if (level > 0) {
          cell.className = "l" + level;
          cell.style.setProperty("--d", column * 50 + "ms");
        }
        grid.append(cell);
      });
      figure.querySelector("b").textContent = days.reduce((sum, day) => sum + day.contributionCount, 0).toLocaleString("en-US");
      figure.hidden = false;
    })
    .catch(() => {});
});
