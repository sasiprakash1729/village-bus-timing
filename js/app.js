const searchForm = document.getElementById("searchForm");
const fromSelect = document.getElementById("fromSelect");
const toSelect = document.getElementById("toSelect");
const swapBtn = document.getElementById("swapBtn");
const resultsDiv = document.getElementById("results");
const lastUpdatedEl = document.getElementById("lastUpdated");
const statusBannerEl = document.getElementById("statusBanner");

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const MINUTES_PER_DAY = 24 * 60;

let routesData = [];

function normalizeStop(name) {
  return name.trim().toLowerCase();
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

  return [...destMap.values()].sort((a, b) => a.localeCompare(b));
}

function populateToStops(fromStop, preferredTo = "") {
  const destinations = getReachableDestinations(fromStop);
  toSelect.innerHTML = "";

  if (destinations.length === 0) {
    const opt = new Option("No routes available", "");
    opt.disabled = true;
    opt.selected = true;
    toSelect.add(opt);
    return;
  }

  destinations.forEach((stop) => {
    toSelect.add(new Option(stop, stop));
  });

  if (preferredTo && destinations.includes(preferredTo)) {
    toSelect.value = preferredTo;
  } else {
    toSelect.selectedIndex = 0;
  }
}

function populateStops(routes) {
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
    a.localeCompare(b)
  );

  fromSelect.innerHTML = "";
  sortedOrigins.forEach((stop) => {
    fromSelect.add(new Option(stop, stop));
  });

  if (sortedOrigins.length > 0) {
    fromSelect.value = sortedOrigins.includes("Veeraganur")
      ? "Veeraganur"
      : sortedOrigins[0];
    populateToStops(fromSelect.value, "Athur");
  }
}

function swapStops() {
  const oldFrom = fromSelect.value;
  const oldTo = toSelect.value;

  if (!oldTo) return;

  const hasOrigin = [...fromSelect.options].some((opt) => opt.value === oldTo);
  if (!hasOrigin) {
    resultsDiv.innerHTML = `<p class="empty">No buses currently depart from ${oldTo}.</p>`;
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
    <div class="meta">Bus ${bus.busNumber} • ${bus.operator} (${bus.serviceType})</div>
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
    resultsDiv.innerHTML = `<p class="empty">No onward routes available from ${from}.</p>`;
    return;
  }

  if (from === to) {
    resultsDiv.innerHTML = `<p class="empty">From and To stops must be different.</p>`;
    return;
  }

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const todayIdx = now.getDay();
  const todayKey = DAY_KEYS[todayIdx];

  const upcomingMatches = collectMatchesForDay(from, to, todayKey, currentMinutes);

  if (upcomingMatches.length > 0) {
    upcomingMatches.forEach((bus, idx) => {
      const isNext = idx === 0;
      const diff = bus.depMinutes - currentMinutes;
      const badgeText = isNext
        ? diff === 0
          ? "Departing now"
          : `Next bus in ${formatDuration(diff)}`
        : "";
      resultsDiv.appendChild(buildBusCard(bus, { isNext, badgeText }));
    });
    return;
  }

  const tomorrowKey = DAY_KEYS[(todayIdx + 1) % 7];
  const tomorrowMatches = collectMatchesForDay(from, to, tomorrowKey, 0);

  resultsDiv.innerHTML = `<p class="empty">No more buses from ${from} to ${to} for the rest of today (${todayKey.toUpperCase()}).</p>`;

  if (tomorrowMatches.length === 0) {
    return;
  }

  const heading = document.createElement("h2");
  heading.className = "section-heading";
  heading.textContent = `First bus tomorrow (${tomorrowKey.toUpperCase()})`;
  resultsDiv.appendChild(heading);

  const firstTomorrow = tomorrowMatches[0];
  const minutesUntilTomorrowBus =
    MINUTES_PER_DAY - currentMinutes + firstTomorrow.depMinutes;

  resultsDiv.appendChild(
    buildBusCard(firstTomorrow, {
      isNext: true,
      badgeText: `Tomorrow • in ${formatDuration(minutesUntilTomorrowBus)}`
    })
  );
}

async function init() {
  try {
    const { data, source, error } = await DataLoader.loadSchedule();
    routesData = data.routes;

    lastUpdatedEl.textContent = data.last_updated
      ? `Timings updated: ${data.last_updated}`
      : "Local schedule";

    if (source === "cache") {
      showStatus(`Offline mode: showing cached timings (${error}).`);
    } else if (source === "fallback") {
      showStatus(`data/buses.json not found (${error}). Using built-in data.`);
    } else {
      showStatus("");
    }

    populateStops(routesData);
    findBuses();
  } catch (err) {
    lastUpdatedEl.textContent = "Schedule unavailable";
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

init();