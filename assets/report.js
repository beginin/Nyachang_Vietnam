// The tables remain the complete, printable version of the data.
const topicIcons = [
  "M20 8H5a2 2 0 0 1-.4-4L17 2v6M3 6v13a2 2 0 0 0 2 2h15V8m1 5h-5a1.5 1.5 0 0 0 0 3h5z",
  "M3 10 12 3l9 7v9a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2z",
  "M2 9a10.5 10.5 0 0 1 19 6L2 9Zm6 2c1-3 4-6 7-6 1.5 2 1.4 5 0 8m.6-10-.6 2m-3.5 7L9 20m-6 1c3-2 10-2 16 0",
  "m3 11 2.5-6h13l2.5 6M3 18h18v-6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v6ZM5 18v2m14-2v2M6 14.5h2m8 0h2",
  "M8 3V1m-5 3L2 3m11 1 1-1M3 9H1m4 3a4.5 4.5 0 1 1 7-5M9 20a4 4 0 1 1 0-8 6 6 0 0 1 11 2 3 3 0 0 1-1 6z",
  "M4 3v5a3 3 0 0 0 6 0V3M7 3v18m12 0V3c-4 1-5 6-5 11h5",
  "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
  "M12 2c3 2 5 3 9 3v6c0 5-4 9-9 11-5-2-9-6-9-11V5c4 0 6-1 9-3Zm0 6v5m0 3h.01",
  "M6 10V7a6 6 0 0 1 12 0v3M5 10h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Zm7 4v3",
  "M5 2h14v20H5zM8 18h8m0-9a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm-8 0h8M12 5c-2 2-2 6 0 8 2-2 2-6 0-8Z",
  "M21 13a4 4 0 0 1-4 4H9l-6 4V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4ZM8 10h.01M12 10h.01M16 10h.01",
  "M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-11 4a6 6 0 0 1 8 0m-4 4h.01",
];

function topicsChart(rows, sizes) {
  const list = document.createElement("ol");
  list.className = "topics chart";
  rows.forEach(([topic, count, share, note], i) => {
    const item = document.createElement("li");
    item.innerHTML = `<span class="topic-name"><svg class="icon" aria-hidden="true" viewBox="0 0 24 24">
      <path d="${topicIcons[i] || topicIcons[10]}"/></svg><span></span></span>
      <span class="track" aria-hidden="true"></span><strong></strong><span class="share"></span>`;
    item.querySelector(".topic-name span").textContent = topic;
    item.querySelector("strong").textContent = count;
    item.querySelector(".share").textContent = share;
    item.style.setProperty("--size", sizes[i]);
    if (note) item.title = note;
    list.append(item);
  });
  return list;
}

function monthlyChart(rows, sizes, peak) {
  const chart = document.createElement("div");
  chart.className = "monthly chart";
  const bars = document.createElement("div");
  bars.className = "bars";
  const info = document.createElement("div");
  info.className = "month-info";
  info.setAttribute("aria-live", "polite");
  chart.append(bars, info);

  function showMonth(index) {
    const [month, count, topics, note] = rows[index];
    [...bars.children].forEach((item, i) => item.setAttribute("aria-pressed", i === index));
    const heading = document.createElement("strong");
    heading.textContent = `${month} · ${count}`;
    const popular = document.createElement("span");
    popular.textContent = `Главные темы: ${topics}`;
    info.replaceChildren(heading, popular, note);
  }

  rows.forEach(([month, count], i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", `${month}: ${count}`);
    button.style.setProperty("--size", sizes[i]);
    button.innerHTML = '<span class="bar"><span></span></span><span class="month"></span>';
    button.querySelector(".bar span").textContent = count;
    button.querySelector(".month").textContent = month.slice(0, 3);
    button.addEventListener("click", () => showMonth(i));
    bars.append(button);
  });
  showMonth(peak);
  return chart;
}

function addChart(id, render) {
  const section = document.getElementById(id);
  const table = section.querySelector("table");
  const rows = [...table.tBodies[0].rows].map(row => [...row.cells].map(cell => cell.textContent));
  const values = rows.map(row => Number(row[1].replace(/\s/g, "")));
  const max = Math.max(...values);
  if (!(max > 0)) return;
  const chart = render(rows, values.map(value => `${100 * value / max}%`), values.indexOf(max));
  const controls = section.querySelector(".switch");
  const [graph, grid] = controls.querySelectorAll("button");
  table.before(chart);
  function display(showChart) {
    table.hidden = showChart;
    chart.hidden = !showChart;
    graph.setAttribute("aria-pressed", showChart);
    grid.setAttribute("aria-pressed", !showChart);
  }
  graph.addEventListener("click", () => display(true));
  grid.addEventListener("click", () => display(false));
  display(true);
  controls.hidden = false;
}

addChart("topics", topicsChart);
addChart("season", monthlyChart);

const chapters = [...document.querySelectorAll("#problems details")];
const expand = document.querySelector(".expand");
const allOpen = () => chapters.every(item => item.open);
expand.hidden = false;
expand.addEventListener("click", () => {
  const open = !allOpen();
  chapters.forEach(item => item.open = open);
});
chapters.forEach(item => item.addEventListener("toggle", () => {
  expand.textContent = allOpen() ? "Свернуть все" : "Раскрыть все";
}));

const menu = document.querySelector(".menu");
const nav = document.getElementById("nav");
const links = [...nav.querySelectorAll("a")];
const sections = links.map(link => document.querySelector(link.hash));
let current;
function markSection() {
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const active = atEnd ? sections.length - 1
    : sections.findLastIndex(section => section.getBoundingClientRect().top <= 130);
  if (active < 0 || current === active) return;
  links[current]?.removeAttribute("aria-current");
  links[active].setAttribute("aria-current", "location");
  current = active;
}
window.addEventListener("scroll", markSection, { passive: true });
window.addEventListener("resize", markSection);
markSection();

function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
  if (open) links[0].focus({ preventScroll: true });
}
menu.hidden = false;
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
document.addEventListener("click", event => {
  if (nav.classList.contains("open") && !menu.contains(event.target)) setMenu(false);
});
document.addEventListener("focusin", event => {
  if (nav.classList.contains("open") && !nav.contains(event.target) && event.target !== menu) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});
