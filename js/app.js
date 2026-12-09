/*
 * AUT BME Web Development — Event Portal starter
 *
 * The application functionality is intentionally not implemented here.
 * Use the official homework specification to decide what to build.
 */

"use strict";

// Initial application state.
// Decide what additional state your implementation needs.
let events = [];
let registrations = [];

const DEFAULT_FILTERS = {
  search: "",        
  category: "",      
  sort: "date",      
};

let filters = {...DEFAULT_FILTERS};

document.addEventListener("DOMContentLoaded", initializeApp);

async function initializeApp() {
  // TODO: Load the initial events from data/events.json.
  const messageEL = document.getElementById("events-message")
  if(messageEL){
    messageEL.textContent=""
  }

  try{
    await loadEvents("./data/events.json");
    console.log(events)
  }catch(error){
    console.error("failed to load events", error)
    if (messageEL) {
      messageEL.textContent = `Could not load events: ${error.message}`;
    }
  }

  populateCategoryOptions()
  updateCatalogue()
  setupEventHandlers()
  // TODO: Set up event handlers.
  // TODO: Render the application.
}

/*
 * Suggested responsibilities (you may organize your code differently):
 * - loadEvents()
 * - renderEvents()
 * - filterAndSortEvents()
 * - renderRegistrations()
 * - renderEventManagement()
 * - save/load data from localStorage
 *
 * These are suggestions, not prewritten solutions.
 */

function getRegistrationCount(evenID){
  if(!Array.isArray(registrations)) return 0;
  return registrations.filter(reg => reg.eventId === evenID).length;
}

function getAvailablePlaces(event){
  if(!event) return 0;
  return Math.max(0, event.capacity - getRegistrationCount(event.id));
}

function getEventTime(event){
  const time = new Date(event.date).getTime();
  return Number.isNaN(time) ? Infinity : time;
}

function getCategories(){
  const categorySet = new Set();

  events.forEach((event)=>{
    const category = String(event.category??"").trim();
    if(category !== "") categorySet.add(category);
  });

  return [...categorySet].sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: "base" })
  );
}

function findEventById(eventId) {
  if (eventId === undefined || eventId === null || eventId === "") return null;
  return events.find((item) => String(item.id) === String(eventId)) ?? null;
}

function clearRegisterFormErrors() {
  const form = document.getElementById("registerForm");
  const generalError = document.getElementById("registerFormError");

  if (form) {
    form.querySelectorAll(".is-invalid").forEach((el) => {
      el.classList.remove("is-invalid");
    });
    form.querySelectorAll(".invalid-feedback").forEach((el) => {
      el.textContent = "";
    });
  }

  if (generalError) {
    generalError.textContent = "";
    generalError.classList.add("d-none");
  }
}

function resetRegisterForm() {
  const form = document.getElementById("registerForm");
  if (!form) return;

  form.reset();
  clearRegisterFormErrors();
}

function openRegisterModal(eventId) {
  const event = findEventById(eventId);
  if (!event) return;

  const modalEl = document.getElementById("registerModal");
  const titleEl = document.getElementById("registerEventTitle");
  const eventIdEl = document.getElementById("registerEventId");
  if (!modalEl || !titleEl || !eventIdEl) return;

  resetRegisterForm();
  titleEl.textContent = event.title ?? "Untitled Event";
  eventIdEl.value = String(event.id);

  if (typeof bootstrap === "undefined" || !bootstrap.Modal) return;

  modalEl.addEventListener(
    "shown.bs.modal",
    () => document.getElementById("registerName")?.focus(),
    { once: true }
  );

  bootstrap.Modal.getOrCreateInstance(modalEl).show();
}

function populateCategoryOptions(){
  const selectEl = document.getElementById("event-category");
  if (!selectEl) return;

  const categories = getCategories();
  if (filters.category !== "" && !categories.includes(filters.category)) {
    filters.category = "";
  }
  selectEl.innerHTML = "";
  const allOption = document.createElement("option");
  allOption.value = "";
  allOption.textContent = "All categories";
  selectEl.appendChild(allOption);

  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    selectEl.appendChild(option);
  });

  selectEl.value = filters.category;
}

function matchesSearch(event,keyword){
  if(!keyword) return true;

  const text = [event.title, event.description, event.location]
        .map((field) => String(field??"").toLowerCase())
        .join("");

  return text.includes(keyword);
}

