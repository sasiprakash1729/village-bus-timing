const searchForm = document.getElementById("searchForm");
const fromSelect = document.getElementById("fromSelect");
const toSelect = document.getElementById("toSelect");
const swapBtn = document.getElementById("swapBtn");
const searchBtn = document.getElementById("searchBtn");
const appTitleEl = document.getElementById("appTitle");
const fromLabelEl = document.getElementById("fromLabel");
const toLabelEl = document.getElementById("toLabel");
const resultsDiv = document.getElementById("results");
const lastUpdatedEl = document.getElementById("lastUpdated");
const statusBannerEl = document.getElementById("statusBanner");
const langEnBtn = document.getElementById("langEnBtn");
const langTaBtn = document.getElementById("langTaBtn");

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const MINUTES_PER_DAY = 24 * 60;
const LANG_STORAGE_KEY = "village_bus_lang_v1";

const STOP_TRANSLATIONS = {
  athur: { en: "Athur", ta: "ஆத்தூர்" },
  chennai: { en: "Chennai", ta: "சென்னை" },
  kcbt: { en: "KCBT", ta: "கேசிபிடி (KCBT)" },
  perambalur: { en: "Perambalur", ta: "பெரம்பலூர்" },
  poolambadi: { en: "Poolambadi", ta: "பூலாம்பாடி" },
  poonamallee: { en: "Poonamallee", ta: "பூவிருந்தவல்லி" },
  salem: { en: "Salem", ta: "சேலம்" },
  sipcot: { en: "SIPCOT", ta: "சிப்காட் (SIPCOT)" },
  veeraganur: { en: "Veeraganur", ta: "வீரகனூர்" },
  vepanthatai: { en: "Vepanthatai", ta: "வேப்பந்தட்டை" }
};

const UI_TEXT = {
  en: {
    appTitle: "Bus Timings",
    loading: "Loading schedule...",
    unavailable: "Schedule unavailable",
    localSchedule: "Local schedule",
    updatedPrefix: "Timings updated:",
    fromLabel: "From",
    toLabel: "To",
    swapBtn: "⇄ Swap Stops",
    searchBtn: "Get Timing & Buses",
    noRoutesOption: "No routes available",
    noOnwardFrom: (from) => `No onward routes available from ${from}.`,
    noDepartFrom: (stop) => `No buses currently depart from ${stop}.`,
    sameStop: "From and To stops must be different.",
    noMoreToday: (from, to, day) =>
      `No more buses from ${from} to ${to} for the rest of today (${day}).`,
    firstTomorrowHeading: (day) => `First bus tomorrow (${day})`,
    departingNow: "Departing now",
    nextIn: (dur) => `Next bus in ${dur}`,
    tomorrowIn: (dur) => `Tomorrow • in ${dur}`,
    busLabel: "Bus",
    cacheBanner: (err) => `Offline mode: showing cached timings (${err}).`,
    fallbackBanner: (err) =>
      `data/buses.json not found (${err}). Using built-in data.`,
    days: {
      sun: "SUN",
      mon: "MON",
      tue: "TUE",
      wed: "WED",
      thu: "THU",
      fri: "FRI",
      sat: "SAT"
    }
  },
  ta: {
    appTitle: "பேருந்து நேரங்கள்",
    loading: "அட்டவணை ஏற்றப்படுகிறது...",
    unavailable: "அட்டவணை கிடைக்கவில்லை",
    localSchedule: "உள்ளூர் அட்டவணை",
    updatedPrefix: "புதுப்பிக்கப்பட்ட நேரம்:",
    fromLabel: "புறப்படும் இடம்",
    toLabel: "செல்லும் இடம்",
    swapBtn: "⇄ இடங்களை மாற்று",
    searchBtn: "நேரம் & பேருந்துகள்",
    noRoutesOption: "பாதைகள் இல்லை",
    noOnwardFrom: (from) => `${from} இலிருந்து செல்லும் பேருந்துகள் இல்லை.`,
    noDepartFrom: (stop) => `${stop} இலிருந்து தற்போது பேருந்துகள் இல்லை.`,
    sameStop: "புறப்படும் மற்றும் செல்லும் இடங்கள் வெவ்வேறாக இருக்க வேண்டும்.",
    noMoreToday: (from, to, day) =>
      `இன்று (${day}) மீதமுள்ள நேரத்தில் ${from} → ${to} பேருந்துகள் இல்லை.`,
    firstTomorrowHeading: (day) => `நாளை முதல் பேருந்து (${day})`,
    departingNow: "இப்போது புறப்படுகிறது",
    nextIn: (dur) => `அடுத்த பேருந்து ${dur} இல்`,
    tomorrowIn: (dur) => `நாளை • ${dur} இல்`,
    busLabel: "பேருந்து",
    cacheBanner: (err) => `இணையம் இல்லை: சேமிக்கப்பட்ட நேரங்கள் (${err}).`,
    fallbackBanner: (err) =>
      `data/buses.json கிடைக்கவில்லை (${err}). உள்ளமை தரவு காட்டப்படுகிறது.`,
    days: {
      sun: "ஞாயிறு",
      mon: "திங்கள்",
      tue: "செவ்வாய்",
      wed: "புதன்",
      thu: "வியாழன்",
      fri: "வெள்ளி",
      sat: "சனி"
    }
  }
};

