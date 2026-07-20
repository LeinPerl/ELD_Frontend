import { shortenLocation, isRemarkSegment } from "./dailyLogUtils";

// Reproduces the classic single-page "Driver's Daily Log (24 hours)" paper
// form as vectors (not a rasterized scan), so it prints crisp at any size.
// Only fields the trip data actually supports get filled in — carrier name,
// truck/trailer numbers, office addresses, shipping-document numbers, and
// the multi-day 60/70-hour recap (B/C columns) all require information this
// app doesn't track (or, for the recap, a rolling window across days outside
// the current trip) and are intentionally left blank, matching a paper form
// a driver hasn't filled in by hand yet.

const PAGE_W = 612; // US Letter, portrait, points
const PAGE_H = 792;
const MARGIN = 40;

const GRID_LEFT = MARGIN + 92;
const GRID_RIGHT = PAGE_W - MARGIN - 46;
const GRID_WIDTH = GRID_RIGHT - GRID_LEFT;
const GRID_TOP = 258;
const ROW_H = 30;
const ROWS = [
  { key: "OFF", label: "1. Off Duty" },
  { key: "SB", label: "2. Sleeper Berth" },
  { key: "D", label: "3. Driving" },
  { key: "ON", label: "4. On Duty (not driving)" },
];
const GRID_BOTTOM = GRID_TOP + ROW_H * ROWS.length; // 378

const REMARKS_TOP = GRID_BOTTOM + 26; // 404
const REMARKS_LIST_TOP = REMARKS_TOP + 18; // 422
const REMARKS_LIST_BOTTOM = 560; // hard ceiling — list is truncated with a "+N more" line past this
const INSTRUCTIONS_Y = 578;
const SHIP_Y = 610;
const RECAP_Y = 638;
const RECAP_H = 100;

const INK = [30, 30, 30];
const RULE = [120, 120, 120];
const FAINT = [190, 190, 190];
const MUTED = [90, 90, 90];

const hourToX = (h) => GRID_LEFT + (h / 24) * GRID_WIDTH;
const rowTop = (i) => GRID_TOP + i * ROW_H;
const rowCenter = (i) => rowTop(i) + ROW_H / 2;

function formatClock(hoursSinceMidnight) {
  const totalMinutes = Math.round(hoursSinceMidnight * 60);
  const hh = Math.floor(totalMinutes / 60) % 24;
  const mm = totalMinutes % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function formatHours(h) {
  return `${(h ?? 0).toFixed(1).replace(/\.0$/, "")} hrs`;
}

// "2026-03-04" or "Mar 4, 2026" style dates both parse fine here; anything
// unparseable is left blank rather than guessed at.
function splitDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  return {
    month: String(d.getMonth() + 1),
    day: String(d.getDate()),
    year: String(d.getFullYear()),
  };
}

function drawUnderlinedField(
  doc,
  x,
  y,
  width,
  value,
  { fontSize = 9, align = "left" } = {},
) {
  doc.setDrawColor(...RULE);
  doc.setLineWidth(0.75);
  doc.line(x, y, x + width, y);
  if (value !== "" && value != null) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(fontSize);
    doc.setTextColor(...INK);
    const tx = align === "center" ? x + width / 2 : x;
    doc.text(String(value), tx, y - 3, { align });
  }
}

function drawLabel(doc, x, y, text, { fontSize = 7.5, align = "left" } = {}) {
  doc.setFont("helvetica", "normal");
  doc.setFontSize(fontSize);
  doc.setTextColor(...MUTED);
  doc.text(text, x, y, { align });
}

/**
 * Draws one full "Driver's Daily Log" page into an existing jsPDF document.
 * Call doc.addPage() yourself before every call after the first.
 *
 * @param doc            jsPDF instance, already on the page to draw into
 * @param day            { day, date, segments, totals } — one entry from trip.logs
 * @param fromLabel      short "From" location string for this day (may be '')
 * @param toLabel        short "To" location string for this day (may be '')
 * @param milesToday     miles driven this day (number, may be null if unknown)
 */
