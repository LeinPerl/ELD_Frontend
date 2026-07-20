// Pure layout/data helpers shared by DailyLogSheet and anything that needs
// to reproduce its chart geometry (e.g. the PDF export in officialDailyLog).
// Kept out of DailyLogSheet.jsx on purpose: that file exports a component,
// and mixing component + non-component exports in one file breaks Fast
// Refresh (React Refresh can't tell which export to hot-swap).

// Row order matches the paper ELD form top to bottom.
export const ROWS = [
  { key: "OFF", label: "Off Duty" },
  { key: "SB", label: "Sleeper Berth" },
  { key: "D", label: "Driving" },
  { key: "ON", label: "On Duty (not driving)" },
];

// Only genuine stops/status-change events belong in Remarks — not the
// background driving segments, and not the generic midnight "Off Duty"
// filler that just pads the day out before the trip actually starts.
const REMARK_KINDS = new Set([
  "inspection",
  "pickup",
  "dropoff",
  "fuel",
  "rest",
  "restart",
  "posttrip",
  "recapture",
]);

export function isRemarkSegment(seg) {
  if (REMARK_KINDS.has(seg.kind)) return true;
  if (seg.kind === "break" && seg.label && seg.label !== "Off Duty")
    return true;
  return false;
}

// Remarks show a stop's location and what happened there — not a duration
// and not the clock time, matching how a driver annotates the remarks strip.

const US_STATE_ABBR = {
  Alabama: "AL",
  Alaska: "AK",
  Arizona: "AZ",
  Arkansas: "AR",
  California: "CA",
  Colorado: "CO",
  Connecticut: "CT",
  Delaware: "DE",
  Florida: "FL",
  Georgia: "GA",
  Hawaii: "HI",
  Idaho: "ID",
  Illinois: "IL",
  Indiana: "IN",
  Iowa: "IA",
  Kansas: "KS",
  Kentucky: "KY",
  Louisiana: "LA",
  Maine: "ME",
  Maryland: "MD",
  Massachusetts: "MA",
  Michigan: "MI",
  Minnesota: "MN",
  Mississippi: "MS",
  Missouri: "MO",
  Montana: "MT",
  Nebraska: "NE",
  Nevada: "NV",
  "New Hampshire": "NH",
  "New Jersey": "NJ",
  "New Mexico": "NM",
  "New York": "NY",
  "North Carolina": "NC",
  "North Dakota": "ND",
  Ohio: "OH",
  Oklahoma: "OK",
  Oregon: "OR",
  Pennsylvania: "PA",
  "Rhode Island": "RI",
  "South Carolina": "SC",
  "South Dakota": "SD",
  Tennessee: "TN",
  Texas: "TX",
  Utah: "UT",
  Vermont: "VT",
  Virginia: "VA",
  Washington: "WA",
  "West Virginia": "WV",
  Wisconsin: "WI",
  Wyoming: "WY",
  "District of Columbia": "DC",
};
const COUNTRY_WORDS = new Set([
  "United States",
  "United States of America",
  "USA",
  "US",
]);
const MAX_PLACE_CHARS = 20;
const ZIP_PATTERN = /^\d[\d-]*\d$|^\d{3,}$/; // e.g. "59761", "59761-1234"

