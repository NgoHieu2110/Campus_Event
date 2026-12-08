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

  renderEvents(events)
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

function renderEvents(list){
  const listEL = document.getElementById("event-list");
  const messageEL = document.getElementById("events-message")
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

    if (messageEL) {
      messageEL.textContent = "Showing 0 events";
    }
    return;
  }

  // 3. Tạo từng cột và card cho mỗi event
  const fragment = document.createDocumentFragment();

  list.forEach((event) => {
    const col = document.createElement("div");
    col.className = "col-md-6 col-lg-4";

    const available = getAvailablePlaces(event);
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
          <small class="text-secondary">Capacity: ${escapeHtml(event.capacity)} - Registered: TBA</small>
          <div class="mt-auto">
            <button
              type="button"
              class="btn btn-primary btn-sm event-details-btn"
              data-event-id="${escapeHtml(eventId)}"
            >
              Details
            </button>
          </div>
        </div>
      </div>
    `;

    fragment.appendChild(col);
  });

  listEL.appendChild(fragment);
  if (messageEL) {
    const label = list.length === 1 ? "event" : "events";
    messageEL.textContent = `Showing ${list.length} ${label}`;
  }
}

function showEventDetails(eventId) {
  if (eventId === undefined || eventId === null || eventId === "") return;

  // So sánh linh hoạt giữa string/number để tránh lệch kiểu id từ dataset và JSON
  const event = events.find((item) => String(item.id) === String(eventId));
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

function setupEventHandlers() {
  const listEl = document.getElementById("event-list");
  if (!listEl) return;

  listEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".event-details-btn");
    if (!btn || !listEl.contains(btn)) return;
    const id = btn.dataset.eventId;
    showEventDetails(id);
  });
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