export function drawOfficialLogPage(
  doc,
  day,
  { fromLabel = "", toLabel = "", milesToday = null } = {},
) {
  const { segments = [], totals = {} } = day;
  const dateParts = splitDate(day.date);
  const onDutyToday = (totals.D ?? 0) + (totals.ON ?? 0);

  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, PAGE_W, PAGE_H, "F");

  // --- Header -------------------------------------------------------
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(...INK);
  doc.text("Driver's Daily Log", MARGIN, 52);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("(24 hours)", MARGIN, 66);

  // Date field, top right: __/__/__  (month) (day) (year)
  const dateY = 50;
  const dateColW = 42;
  const dateStartX = PAGE_W - MARGIN - dateColW * 3 - 16;
  ["month", "day", "year"].forEach((part, i) => {
    const x = dateStartX + i * (dateColW + 8);
    drawUnderlinedField(doc, x, dateY, dateColW, dateParts?.[part], {
      fontSize: 10,
      align: "center",
    });
    drawLabel(doc, x + dateColW / 2, dateY + 9, `(${part})`, {
      align: "center",
    });
    if (i < 2) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.setTextColor(...INK);
      doc.text("/", x + dateColW + 3, dateY - 3);
    }
  });
  drawLabel(
    doc,
    PAGE_W - MARGIN,
    dateY + 22,
    "Original – File at home terminal.",
    { align: "right" },
  );
  drawLabel(
    doc,
    PAGE_W - MARGIN,
    dateY + 32,
    "Duplicate – Driver retains in his/her possession for 8 days.",
    {
      align: "right",
    },
  );

  doc.setDrawColor(...INK);
  doc.setLineWidth(1);
  doc.line(MARGIN, 76, PAGE_W - MARGIN, 76);

  // --- From / To ------------------------------------------------------
  const ftY = 100;
  drawLabel(doc, MARGIN, ftY - 10, "From:", { fontSize: 9 });
  drawUnderlinedField(doc, MARGIN + 34, ftY, 210, fromLabel, { fontSize: 9 });
  drawLabel(doc, MARGIN + 260, ftY - 10, "To:", { fontSize: 9 });
  drawUnderlinedField(doc, MARGIN + 284, ftY, 210, toLabel, { fontSize: 9 });

  // --- Miles boxes + carrier/office fields ----------------------------
  const boxY = 118;
  const boxH = 46;
  const boxW = 150;
  doc.setDrawColor(...RULE);
  doc.setLineWidth(0.75);
  doc.rect(MARGIN, boxY, boxW, boxH);
  doc.rect(MARGIN + boxW, boxY, boxW, boxH);
  drawUnderlinedField(
    doc,
    MARGIN + 12,
    boxY + 24,
    boxW - 24,
    milesToday != null ? Math.round(milesToday) : "",
    {
      fontSize: 11,
      align: "center",
    },
  );
  drawLabel(doc, MARGIN + boxW / 2, boxY + 38, "Total Miles Driving Today", {
    align: "center",
  });
  drawUnderlinedField(doc, MARGIN + boxW + 12, boxY + 24, boxW - 24, "", {
    fontSize: 11,
    align: "center",
  });
  drawLabel(doc, MARGIN + boxW + boxW / 2, boxY + 38, "Total Mileage Today", {
    align: "center",
  });

  const rightColX = MARGIN + boxW * 2 + 20;
  const rightColW = PAGE_W - MARGIN - rightColX;
  drawUnderlinedField(doc, rightColX, boxY + 14, rightColW, "", {
    fontSize: 9,
  });
  drawLabel(doc, rightColX, boxY + 22, "Name of Carrier or Carriers", {
    align: "left",
  });
  drawUnderlinedField(doc, rightColX, boxY + boxH, rightColW, "", {
    fontSize: 9,
  });
  drawLabel(doc, rightColX, boxY + boxH + 8, "Main Office Address", {
    align: "left",
  });

  const licenseY = boxY + boxH + 22;
  doc.rect(MARGIN, licenseY, boxW * 2, 30);
  drawLabel(
    doc,
    MARGIN + boxW,
    licenseY + 24,
    "Truck/Tractor and Trailer Numbers or License Plate(s)/State (show each unit)",
    {
      align: "center",
      fontSize: 7,
    },
  );
  drawUnderlinedField(doc, rightColX, licenseY + 20, rightColW, "", {
    fontSize: 9,
  });
  drawLabel(doc, rightColX, licenseY + 28, "Home Terminal Address", {
    align: "left",
  });

  // --- Grid -------------------------------------------------------------
  doc.setFont("helvetica", "bold");
  doc.text(
    `Day ${day.day}${day.date ? ` — ${day.date}` : ""}`,
    MARGIN,
    GRID_TOP - 22,
  );

  for (let h = 0; h <= 24; h += 1) {
    const x = hourToX(h);
    doc.setFont("helvetica", h % 12 === 0 ? "bold" : "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(...INK);
    doc.text(
      h === 12
        ? "Noon"
        : h === 0 || h === 24
          ? "Mid"
          : String(h > 12 ? h - 12 : h),
      x,
      GRID_TOP - 5,
      {
        align: "center",
      },
    );
  }

  doc.setDrawColor(...INK);
  doc.setLineWidth(1.25);
  doc.rect(GRID_LEFT, GRID_TOP, GRID_WIDTH, ROW_H * ROWS.length);

  for (let h = 0; h <= 24; h += 1) {
    const x = hourToX(h);
    const major = h % 6 === 0;
    doc.setDrawColor(...(major ? INK : RULE));
    doc.setLineWidth(major ? 1 : 0.5);
    doc.line(x, GRID_TOP, x, GRID_BOTTOM);
  }
  for (let h = 0.5; h < 24; h += 1) {
    const x = hourToX(h);
    doc.setDrawColor(...FAINT);
    doc.setLineWidth(0.4);
    doc.line(x, GRID_TOP, x, GRID_BOTTOM);
  }

  ROWS.forEach((row, i) => {
    const y = rowTop(i);
    doc.setDrawColor(...RULE);
    doc.setLineWidth(0.75);
    if (i > 0) doc.line(GRID_LEFT, y, GRID_RIGHT, y);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...INK);
    doc.text(row.label, GRID_LEFT - 6, rowCenter(i) + 3, { align: "right" });
    doc.setFontSize(8.5);
    doc.text(formatHours(totals[row.key]), GRID_RIGHT + 8, rowCenter(i) + 3, {
      align: "left",
    });
  });
  drawLabel(doc, GRID_RIGHT + 8, GRID_TOP - 5, "Hours", { fontSize: 7 });

  // Duty-status trace: a horizontal stroke per segment, plus a vertical
  // connector wherever the status changes between segments — same stepped
  // shape as the on-screen chart, drawn straight into the PDF as vectors.
  doc.setDrawColor(...INK);
  doc.setLineWidth(1.5);
  segments.forEach((seg) => {
    const rowIndex = ROWS.findIndex((r) => r.key === seg.status);
    if (rowIndex === -1) return;
    const y = rowCenter(rowIndex);
    doc.line(hourToX(seg.start), y, hourToX(seg.end), y);
  });
  for (let i = 1; i < segments.length; i += 1) {
    const prevRow = ROWS.findIndex((r) => r.key === segments[i - 1].status);
    const currRow = ROWS.findIndex((r) => r.key === segments[i].status);
    if (prevRow === -1 || currRow === -1) continue;
    const x = hourToX(segments[i].start);
    doc.line(x, rowCenter(prevRow), x, rowCenter(currRow));
  }

  // --- Remarks ------------------------------------------------------
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...INK);
  doc.text("Remarks", MARGIN, REMARKS_TOP);
  doc.setDrawColor(...RULE);
  doc.setLineWidth(0.75);
  doc.line(MARGIN, REMARKS_TOP + 4, PAGE_W - MARGIN, REMARKS_TOP + 4);

  const remarkSegs = segments.filter(isRemarkSegment);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  const lineHeight = 13;
  const maxLines = Math.floor(
    (REMARKS_LIST_BOTTOM - REMARKS_LIST_TOP) / lineHeight,
  );
  let ry = REMARKS_LIST_TOP;
  if (remarkSegs.length === 0) {
    doc.setTextColor(...MUTED);
    doc.text("—", MARGIN, ry);
  } else {
    const shown = remarkSegs.slice(0, maxLines);
    shown.forEach((seg) => {
      doc.setTextColor(...INK);
      const place = shortenLocation(seg.location) || "En Route";
      const activity = seg.label || seg.kind;
      doc.text(`${formatClock(seg.start)}  ${place} — ${activity}`, MARGIN, ry);
      ry += lineHeight;
    });
    const hidden = remarkSegs.length - shown.length;
    if (hidden > 0) {
      doc.setTextColor(...MUTED);
      doc.text(`+ ${hidden} more`, MARGIN, ry);
    }
  }

  drawLabel(
    doc,
    MARGIN,
    INSTRUCTIONS_Y,
    "Enter name of place you reported and where released from work and when and where each change of duty occurred.",
  );
  drawLabel(
    doc,
    MARGIN,
    INSTRUCTIONS_Y + 10,
    "Use time standard of home terminal.",
  );

  // --- Shipping documents (labels only — not tracked by this app) -----
  drawLabel(doc, MARGIN, SHIP_Y, "Shipping Documents:", { fontSize: 9 });
  drawUnderlinedField(doc, MARGIN + 110, SHIP_Y, 160, "", { fontSize: 9 });
  drawLabel(doc, MARGIN + 110, SHIP_Y + 9, "DVL or Manifest No.", {
    fontSize: 7,
  });
  drawLabel(doc, MARGIN + 290, SHIP_Y - 9, "or", { fontSize: 8 });
  drawUnderlinedField(doc, MARGIN + 310, SHIP_Y, 160, "", { fontSize: 9 });
  drawLabel(doc, MARGIN + 310, SHIP_Y + 9, "Shipper & Commodity", {
    fontSize: 7,
  });

  // --- Recap ------------------------------------------------------------
  doc.setDrawColor(...INK);
  doc.setLineWidth(1);
  doc.rect(MARGIN, RECAP_Y, PAGE_W - MARGIN * 2, RECAP_H);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...INK);
  doc.text("Recap: Complete at end of day", MARGIN + 6, RECAP_Y + 14);

  const colW = (PAGE_W - MARGIN * 2 - 90) / 2;
  const col70X = MARGIN + 90;
  const col60X = col70X + colW;
  const subW = colW / 3;
  const cellPad = 4;
  const labelLineH = 7;
  const labelMaxLines = 3;
  const labelTop = RECAP_Y + 24;
  const valueY = labelTop + labelLineH * labelMaxLines + 6;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...INK);
  doc.text("70 Hour/8 Day Drivers", col70X + colW / 2, RECAP_Y + 12, {
    align: "center",
  });
  doc.text("60 Hour/7 Day Drivers", col60X + colW / 2, RECAP_Y + 12, {
    align: "center",
  });

  // Same three sub-cells (A/B/C) under both driver-type columns. "A" (on-duty
  // hours today) is only filled under 70 Hour/8 Day — that's the rule this
  // app's cycle math is built on; filling the same figure under 60 Hour/7 Day
  // would imply the trip was run under that ruleset, which it wasn't. B and C
  // need a rolling multi-day history this app doesn't have, so those value
  // lines stay blank under both.
  const recapLabels = [
    "A. On duty hours today, total lines 3 & 4",
    "B. Total hours on duty last 7/8 days, including today",
    "C. Total hours available tomorrow (70/60 hr. minus B)",
  ];
  const onDutyTodayValue = formatHours(onDutyToday).replace(" hrs", "");

  [col70X, col60X].forEach((colX) => {
    const isSeventyHourCol = colX === col70X;
    recapLabels.forEach((label, i) => {
      const cellX = colX + i * subW;
      const cellW = subW - cellPad;
      const value = i === 0 && isSeventyHourCol ? onDutyTodayValue : "";

      if (i > 0) {
        doc.setDrawColor(...FAINT);
        doc.setLineWidth(0.4);
        doc.line(cellX, RECAP_Y + 18, cellX, valueY + 6);
      }

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      doc.setTextColor(...INK);
      const lines = doc.splitTextToSize(label, cellW);
      lines.slice(0, labelMaxLines).forEach((line, li) => {
        doc.text(line, cellX + 2, labelTop + li * labelLineH);
      });

      drawUnderlinedField(doc, cellX + 2, valueY, cellW - 4, value, {
        fontSize: 8,
        align: "center",
      });
    });
  });

  doc.setDrawColor(...RULE);
  doc.setLineWidth(0.6);
  doc.line(col60X, RECAP_Y + 18, col60X, valueY + 6);

  drawLabel(
    doc,
    MARGIN + 6,
    RECAP_Y + RECAP_H - 8,
    "*If you took 34 consecutive hours off duty you have 60/70 hours available.",
    {
      fontSize: 6.5,
    },
  );
}

export { PAGE_W, PAGE_H };