// Full geocoder output ("Teddy Creek Road, Beaverhead County, Montana, 59761,
// United States") reads fine on a map pin but overruns a diagonal remark
// label. Trim it to a short "place, ST" pair — the county/city just before
// the state, plus the state abbreviation — the way a driver would write it
// by hand on a paper log (e.g. "Green Bay, WI"). ZIP codes are stripped
// outright since they're never part of that shorthand and, left in, can
// end up mistaken for the place name itself (e.g. a bare "59761").
export function shortenLocation(raw) {
  if (!raw) return "";
  const parts = raw
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean)
    .filter((p) => !ZIP_PATTERN.test(p));
  while (parts.length && COUNTRY_WORDS.has(parts[parts.length - 1])) {
    parts.pop();
  }
  if (!parts.length) return raw;

  const last = parts[parts.length - 1];
  const stateAbbr =
    US_STATE_ABBR[last] ||
    (parts.length > 1 && /^[A-Z]{2}$/.test(last) ? last : null);
  const place =
    stateAbbr && parts.length > 1 ? parts[parts.length - 2] : parts[0];
  const shortPlace =
    place.length > MAX_PLACE_CHARS
      ? `${place.slice(0, MAX_PLACE_CHARS - 1)}…`
      : place;

  return stateAbbr ? `${shortPlace}, ${stateAbbr}` : shortPlace;
}

export const CHART_WIDTH = 960;
const CHART_HEIGHT = 176; // 4 rows x 44px
export const ROW_HEIGHT = CHART_HEIGHT / ROWS.length;
export const LEFT_GUTTER = 160;
export const RIGHT_GUTTER = 70;
export const GRID_WIDTH = CHART_WIDTH - LEFT_GUTTER - RIGHT_GUTTER;

const TOP_AXIS_HEIGHT = 22; // room for hour numbers above the grid
const REMARKS_HEIGHT = 190; // room for the staggered, multi-level remarks strip below the grid
export const VIEWBOX_HEIGHT = TOP_AXIS_HEIGHT + CHART_HEIGHT + REMARKS_HEIGHT;
export const GRID_TOP = TOP_AXIS_HEIGHT;
export const GRID_BOTTOM = GRID_TOP + CHART_HEIGHT;
export const REMARKS_BASELINE = GRID_BOTTOM + 14;

export const hourToX = (h) => LEFT_GUTTER + (h / 24) * GRID_WIDTH;
export const rowY = (rowIndex) => GRID_TOP + rowIndex * ROW_HEIGHT;
export const rowCenter = (rowIndex) => rowY(rowIndex) + ROW_HEIGHT / 2;

export function buildPath(segments) {
  // Produces a single stepped polyline across all 4 rows, the way a real
  // ELD trace looks: flat along the active status, vertical jump on change.
  if (!segments.length) return "";
  let d = "";
  segments.forEach((seg, i) => {
    const rowIndex = ROWS.findIndex((r) => r.key === seg.status);
    const y = rowCenter(rowIndex);
    const x1 = hourToX(seg.start);
    const x2 = hourToX(seg.end);
    if (i === 0) {
      d += `M ${x1} ${y} L ${x2} ${y} `;
    } else {
      d += `L ${x1} ${y} L ${x2} ${y} `;
    }
  });
  return d;
}

export function formatHours(h) {
  return `${h.toFixed(1).replace(/\.0$/, "")} hrs`;
}

// Leader-line stagger only kicks in when two remarks would actually collide —
// this keeps the strip visually consistent instead of staggering regardless
// of how much real horizontal space is available. Each level pairs a
// vertical drop with its own horizontal push (not just a longer line at the
// same shallow angle) since a rotated ~110px label needs real horizontal
// clearance, not a few extra pixels of diagonal length, to stop overlapping
// its neighbor.
const STAGGER_LEVELS = [
  { dy: 18, dx: 4 },
  { dy: 52, dx: 46 },
  { dy: 86, dx: 88 },
  { dy: 120, dx: 130 },
];
const COLLISION_THRESHOLD_PX = 100;

export function layoutRemarks(remarkSegments) {
  let lastX = -Infinity;
  let level = 0;
  return remarkSegments.map((seg) => {
    const x = hourToX(seg.start);
    level =
      x - lastX < COLLISION_THRESHOLD_PX
        ? (level + 1) % STAGGER_LEVELS.length
        : 0;
    lastX = x;
    const { dy, dx } = STAGGER_LEVELS[level];
    return { seg, x, endX: x + dx, endY: REMARKS_BASELINE + dy };
  });
}
