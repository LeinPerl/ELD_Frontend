// Nominatim (OpenStreetMap's free geocoder) — no API key needed.
// Usage-policy note for production: Nominatim asks for a max of ~1 request/sec
// and a descriptive User-Agent. Browsers won't let fetch() set a custom
// User-Agent, so for a real deployment, proxy these two calls through a
// Django endpoint instead (adds caching + a proper User-Agent + protects
// against hammering their free service from every client directly).

const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org';

export async function searchPlaces(query) {
  if (!query || query.trim().length < 3) return [];
  const url = `${NOMINATIM_BASE}/search?format=json&addressdetails=0&limit=6&q=${encodeURIComponent(
    query
  )}`;
  try {
    const res = await fetch(url, { headers: { 'Accept-Language': 'en' } });
    if (!res.ok) return [];
    const data = await res.json();
    return data.map((d) => ({
      label: d.display_name,
      lat: parseFloat(d.lat),
      lng: parseFloat(d.lon),
    }));
  } catch {
    return [];
  }
}

export async function reverseGeocode(lat, lng) {
  const url = `${NOMINATIM_BASE}/reverse?format=json&lat=${lat}&lon=${lng}`;
  try {
    const res = await fetch(url, { headers: { 'Accept-Language': 'en' } });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.display_name || null;
  } catch {
    return null;
  }
}
