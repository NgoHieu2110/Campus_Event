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

const MIN_NAME_LENGTH = 2;
const MAX_NAME_LENGTH = 100;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TOAST_STYLES = {
  success: "text-bg-success",
  danger: "text-bg-danger",
  info: "text-bg-info",
};

const TOAST_DELAY_MS = 4000;

const EVENT_FORM_FIELDS = [
  "eventTitle",
  "eventCategory",
  "eventCapacity",
  "eventDate",
  "eventLocation",
  "eventDescription",
];

const MAX_EVENT_TITLE_LENGTH = 100;
const MAX_EVENT_CATEGORY_LENGTH = 50;
const MAX_EVENT_LOCATION_LENGTH = 100;
const MAX_EVENT_DESCRIPTION_LENGTH = 500;

const STORAGE_PREFIX = "autEvents."; // Prefix "autEvents." keeps this project's data separate from other pages
const EVENTS_KEY = `${STORAGE_PREFIX}events`;
const REGISTRATIONS_KEY = `${STORAGE_PREFIX}registrations`;

document.addEventListener("DOMContentLoaded", initializeApp);

async function loadInitialEvents() {
  const storedEvents = loadStoredEvents();
  if (storedEvents !== null) {
    events = storedEvents;
    return;
  }
  await loadEvents("./data/events.json"); 
  saveEvents(); 
}

function restoreRegistrations(eventsLoaded) {
  const storedRegistrations = loadStoredRegistrations();
  if (!eventsLoaded) {
    registrations = storedRegistrations;
    return;
  }

  registrations = removeOrphanRegistrations(storedRegistrations, events);
  if (registrations.length !== storedRegistrations.length) {
    saveRegistrations(); 
  }
}

