"use strict";

const initialEvents = [
  { id: "sample-1", name: "Sunday at the Market", date: "2026-12-13", description: "A slow morning, good coffee, and a wander through our favorite local makers.", category: "Out & About" },
  { id: "sample-2", name: "The Little Things Dinner", date: "2026-12-19", description: "Bring a dish, bring a friend. We'll take care of the candlelight and the playlist.", category: "Gather & Share" },
  { id: "sample-3", name: "Make Something Day", date: "2026-12-27", description: "An easygoing afternoon of clay, color, and making a little mess together.", category: "Make & Create" },
  { id: "sample-4", name: "Autumn Photo Walk", date: "2025-10-18", description: "A gentle stroll through the old town, looking for small details and golden light.", category: "Out & About" },
  { id: "sample-5", name: "Summer Garden Social", date: "2025-07-06", description: "An evening of fresh food, garden flowers, and stories around the table.", category: "Gather & Share" }
];

let events = [...initialEvents];
const eventList = document.querySelector("#event-list");
const eventForm = document.querySelector("#event-form");
const searchInput = document.querySelector("#search-events");
const formMessage = document.querySelector("#form-message");
const emptyState = document.querySelector("#empty-state");
const eventCount = document.querySelector("#event-count");
const dateField = document.querySelector("#event-date");
const themeToggle = document.querySelector("#theme-toggle");

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const dark = theme === "dark";
  themeToggle.setAttribute("aria-label", `Switch to ${dark ? "light" : "dark"} theme`);
  themeToggle.querySelector("[aria-hidden]").textContent = dark ? "☀" : "☾";
  themeToggle.querySelector(".theme-label").textContent = dark ? "Light mode" : "Dark mode";
}

let savedTheme = "light";
try { savedTheme = localStorage.getItem("event-horizon-theme") || "light"; } catch {}
setTheme(savedTheme === "dark" ? "dark" : "light");
themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(nextTheme);
  try { localStorage.setItem("event-horizon-theme", nextTheme); } catch {}
});

document.querySelector("#current-year").textContent = new Date().getFullYear();

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    weekday: "short", month: "short", day: "numeric", year: "numeric"
  });
}

function isPast(dateString) {
  return dateString < localDateString();
}

function renderEvents() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const visibleEvents = events
    .filter((event) => `${event.name} ${event.date} ${formatDate(event.date)}`.toLocaleLowerCase().includes(query))
    .sort((a, b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name));

  eventList.replaceChildren();
  visibleEvents.forEach((event) => {
    const past = isPast(event.date);
    const card = document.createElement("article");
    card.className = `event-card${past ? " past" : ""}`;

    const top = document.createElement("div");
    top.className = "card-top";
    const category = document.createElement("span");
    category.className = "event-category";
    category.textContent = event.category || "On the calendar";
    const status = document.createElement("span");
    status.className = "event-status";
    status.textContent = past ? "Happened" : "Coming up";
    top.append(category, status);

    const title = document.createElement("h3");
    title.className = "event-title";
    title.textContent = event.name;
    const description = document.createElement("p");
    description.className = "event-description";
    description.textContent = event.description;

    const bottom = document.createElement("div");
    bottom.className = "card-bottom";
    const date = document.createElement("div");
    date.className = "date-display";
    const icon = document.createElement("span");
    icon.className = "date-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "◷";
    const dateText = document.createElement("span");
    dateText.className = "date-day";
    dateText.textContent = formatDate(event.date);
    date.append(icon, dateText);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.setAttribute("aria-label", `Delete ${event.name}`);
    deleteButton.innerHTML = "<span aria-hidden='true'>×</span> Remove";
    deleteButton.addEventListener("click", () => {
      events = events.filter((item) => item.id !== event.id);
      renderEvents();
    });
    bottom.append(date, deleteButton);
    card.append(top, title, description, bottom);
    eventList.append(card);
  });

  emptyState.hidden = visibleEvents.length !== 0;
  eventCount.textContent = `${visibleEvents.length} ${visibleEvents.length === 1 ? "event" : "events"}`;
}

eventForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.querySelector("#event-name").value.trim();
  const date = dateField.value;
  const description = document.querySelector("#event-description").value.trim();

  if (!name || !date || !description) {
    formMessage.textContent = "Please complete all three fields before adding your event.";
    formMessage.classList.remove("success");
    const missing = [
      [name, document.querySelector("#event-name")],
      [date, dateField],
      [description, document.querySelector("#event-description")]
    ].find(([value]) => !value);
    missing[1].focus();
    return;
  }

  events.push({ id: `event-${Date.now()}-${Math.random().toString(16).slice(2)}`, name, date, description, category: "Just Added" });
  eventForm.reset();
  formMessage.textContent = "Your event is on the calendar.";
  formMessage.classList.add("success");
  renderEvents();
  document.querySelector("#events").scrollIntoView({ behavior: "smooth", block: "start" });
});

searchInput.addEventListener("input", renderEvents);
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
});

renderEvents();
