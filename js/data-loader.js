const DataLoader = (() => {
  const DATA_URL = "data/buses.json";
  const CACHE_KEY = "village_bus_timings_cache_v1";

  function isValidPayload(data) {
    return (
      data &&
      Array.isArray(data.routes) &&
      data.routes.every(
        (route) =>
          route.bus_number &&
          Array.isArray(route.stops) &&
          route.stops.length >= 2 &&
          route.stops.every(
            (s) => s.stop_name && /^\d{2}:\d{2}$/.test(s.time_24h)
          )
      )
    );
  }

  async function loadSchedule() {
    const resolvedUrl = new URL(DATA_URL, window.location.href).href;

    try {
      const response = await fetch(resolvedUrl, { cache: "no-cache" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const payload = await response.json();
      if (!isValidPayload(payload)) {
        throw new Error("Invalid buses.json schema");
      }

      localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
      return { data: payload, source: "json" };
    } catch (err) {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (isValidPayload(parsed)) {
            return { data: parsed, source: "cache", error: err.message };
          }
        } catch (_) {
          // Ignore corrupted cache
        }
      }

      if (typeof DEFAULT_BUS_DATA !== "undefined" && isValidPayload(DEFAULT_BUS_DATA)) {
        return { data: DEFAULT_BUS_DATA, source: "fallback", error: err.message };
      }

      throw new Error(`Could not load bus timings (${err.message}).`);
    }
  }

  return { loadSchedule };
})();