async function initializeApp() {
  // TODO: Load the initial events from data/events.json.
  const messageEL = document.getElementById("events-message")
  if(messageEL){
    messageEL.textContent=""
  }
  let eventsLoaded = true;
  let loadErrorText = "";
  try{
    await loadInitialEvents();
  }catch(error){
    eventsLoaded = false;
    loadErrorText = `Could not load events: ${error.message}`;
    console.error("failed to load events", error);
  }

  restoreRegistrations(eventsLoaded);

  if (loadErrorText && messageEL) {
    messageEL.textContent = loadErrorText; 
  }
  populateCategoryOptions()
  // TODO: Render the application.
  updateCatalogue()
  renderRegistrations() //Feature C
  renderEventManagement() //Feature E 
  // TODO: Set up event handlers.
  setupEventHandlers()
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

//Feature C
function normalizeEmail(email) {
  return String(email ?? "").trim().toLowerCase();
}
//Feature C
function isValidEmail(email) {
  return EMAIL_PATTERN.test(normalizeEmail(email));
}
//Feature C
function isDuplicateRegistration(eventId, email) {
  if (!Array.isArray(registrations)) return false;

  const targetEmail = normalizeEmail(email);

  return registrations.some(
    (reg) =>
      String(reg.eventId) === String(eventId) &&
      normalizeEmail(reg.email) === targetEmail
  );
}
//Feature C
function validateRegistrationForm(data) {
  const errors = {};

  const name = String(data?.name ?? "").trim();
  if (name === "") {
    errors.name = "Please enter your full name.";
  } else if (name.length < MIN_NAME_LENGTH) {
    errors.name = `Name must be at least ${MIN_NAME_LENGTH} characters.`;
  } else if (name.length > MAX_NAME_LENGTH) {
    errors.name = `Name must be at most ${MAX_NAME_LENGTH} characters.`;
  }

  const email = normalizeEmail(data?.email);
  if (email === "") {
    errors.email = "Please enter your email address.";
  } else if (!isValidEmail(email)) {
    errors.email = "Please enter a valid email address, for example name@example.com.";
  }

  if (data?.confirmed !== true) {
    errors.confirmed = "You must confirm before registering.";
  }

  return errors;
}
//Feature C
function readRegisterFormData() {
  return {
    eventId: document.getElementById("registerEventId")?.value ?? "",
    name: (document.getElementById("registerName")?.value ?? "").trim(),
    email: normalizeEmail(document.getElementById("registerEmail")?.value),
    confirmed: document.getElementById("registerConfirm")?.checked === true,
  };
}
//Feature C
function generateRegistrationId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `reg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
//Feature C
function createRegistration(event, data) {
  return {
    id: generateRegistrationId(),
    eventId: event.id,
    name: data.name,
    email: data.email,
    registeredAt: new Date().toISOString(),
  };
}
//Feature C
function showRegisterFieldErrors(errors) {
  const fields = [
    { key: "name", inputId: "registerName", errorId: "registerNameError" },
    { key: "email", inputId: "registerEmail", errorId: "registerEmailError" },
    { key: "confirmed", inputId: "registerConfirm", errorId: "registerConfirmError" },
  ];

  fields.forEach(({ key, inputId, errorId }) => {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (!input || !errorEl) return;

    if (errors[key]) {
      input.classList.add("is-invalid");
      errorEl.textContent = errors[key];
    }
  });
}
//Feature C
function showRegisterGeneralError(message) {
  const el = document.getElementById("registerFormError");
  if (!el) return;
  el.textContent = message;
  el.classList.remove("d-none");
}
//Feature C
function refreshAfterRegistrationChange() {
  updateCatalogue();
  renderRegistrations();
  renderEventManagement();
}
//Feature C
function closeRegisterModal() {
  const modalEl = document.getElementById("registerModal");
  if (!modalEl || typeof bootstrap === "undefined" || !bootstrap.Modal) return;
  bootstrap.Modal.getInstance(modalEl)?.hide();
}
//Feature C
function showMessage(text, type = "success") {
  const container = document.getElementById("toastContainer");
  if (!container || typeof bootstrap === "undefined" || !bootstrap.Toast) {
    console.warn(text);
    return;
  }

  const styleClass = TOAST_STYLES[type] ?? TOAST_STYLES.success;

  const toastEl = document.createElement("div");
  toastEl.className = `toast align-items-center border-0 ${styleClass}`;
  toastEl.setAttribute("role", type === "danger" ? "alert" : "status");

  const wrapper = document.createElement("div");
  wrapper.className = "d-flex";

  const body = document.createElement("div");
  body.className = "toast-body";
  body.textContent = text; // user-entered names go through textContent

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "btn-close btn-close-white me-2 m-auto";
  closeBtn.setAttribute("data-bs-dismiss", "toast");
  closeBtn.setAttribute("aria-label", "Close");

  wrapper.append(body, closeBtn);
  toastEl.appendChild(wrapper);
  container.appendChild(toastEl);

  toastEl.addEventListener("hidden.bs.toast", () => toastEl.remove(), { once: true });

  new bootstrap.Toast(toastEl, { delay: TOAST_DELAY_MS }).show();
}
//Feature C
function showSuccessMessage(message) {
  showMessage(message, "success");
}
//Feature C
function handleRegisterSubmit(e) {
  // 1. Stop the page from reloading
  e.preventDefault();

  // Clear errors from the previous attempt
  clearRegisterFormErrors();

  // 2. Read and normalise the values
  const data = readRegisterFormData();

  // 3. Validate the fields
  const errors = validateRegistrationForm(data);
  if (Object.keys(errors).length > 0) {
    showRegisterFieldErrors(errors);
    return;
  }

  // 4. Look the event up again
  const event = findEventById(data.eventId);
  if (!event) {
    showRegisterGeneralError("This event no longer exists.");
    return;
  }

  // 5. Capacity check
  if (getAvailablePlaces(event) <= 0) {
    showRegisterGeneralError("Sorry, this event is already full.");
    return;
  }

  // 6. Duplicate check 
  if (isDuplicateRegistration(event.id, data.email)) {
    showRegisterGeneralError("This email address is already registered for this event.");
    return;
  }

  // 7. Create the registration and add it
  registrations.push(createRegistration(event, data));

  // 8. Persist 
  saveRegistrations();

  // 9. Update the UI
  refreshAfterRegistrationChange();

  // 10. Close the modal and confirm
  closeRegisterModal();
  showSuccessMessage(`${data.name} registered for "${event.title}".`);
}
//Feature D
function getRegistrationCount(evenID){
  if(!Array.isArray(registrations)) return 0;
  return registrations.filter(
    (reg) => String(reg.eventId) === String(evenID)
  ).length;
}
//Feature A
function getAvailablePlaces(event){
  if(!event) return 0;
  return Math.max(0, event.capacity - getRegistrationCount(event.id));
}

function getEventTime(event){
  const time = new Date(event.date).getTime();
  return Number.isNaN(time) ? Infinity : time;
}
//Feature B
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
//Feature B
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
//Feature B
function updateCatalogue() {
  const visibleEvents = filterAndSortEvents();
  renderEvents(visibleEvents);
}
//Feature A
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
//Feature A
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
//Feature A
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
//Feature D
function createRegistrationItem(reg) {
  const event = findEventById(reg.eventId);

  const card = document.createElement("div");
  card.className = "card mb-2";

  const body = document.createElement("div");
  body.className = "card-body py-2";

  const title = document.createElement("h5");
  title.className = "h6 mb-1";
  if (event) {
    title.textContent = event.title;
  } else {
    title.textContent = "Event no longer available";
    title.classList.add("text-danger");
  }

  const date = document.createElement("p");
  date.className = "small mb-1";
  date.textContent = event ? formatDate(event.date) : "Date unavailable";

  const name = document.createElement("p");
  name.className = "small mb-0";
  name.textContent = `Attendee: ${reg.name || "Unknown"}`;

  const email = document.createElement("p");
  email.className = "small text-secondary mb-2";
  email.textContent = `Email: ${reg.email || "Unknown"}`;

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "btn btn-outline-danger btn-sm cancel-reg-btn";
  cancelBtn.textContent = "Cancel registration";
  cancelBtn.dataset.registrationId = reg.id;

  body.append(title, date, name, email, cancelBtn);
  card.appendChild(body);
  return card;
}
//Feature D
function renderRegistrations() {
  const listEl = document.getElementById("registration-list");
  if (!listEl) return;

  listEl.innerHTML = "";

  if (!Array.isArray(registrations) || registrations.length === 0) {
    const empty = document.createElement("p");
    empty.className = "text-secondary mb-0";
    empty.textContent = "You have not registered for any events yet.";
    listEl.appendChild(empty);
    return;
  }
  
  const fragment = document.createDocumentFragment();
  registrations.forEach((reg) => {
    if (!reg) return; // bỏ qua phần tử null/hỏng trong dữ liệu lưu
    fragment.appendChild(createRegistrationItem(reg));
  });
  listEl.appendChild(fragment);
}
//Feature D
function handleCancelRegistration(registrationId) {
  const reg = registrations.find((r) => r.id === registrationId);
  if (!reg) {
    showMessage("This registration could not be found.", "danger");
    return;
  }

  const event = findEventById(reg.eventId);
  const eventTitle = event ? event.title : "this event";
  const confirmed = confirm(
    `Cancel the registration of ${reg.name} for "${eventTitle}"?`
  );
  if (!confirmed) return;

  registrations = registrations.filter((r) => r.id !== registrationId);

  saveRegistrations();

  refreshAfterRegistrationChange();

  showMessage(`Registration for "${eventTitle}" was cancelled.`, "success");
}
//Feature E
function createManageButton(label, className, eventId) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = className;
  btn.textContent = label;
  btn.dataset.eventId = eventId;
  return btn;
}
//Feature E
function createManageToolbar() {
  const toolbar = document.createElement("div");
  toolbar.className = "d-flex justify-content-between align-items-center mb-3";

  const count = document.createElement("span");
  count.className = "text-secondary small";
  count.textContent = `${events.length} ${events.length === 1 ? "event" : "events"}`;

  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.id = "add-event-btn";
  addBtn.className = "btn btn-primary btn-sm";
  addBtn.textContent = "Add event";

  toolbar.append(count, addBtn);
  return toolbar;
}
//Feature E
function createManageRow(event) {
  const row = document.createElement("tr");

  const eventCell = document.createElement("td");
  const title = document.createElement("div");
  title.className = "fw-semibold";
  title.textContent = event.title ?? "Untitled Event";
  const location = document.createElement("div");
  location.className = "small text-secondary";
  location.textContent = event.location || "Location TBA";
  eventCell.append(title, location);

  const categoryCell = document.createElement("td");
  const badge = document.createElement("span");
  badge.className = "badge text-bg-light border";
  badge.textContent = event.category ?? "General";
  categoryCell.appendChild(badge);

  const dateCell = document.createElement("td");
  dateCell.textContent = formatDate(event.date);

  const placesCell = document.createElement("td");
  placesCell.textContent = `${getRegistrationCount(event.id)} / ${event.capacity ?? 0}`;

  const actionsCell = document.createElement("td");
  actionsCell.className = "text-nowrap";
  const editBtn = createManageButton("Edit", "btn btn-outline-primary btn-sm me-1 edit-event-btn", event.id);
  const deleteBtn = createManageButton("Delete", "btn btn-outline-danger btn-sm delete-event-btn", event.id);
  actionsCell.append(editBtn, deleteBtn);

  row.append(eventCell, categoryCell, dateCell, placesCell, actionsCell);
  return row;
}
//Feature E
function createManageTable() {
  const wrapper = document.createElement("div");
  wrapper.className = "table-responsive";

  const table = document.createElement("table");
  table.className = "table table-hover align-middle";

  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  ["Event", "Category", "Date", "Places", "Actions"].forEach((label) => {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = label;
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);

  const tbody = document.createElement("tbody");
  events.forEach((event) => {
    if (!event) return;
    tbody.appendChild(createManageRow(event));
  });

  table.append(thead, tbody);
  wrapper.appendChild(table);
  return wrapper;
}
//Feature E
function renderEventManagement() {
  const listEl = document.getElementById("manage-event-list");
  if (!listEl) return;

  listEl.innerHTML = ""; //delete old information
  listEl.appendChild(createManageToolbar()); 

  if (!Array.isArray(events) || events.length === 0) {
    const empty = document.createElement("div");
    empty.className = "alert alert-secondary mb-0";
    empty.setAttribute("role", "status");
    empty.textContent = "There are no events yet. Use “Add event” to create the first one.";
    listEl.appendChild(empty);
    return;
  }

  listEl.appendChild(createManageTable());
}
//Feature E string -> "YYYY-MM-DDTHH:mm"
function toDateTimeLocalValue(value) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return "";

  const pad = (n) => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}
//Feature E
function populateCategoryDatalist() {
  const datalist = document.getElementById("eventCategoryList");
  if (!datalist) return;

  datalist.innerHTML = "";
  getCategories().forEach((category) => {
    const option = document.createElement("option");
    option.value = category; // gán qua .value nên an toàn
    datalist.appendChild(option);
  });
}
//Feature E
function clearEventFormErrors() {
  const form = document.getElementById("eventForm");
  const generalError = document.getElementById("eventFormError");

  if (form) {
    form.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
    form.querySelectorAll(".invalid-feedback").forEach((el) => (el.textContent = ""));
  }
  if (generalError) {
    generalError.textContent = "";
    generalError.classList.add("d-none");
  }
}
//Feature E
function resetEventForm() {
  const form = document.getElementById("eventForm");
  if (!form) return;

  form.reset();
  document.getElementById("eventFormId").value = "";
  clearEventFormErrors();
}
//Feature E
function fillEventForm(event) {
  document.getElementById("eventFormId").value = String(event.id);
  document.getElementById("eventTitle").value = event.title ?? "";
  document.getElementById("eventCategory").value = event.category ?? "";
  document.getElementById("eventCapacity").value = event.capacity ?? "";
  document.getElementById("eventDate").value = toDateTimeLocalValue(event.date);
  document.getElementById("eventLocation").value = event.location ?? "";
  document.getElementById("eventDescription").value = event.description ?? "";
}
//Feature E
function prepareEventForm() {
  resetEventForm(); // form.reset() + eventFormId = "" + clearEventFormErrors()
  populateCategoryDatalist();
}
//Feature E
function showEventFormModal(titleText) {
  const modalEl = document.getElementById("eventFormModal");
  const titleEl = document.getElementById("eventFormModalLabel");
  if (!modalEl || !titleEl) return;

  titleEl.textContent = titleText;

  if (typeof bootstrap === "undefined" || !bootstrap.Modal) return;

  modalEl.addEventListener(
    "shown.bs.modal",
    () => document.getElementById("eventTitle")?.focus(),
    { once: true }
  );
  bootstrap.Modal.getOrCreateInstance(modalEl).show();
}
//Feature E
function openAddEventModal() {
  prepareEventForm();               
  showEventFormModal("Add event");
}
//Feature E
function openEditEventModal(eventId) {
  const event = findEventById(eventId);
  if (!event) {
    showMessage("This event could not be found.", "danger");
    return;
  }

  prepareEventForm();
  fillEventForm(event);            
  showEventFormModal("Edit event");
}
//Feature E
function handleManageListClick(e) {
  if (e.target.closest("#add-event-btn")) {
    openAddEventModal();
    return;
  }

  const editBtn = e.target.closest(".edit-event-btn");
  if (editBtn) {
    openEditEventModal(editBtn.dataset.eventId);
    return;
  }

  const deleteBtn = e.target.closest(".delete-event-btn");
  if (deleteBtn) {
    handleDeleteEvent(deleteBtn.dataset.eventId);
  }
}
//Feature E
function handleDeleteEvent(eventId) {
  const event = findEventById(eventId);
  if (!event) {
    showMessage("This event could not be found.", "danger");
    return;
  }

  const registeredCount = getRegistrationCount(event.id);
  if (!confirm(buildDeleteConfirmText(event, registeredCount))) return;

  const title = event.title; 
  removeEvent(event.id);
  const removedCount = removeRegistrationsForEvent(event.id);

  saveEvents();
  saveRegistrations();

  refreshAfterEventChange();
  const extra = removedCount > 0
    ? ` ${removedCount} ${removedCount === 1 ? "registration was" : "registrations were"} also removed.`
    : "";
  showSuccessMessage(`Event "${title}" was deleted.${extra}`);
}
//Feature E
function readEventFormData() {
  return {
    title: document.getElementById("eventTitle")?.value ?? "",
    category: document.getElementById("eventCategory")?.value ?? "",
    capacity: document.getElementById("eventCapacity")?.value ?? "", // luôn là chuỗi
    date: document.getElementById("eventDate")?.value ?? "",
    location: document.getElementById("eventLocation")?.value ?? "",
    description: document.getElementById("eventDescription")?.value ?? "",
  };
}
//Feature E
function validateRequiredText(value, label, maxLength) {
  const text = String(value ?? "").trim();
  if (text === "") return `Please enter the ${label}.`;
  if (text.length > maxLength) return `The ${label} must be at most ${maxLength} characters.`;
  return "";
}
//Feature E
function validateEventDate(value) {
  const text = String(value ?? "").trim();
  if (text === "") return "Please choose the date and time.";
  if (Number.isNaN(new Date(text).getTime())) return "Please enter a valid date and time.";
  return "";
}
//Feature E
function validateEventCapacity(value, editingId) {
  const text = String(value ?? "").trim();
  if (text === "") return "Please enter the capacity."; // chặn trước vì Number("") === 0

  const capacity = Number(text);
  if (!Number.isInteger(capacity) || capacity <= 0) {
    return "Capacity must be a positive whole number.";
  }

  if (editingId) {
    const registered = getRegistrationCount(editingId);
    if (capacity < registered) {
      return `Capacity cannot be lower than the ${registered} current ${
        registered === 1 ? "registration" : "registrations"
      }.`;
    }
  }
  return "";
}
//Feature E
function validateEventForm(data, editingId = "") {
  const checks = {
    title: validateRequiredText(data?.title, "title", MAX_EVENT_TITLE_LENGTH),
    category: validateRequiredText(data?.category, "category", MAX_EVENT_CATEGORY_LENGTH),
    capacity: validateEventCapacity(data?.capacity, editingId),
    date: validateEventDate(data?.date),
    location: validateRequiredText(data?.location, "location", MAX_EVENT_LOCATION_LENGTH),
    description: validateRequiredText(data?.description, "description", MAX_EVENT_DESCRIPTION_LENGTH),
  };

  const errors = {};
  Object.entries(checks).forEach(([field, message]) => {
    if (message !== "") errors[field] = message;
  });
  return errors;
}
//Feature E
function showEventFieldErrors(errors) {
  const fields = [
    { key: "title", inputId: "eventTitle", errorId: "eventTitleError" },
    { key: "category", inputId: "eventCategory", errorId: "eventCategoryError" },
    { key: "capacity", inputId: "eventCapacity", errorId: "eventCapacityError" },
    { key: "date", inputId: "eventDate", errorId: "eventDateError" },
    { key: "location", inputId: "eventLocation", errorId: "eventLocationError" },
    { key: "description", inputId: "eventDescription", errorId: "eventDescriptionError" },
  ];

  let firstInvalidInput = null;

  fields.forEach(({ key, inputId, errorId }) => {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (!input || !errorEl) return;

    if (errors[key]) {
      input.classList.add("is-invalid");
      errorEl.textContent = errors[key];
      if (!firstInvalidInput) firstInvalidInput = input;
    }
  });

  firstInvalidInput?.focus(); // đưa con trỏ tới ô lỗi đầu tiên
}
//Feature E
function normalizeEventData(data) {
  return {
    title: String(data.title ?? "").trim(),
    category: String(data.category ?? "").trim(),
    capacity: Number(String(data.capacity ?? "").trim()),
    date: String(data.date ?? "").trim(),
    location: String(data.location ?? "").trim(),
    description: String(data.description ?? "").trim(),
  };
}
//Feature E
function generateEventId() {
  let id;
  do {
    id = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? `evt-${crypto.randomUUID()}`
      : `evt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  } while (findEventById(id)); 
  return id;
}
//Feature E
function addEvent(fields) {
  const newEvent = { id: generateEventId(), ...fields };
  events.push(newEvent);
  return newEvent;
}
//Feature E
function updateEvent(eventId, fields) {
  const event = findEventById(eventId);
  if (!event) return null;

  Object.assign(event, fields); 
  return event;
}
//Feature E
function refreshAfterEventChange() {
  populateCategoryOptions(); 
  updateCatalogue();
  renderEventManagement();
  renderRegistrations(); 
}
//Feature E
function closeEventFormModal() {
  const modalEl = document.getElementById("eventFormModal");
  if (!modalEl || typeof bootstrap === "undefined" || !bootstrap.Modal) return;
  bootstrap.Modal.getInstance(modalEl)?.hide();
}
//Feature E
function removeRegistrationsForEvent(eventId) {
  const before = registrations.length;
  registrations = registrations.filter(
    (reg) => String(reg?.eventId) !== String(eventId)
  );
  return before - registrations.length;
}
//Feature E
function removeEvent(eventId) {
  events = events.filter((item) => String(item.id) !== String(eventId));
}
//Feature E
function buildDeleteConfirmText(event, registeredCount) {
  let text = `Delete the event "${event.title}"?`;
  if (registeredCount > 0) {
    const label = registeredCount === 1 ? "registration" : "registrations";
    text += `\n\nThis will also remove ${registeredCount} ${label}.`;
  }
  return text;
}
//Feature E
function handleEventFormSubmit(e) {
  e.preventDefault();
  clearEventFormErrors();

  const rawData = readEventFormData();
  const editingId = document.getElementById("eventFormId")?.value ?? "";

  const errors = validateEventForm(rawData, editingId);
  if (Object.keys(errors).length > 0) {
    showEventFieldErrors(errors);
    return;
  }

  const fields = normalizeEventData(rawData);
  let savedEvent;
  let successText;

  if (editingId === "") {
    savedEvent = addEvent(fields);
    successText = `Event "${savedEvent.title}" was added.`;
  } else {
    savedEvent = updateEvent(editingId, fields);
    if (!savedEvent) {
      showEventFieldErrors({}); 
      const generalError = document.getElementById("eventFormError");
      if (generalError) {
        generalError.textContent = "This event no longer exists.";
        generalError.classList.remove("d-none");
      }
      return;
    }
    successText = `Event "${savedEvent.title}" was updated.`;
  }
  
  saveEvents();
  refreshAfterEventChange();
  closeEventFormModal();
  showSuccessMessage(successText);
}
//Feature F
function saveToStorage(key, data, label) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error(`Could not save ${label} to localStorage:`, error);
    showMessage(
      `Your ${label} could not be saved in this browser. Changes will be lost when you refresh the page.`,
      "danger"
    );
    return false;
  }
}
//Feature F
function saveEvents() {
  return saveToStorage(EVENTS_KEY, events, "events");
}
//Feature F
function saveRegistrations() {
  return saveToStorage(REGISTRATIONS_KEY, registrations, "registrations");
}
//Feature F
function loadFromStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return null; // nothing saved yet

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch (error) {
    console.warn(`Could not read "${key}" from localStorage:`, error);
    return null;
  }
}
//Feature F
function isValidId(value) {
  if (typeof value === "string") return value.trim() !== "";
  return typeof value === "number" && Number.isFinite(value);
}
//Feature F
function textOr(value, fallback) {
  return typeof value === "string" ? value : fallback;
}
//Feature F
function sanitizeStoredEvent(item) {
  if (item === null || typeof item !== "object" || Array.isArray(item)) return null;

  const hasRequiredFields =
    isValidId(item.id) &&
    typeof item.title === "string" && item.title.trim() !== "" &&
    Number.isInteger(item.capacity) && item.capacity > 0;
  if (!hasRequiredFields) return null;

  return {
    ...item,
    category: textOr(item.category, "General"),
    date: textOr(item.date, ""),
    location: textOr(item.location, "TBA"),
    description: textOr(item.description, ""),
  };
}
//Feature F
function sanitizeStoredRegistration(item) {
  if (item === null || typeof item !== "object" || Array.isArray(item)) return null;

  const hasRequiredFields =
    isValidId(item.id) &&
    isValidId(item.eventId) &&
    typeof item.email === "string" && item.email.trim() !== "";
  if (!hasRequiredFields) return null;

  return { ...item, name: textOr(item.name, "") };
}
//Feature F
function loadStoredEvents() {
  const stored = loadFromStorage(EVENTS_KEY);
  if (stored === null) return null;

  const valid = stored.map(sanitizeStoredEvent).filter(Boolean);

  if (stored.length > 0 && valid.length === 0) return null;
  return valid;
}
//Feature F
function loadStoredRegistrations() {
  const stored = loadFromStorage(REGISTRATIONS_KEY);
  if (stored === null) return [];
  return stored.map(sanitizeStoredRegistration).filter(Boolean);
}
//Feature F
function removeOrphanRegistrations(registrationList, eventList) {
  const eventIds = new Set(eventList.map((event) => String(event.id)));
  return registrationList.filter((reg) => eventIds.has(String(reg.eventId)));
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

  const registerForm = document.getElementById("registerForm"); //Feature C
  if (registerForm) {
    registerForm.addEventListener("submit", handleRegisterSubmit);
  }

  const registrationListEl = document.getElementById("registration-list");
  if (registrationListEl) {
    registrationListEl.addEventListener("click", (e) => {
      const cancelBtn = e.target.closest(".cancel-reg-btn");
      if (!cancelBtn) return;
      handleCancelRegistration(cancelBtn.dataset.registrationId);
    });
  }

  const manageListEl = document.getElementById("manage-event-list"); //Feature E
  if (manageListEl) {
    manageListEl.addEventListener("click", handleManageListClick);
  }

  const eventForm = document.getElementById("eventForm");
  if (eventForm) {
    eventForm.addEventListener("submit", handleEventFormSubmit);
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