function compareByDate(a,b){
  const timeA = getEventTime(a);
  const timeB = getEventTime(b);

  if(timeA === timeB) return 0;
  return timeA < timeB ? -1 : 1;
}

function compareByTitle(a,b){
  return String(a.title ?? "").localeCompare(String(b.title ?? ""), undefined, {
    sensitivity: "base",
  });
}

function getComparator(sortType){
  switch(sortType){
    case "title":
      return (a,b) => compareByTitle(a,b) || compareByDate(a,b);
    case "places":
      return (a,b) => getAvailablePlaces(b) - getAvailablePlaces(a) ||
                      compareByDate(a,b) || compareByTitle(a,b);
    case "date":
      return(a,b) => compareByDate(a,b) || compareByTitle(a,b)
  }
}

function filterAndSortEvents(){
  let results = [...events];

  const keyword = filters.search.trim().toLowerCase();
  results = results.filter((event)=> matchesSearch(event,keyword));

  if(filters.category !== ""){
    results = results.filter((event) => event.category === filters.category);
  }

  results.sort(getComparator(filters.sort));

  return results;
}

function updateCatalogue() {
  const visibleEvents = filterAndSortEvents();
  renderEvents(visibleEvents);
}

function formatDate(isoString) {
  if (!isoString) return "TBA";

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return String(isoString);

  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

async function loadEvents(url = "./data/events.json", {timeoutMs = 8000} = {}){
  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(),timeoutMs);

  try{
    const response = await fetch(url, {
      method: "GET",
      headers: {Accept: "application/json"},
      signal: controller.signal,
    });
    if(!response.ok) {
      throw new Error(`HTTP error ${response.status} (${response.statusText})`);
    }

    const data = await response.json();
    events = Array.isArray(data)? data: (data.event??[]);
    return events;
  }catch(error){
    if (error.name === "AbortError") {
      throw new Error(`Request timed out after ${timeoutMs}ms`);
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function getActiveFilterText() {
  const parts = [];

  const keyword = filters.search.trim();
  if (keyword !== "") parts.push(`Search: "${keyword}"`);
  if (filters.category !== "") parts.push(`Category: ${filters.category}`);
  if(filters.sort !=="") parts.push(`Sort: ${filters.sort}`);

  return parts.join(" · ");
}

function updateEventMessage(count){
  const messageEL = document.getElementById("events-message");
  if (!messageEL) return;

  const total = events.length;
  const label = total === 1 ? "event" : "events";

  let text = `Showing ${count} of ${total} ${label}`;

  const filterText = getActiveFilterText();
  if (filterText !== "") {
    text += ` (Filtered by ${filterText})`;
  }

  messageEL.textContent = text;
}

function renderEvents(list){
  const listEL = document.getElementById("event-list");
  if(!listEL) return;
  listEL.innerHTML = "";

  if(!Array.isArray(list)||list.length === 0){
    if (!Array.isArray(events) || events.length === 0) {
      listEL.innerHTML = `
        <div class="col-12">
          <div class="alert alert-secondary mb-0" role="alert">
            No event.
          </div>
        </div>
      `;
    } else {
      listEL.innerHTML = `
        <div class="col-12">
          <div class="alert alert-secondary mb-0" role="alert">
            <div class="fw-semibold mb-1">No events match find/filter.</div>
            <p class="mb-2 small">try another filter or keyword.</p>
            <button
              type="button"
              id="clear-filters-btn"
              class="btn btn-outline-secondary btn-sm clear-filters-btn"
            >
              Clear filters
            </button>
          </div>
        </div>
      `;
    }

    updateEventMessage(0);
    return;
  }

  const fragment = document.createDocumentFragment();

  list.forEach((event) => {
    const col = document.createElement("div");
    col.className = "col-md-6 col-lg-4";

    const available = getAvailablePlaces(event);
    const registeredCount = getRegistrationCount(event.id);
    const isFull = available === 0;
    const formattedDate = formatDate(event.date);
    const eventId = event.id ?? "";
    //const registered = getRegisteredCount(eventId)

    col.innerHTML = `
      <div class="card h-100 shadow-sm">
        <div class="card-body d-flex flex-column">
          <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
            <span class="badge text-bg-light border">${escapeHtml(event.category ?? "General")}</span>
            <small class="text-secondary">${available} spots left</small>
          </div>
          <h5 class="card-title">${escapeHtml(event.title ?? "Untitled Event")}</h5>
          <p class="card-text small mb-1"><strong>Date:</strong> ${escapeHtml(formattedDate)}</p>
          <p class="card-text small mb-2"><strong>Location:</strong> ${escapeHtml(event.location ?? "TBA")}</p>
          <small class="text-secondary">Capacity: ${escapeHtml(event.capacity)} - Registered: ${registeredCount}</small>
          <div class="mt-auto pt-3 d-flex gap-2">
            <button
              type="button"
              class="btn btn-primary btn-sm event-details-btn"
              data-event-id="${escapeHtml(eventId)}"
            >
              Details
            </button>
            <button
              type="button"
              class="btn btn-primary btn-sm register-btn"
              data-event-id="${escapeHtml(eventId)}"
              ${isFull ? "disabled" : ""}
            >
              ${isFull ? "Event full" : "Register"}
            </button>
          </div>

        </div>
      </div>
    `;

    fragment.appendChild(col);
  });

  listEL.appendChild(fragment);
  updateEventMessage(list.length);
}

function showEventDetails(eventId) {
  // So sánh linh hoạt giữa string/number để tránh lệch kiểu id từ dataset và JSON
  const event = findEventById(eventId);
  if (!event) return;

  const titleEl = document.getElementById("eventDetailsModalLabel");
  const categoryEl = document.getElementById("modalEventCategory");
  const dateEl = document.getElementById("modalEventDate");
  const locationEl = document.getElementById("modalEventLocation");
  const descriptionEl = document.getElementById("modalEventDescription");
  const capacityEl = document.getElementById("modalEventCapacity");
  const availableEl = document.getElementById("modalEventAvailable");

  if (titleEl) titleEl.textContent = event.title ?? "Untitled Event";
  if (categoryEl) categoryEl.textContent = event.category ?? "General";
  if (dateEl) dateEl.textContent = formatDate(event.date);
  if (locationEl) locationEl.textContent = event.location || "Location TBA";
  if (descriptionEl) {
    descriptionEl.textContent = event.description ?? "No description available.";
  }
  if (capacityEl) {
    capacityEl.textContent = String(event.capacity ?? 0);
  }
  if (availableEl) {
    availableEl.textContent = String(getAvailablePlaces(event));
  }

  const modalEl = document.getElementById("eventDetailsModal");
  if (!modalEl || typeof bootstrap === "undefined" || !bootstrap.Modal) return;

  const modalInstance = bootstrap.Modal.getOrCreateInstance(modalEl);
  modalInstance.show();
}

function resetFilters(){
  filters = {...DEFAULT_FILTERS};
}

function syncControlsWithFilters() {
  const searchEl = document.getElementById("event-search");
  const categoryEl = document.getElementById("event-category");
  const sortEl = document.getElementById("event-sort");

  if (searchEl) searchEl.value = filters.search;
  if (categoryEl) categoryEl.value = filters.category;
  if (sortEl) sortEl.value = filters.sort;
}

function clearFilters() {
  resetFilters();
  syncControlsWithFilters();
  updateCatalogue();
}

function setupEventHandlers() {
  const listEl = document.getElementById("event-list");
  const searchEl = document.getElementById("event-search");
  const categoryEl = document.getElementById("event-category");
  const sortEl = document.getElementById("event-sort");
  const toolbarClearBtn = document.getElementById("toolbar-clear-btn");

  if (searchEl) {
    searchEl.addEventListener("input", () => {
      filters.search = searchEl.value;
      updateCatalogue();
    });
  }

  if (categoryEl) {
    categoryEl.addEventListener("change", () => {
      filters.category = categoryEl.value;
      updateCatalogue();
    });
  }

  if (sortEl) {
    sortEl.addEventListener("change", () => {
      filters.sort = sortEl.value;
      updateCatalogue();
    });
  }

  if (toolbarClearBtn) {
    toolbarClearBtn.addEventListener("click", clearFilters);
  }

  if (listEl) {
    listEl.addEventListener("click", (e) => {
      const detailsBtn = e.target.closest(".event-details-btn");
      if (detailsBtn && listEl.contains(detailsBtn)) {
        showEventDetails(detailsBtn.dataset.eventId);
        return;
      }

      const registerBtn = e.target.closest(".register-btn");
      if(registerBtn && listEl.contains(registerBtn)) {
          openRegisterModal(registerBtn.dataset.eventId);
          return;
      }

      const clearBtn = e.target.closest(".clear-filters-btn");
      if (clearBtn && listEl.contains(clearBtn)) {
        clearFilters();
      }
    });
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
  
}