let scheduleMeta = { lastUpdated: "", source: "json", error: "" };
let routesData = [];
let currentLang = localStorage.getItem(LANG_STORAGE_KEY) === "ta" ? "ta" : "en";

function t() {
  return UI_TEXT[currentLang] || UI_TEXT.en;
}

function normalizeStop(name) {
  return name.trim().toLowerCase();
}

function formatStopName(rawName) {
  const key = normalizeStop(rawName);
  const entry = STOP_TRANSLATIONS[key];
  if (entry && entry[currentLang]) {
    return entry[currentLang];
  }
  return rawName.trim();
}

function toMinutes(timeStr) {
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m;
}

function format12Hour(timeStr) {
  let [h, m] = timeStr.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, "0")} ${ampm}`;
}

function formatDuration(totalMinutes) {
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (currentLang === "ta") {
    if (hrs === 0) return `${mins} நிமிடம்`;
    if (mins === 0) return `${hrs} ம.நே`;
    return `${hrs} ம.நே ${mins} நிமிடம்`;
  }
  if (hrs === 0) return `${mins} min`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

function showStatus(message) {
  if (!message) {
    statusBannerEl.classList.add("hidden");
    statusBannerEl.textContent = "";
    return;
  }
  statusBannerEl.textContent = message;
  statusBannerEl.classList.remove("hidden");
}

function getReachableDestinations(fromStop) {
  const fromKey = normalizeStop(fromStop);
  const destMap = new Map();

  routesData.forEach((route) => {
    const fromIdx = route.stops.findIndex(
      (s) => normalizeStop(s.stop_name) === fromKey
    );

    if (fromIdx === -1) return;

    for (let i = fromIdx + 1; i < route.stops.length; i++) {
      const stopName = route.stops[i].stop_name.trim();
      const key = normalizeStop(stopName);
      if (!destMap.has(key)) {
        destMap.set(key, stopName);
      }
    }
  });

  return [...destMap.values()].sort((a, b) =>
    formatStopName(a).localeCompare(formatStopName(b))
  );
}

function populateToStops(fromStop, preferredTo = "") {
  const destinations = getReachableDestinations(fromStop);
  toSelect.innerHTML = "";

  if (destinations.length === 0) {
    const opt = new Option(t().noRoutesOption, "");
    opt.disabled = true;
    opt.selected = true;
    toSelect.add(opt);
    return;
  }

  destinations.forEach((stop) => {
    toSelect.add(new Option(formatStopName(stop), stop));
  });

  if (preferredTo && destinations.includes(preferredTo)) {
    toSelect.value = preferredTo;
  } else {
    toSelect.selectedIndex = 0;
  }
}

function populateStops(routes, preserveSelection = false) {
  const prevFrom = preserveSelection ? fromSelect.value : "";
  const prevTo = preserveSelection ? toSelect.value : "";

  const originMap = new Map();
  routes.forEach((route) => {
    for (let i = 0; i < route.stops.length - 1; i++) {
      const stopName = route.stops[i].stop_name.trim();
      const key = normalizeStop(stopName);
      if (!originMap.has(key)) {
        originMap.set(key, stopName);
      }
    }
  });

  const sortedOrigins = [...originMap.values()].sort((a, b) =>
    formatStopName(a).localeCompare(formatStopName(b))
  );

  fromSelect.innerHTML = "";
  sortedOrigins.forEach((stop) => {
    fromSelect.add(new Option(formatStopName(stop), stop));
  });

  if (sortedOrigins.length > 0) {
    if (prevFrom && sortedOrigins.includes(prevFrom)) {
      fromSelect.value = prevFrom;
    } else {
      fromSelect.value = sortedOrigins.includes("Veeraganur")
        ? "Veeraganur"
        : sortedOrigins[0];
    }
    populateToStops(fromSelect.value, prevTo || "Athur");
  }
}

function swapStops() {
  const oldFrom = fromSelect.value;
  const oldTo = toSelect.value;

  if (!oldTo) return;

  const hasOrigin = [...fromSelect.options].some((opt) => opt.value === oldTo);
  if (!hasOrigin) {
    resultsDiv.innerHTML = `<p class="empty">${t().noDepartFrom(formatStopName(oldTo))}</p>`;
    return;
  }

  fromSelect.value = oldTo;
  populateToStops(oldTo, oldFrom);
  findBuses();
}

function runsOnDay(route, dayKey) {
  if (!Array.isArray(route.days_of_week) || route.days_of_week.length === 0) {
    return true;
  }
  return route.days_of_week.map((d) => d.toLowerCase()).includes(dayKey);
}

function collectMatchesForDay(from, to, dayKey, minDepMinutes = 0) {
  const matches = [];

  routesData.forEach((route) => {
    if (!runsOnDay(route, dayKey)) return;

    const fromIdx = route.stops.findIndex(
      (s) => normalizeStop(s.stop_name) === normalizeStop(from)
    );
    const toIdx = route.stops.findIndex(
      (s) => normalizeStop(s.stop_name) === normalizeStop(to)
    );

    if (fromIdx !== -1 && toIdx !== -1 && fromIdx < toIdx) {
      const depTime = route.stops[fromIdx].time_24h;
      const arrTime = route.stops[toIdx].time_24h;
      const depMinutes = toMinutes(depTime);
      const arrMinutesRaw = toMinutes(arrTime);
      const isNextDay = arrMinutesRaw < depMinutes;

      if (depMinutes >= minDepMinutes) {
        matches.push({
          busNumber: route.bus_number,
          operator: route.operator || "Local",
          serviceType: route.service_type || "Ordinary",
          depTime,
          arrTime,
          depMinutes,
          isNextDay,
          notes: route.notes || ""
        });
      }
    }
  });

  matches.sort((a, b) => a.depMinutes - b.depMinutes);
  return matches;
}

function buildBusCard(bus, { isNext = false, badgeText = "" } = {}) {
  const card = document.createElement("article");
  card.className = `bus-card${isNext ? " upcoming" : ""}`;

  const arrSuffix = bus.isNextDay ? " (+1d)" : "";
  const badgeHtml = badgeText ? `<span class="badge">${badgeText}</span>` : "";
  const notesHtml = bus.notes ? `<div class="notes">${bus.notes}</div>` : "";

  card.innerHTML = `
    <div class="time">${format12Hour(bus.depTime)} → ${format12Hour(bus.arrTime)}${arrSuffix}</div>
    <div class="meta">${t().busLabel} ${bus.busNumber} • ${bus.operator} (${bus.serviceType})</div>
    ${notesHtml}
    ${badgeHtml}
  `;
  return card;
}

function findBuses(event) {
  if (event) event.preventDefault();

  resultsDiv.innerHTML = "";

  const from = fromSelect.value;
  const to = toSelect.value;

  if (!from || !to) {
    resultsDiv.innerHTML = `<p class="empty">${t().noOnwardFrom(formatStopName(from || ""))}</p>`;
    return;
  }

  if (from === to) {
    resultsDiv.innerHTML = `<p class="empty">${t().sameStop}</p>`;
    return;
  }

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const todayIdx = now.getDay();
  const todayKey = DAY_KEYS[todayIdx];
  const todayLabel = t().days[todayKey];

  const upcomingMatches = collectMatchesForDay(from, to, todayKey, currentMinutes);

  if (upcomingMatches.length > 0) {
    upcomingMatches.forEach((bus, idx) => {
      const isNext = idx === 0;
      const diff = bus.depMinutes - currentMinutes;
      const badgeText = isNext
        ? diff === 0
          ? t().departingNow
          : t().nextIn(formatDuration(diff))
        : "";
      resultsDiv.appendChild(buildBusCard(bus, { isNext, badgeText }));
    });
    return;
  }

  const tomorrowKey = DAY_KEYS[(todayIdx + 1) % 7];
  const tomorrowLabel = t().days[tomorrowKey];
  const tomorrowMatches = collectMatchesForDay(from, to, tomorrowKey, 0);

  resultsDiv.innerHTML = `<p class="empty">${t().noMoreToday(formatStopName(from), formatStopName(to), todayLabel)}</p>`;

  if (tomorrowMatches.length === 0) {
    return;
  }

  const heading = document.createElement("h2");
  heading.className = "section-heading";
  heading.textContent = t().firstTomorrowHeading(tomorrowLabel);
  resultsDiv.appendChild(heading);

  const firstTomorrow = tomorrowMatches[0];
  const minutesUntilTomorrowBus =
    MINUTES_PER_DAY - currentMinutes + firstTomorrow.depMinutes;

  resultsDiv.appendChild(
    buildBusCard(firstTomorrow, {
      isNext: true,
      badgeText: t().tomorrowIn(formatDuration(minutesUntilTomorrowBus))
    })
  );
}

function applyLanguage(lang) {
  currentLang = lang === "ta" ? "ta" : "en";
  localStorage.setItem(LANG_STORAGE_KEY, currentLang);
  document.documentElement.lang = currentLang;

  langEnBtn.classList.toggle("active", currentLang === "en");
  langTaBtn.classList.toggle("active", currentLang === "ta");

  appTitleEl.textContent = t().appTitle;
  fromLabelEl.textContent = t().fromLabel;
  toLabelEl.textContent = t().toLabel;
  swapBtn.textContent = t().swapBtn;
  searchBtn.textContent = t().searchBtn;

  if (routesData.length > 0) {
    lastUpdatedEl.textContent = scheduleMeta.lastUpdated
      ? `${t().updatedPrefix} ${scheduleMeta.lastUpdated}`
      : t().localSchedule;

    if (scheduleMeta.source === "cache") {
      showStatus(t().cacheBanner(scheduleMeta.error));
    } else if (scheduleMeta.source === "fallback") {
      showStatus(t().fallbackBanner(scheduleMeta.error));
    } else {
      showStatus("");
    }

    populateStops(routesData, true);
    findBuses();
  }
}

async function init() {
  applyLanguage(currentLang);
  lastUpdatedEl.textContent = t().loading;

  try {
    const { data, source, error } = await DataLoader.loadSchedule();
    routesData = data.routes;
    scheduleMeta = {
      lastUpdated: data.last_updated || "",
      source,
      error: error || ""
    };

    applyLanguage(currentLang);
  } catch (err) {
    lastUpdatedEl.textContent = t().unavailable;
    showStatus(err.message);
  }
}

fromSelect.addEventListener("change", () => {
  populateToStops(fromSelect.value);
  findBuses();
});

toSelect.addEventListener("change", findBuses);
swapBtn.addEventListener("click", swapStops);
searchForm.addEventListener("submit", findBuses);
langEnBtn.addEventListener("click", () => applyLanguage("en"));
langTaBtn.addEventListener("click", () => applyLanguage("ta"));

init();