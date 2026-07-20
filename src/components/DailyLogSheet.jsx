import { Box, Typography, Stack } from '@mui/material';
import { colors, dataFont } from '../theme/theme';

// Row order matches the paper ELD form top to bottom.
const ROWS = [
  { key: 'OFF', label: 'Off Duty' },
  { key: 'SB', label: 'Sleeper Berth' },
  { key: 'D', label: 'Driving' },
  { key: 'ON', label: 'On Duty (not driving)' },
];

// Only genuine stops/status-change events belong in Remarks — not the
// background driving segments, and not the generic midnight "Off Duty"
// filler that just pads the day out before the trip actually starts.
const REMARK_KINDS = new Set([
  'inspection',
  'pickup',
  'dropoff',
  'fuel',
  'rest',
  'restart',
  'posttrip',
  'recapture',
]);

function isRemarkSegment(seg) {
  if (REMARK_KINDS.has(seg.kind)) return true;
  if (seg.kind === 'break' && seg.label && seg.label !== 'Off Duty') return true;
  return false;
}

// Remarks show a stop's location and what happened there — not a duration
// and not the clock time, matching how a driver annotates the remarks strip.

const US_STATE_ABBR = {
  Alabama: 'AL', Alaska: 'AK', Arizona: 'AZ', Arkansas: 'AR', California: 'CA',
  Colorado: 'CO', Connecticut: 'CT', Delaware: 'DE', Florida: 'FL', Georgia: 'GA',
  Hawaii: 'HI', Idaho: 'ID', Illinois: 'IL', Indiana: 'IN', Iowa: 'IA', Kansas: 'KS',
  Kentucky: 'KY', Louisiana: 'LA', Maine: 'ME', Maryland: 'MD', Massachusetts: 'MA',
  Michigan: 'MI', Minnesota: 'MN', Mississippi: 'MS', Missouri: 'MO', Montana: 'MT',
  Nebraska: 'NE', Nevada: 'NV', 'New Hampshire': 'NH', 'New Jersey': 'NJ',
  'New Mexico': 'NM', 'New York': 'NY', 'North Carolina': 'NC', 'North Dakota': 'ND',
  Ohio: 'OH', Oklahoma: 'OK', Oregon: 'OR', Pennsylvania: 'PA', 'Rhode Island': 'RI',
  'South Carolina': 'SC', 'South Dakota': 'SD', Tennessee: 'TN', Texas: 'TX',
  Utah: 'UT', Vermont: 'VT', Virginia: 'VA', Washington: 'WA', 'West Virginia': 'WV',
  Wisconsin: 'WI', Wyoming: 'WY', 'District of Columbia': 'DC',
};
const COUNTRY_WORDS = new Set(['United States', 'United States of America', 'USA', 'US']);
const MAX_PLACE_CHARS = 20;

// Full geocoder output ("Teddy Creek Road, Beaverhead County, Montana, United
// States") reads fine on a map pin but overruns a diagonal remark label.
// Trim it to a short "place, ST" pair — the county/city just before the
// state, plus the state abbreviation — the way a driver would write it by
// hand on a paper log (e.g. "Green Bay, WI").
function shortenLocation(raw) {
  if (!raw) return '';
  const parts = raw.split(',').map((p) => p.trim()).filter(Boolean);
  while (parts.length && COUNTRY_WORDS.has(parts[parts.length - 1])) {
    parts.pop();
  }
  if (!parts.length) return raw;

  const last = parts[parts.length - 1];
  const stateAbbr = US_STATE_ABBR[last] || (parts.length > 1 && /^[A-Z]{2}$/.test(last) ? last : null);
  const place = stateAbbr && parts.length > 1 ? parts[parts.length - 2] : parts[0];
  const shortPlace = place.length > MAX_PLACE_CHARS ? `${place.slice(0, MAX_PLACE_CHARS - 1)}…` : place;

  return stateAbbr ? `${shortPlace}, ${stateAbbr}` : shortPlace;
}

const CHART_WIDTH = 960;
const CHART_HEIGHT = 176; // 4 rows x 44px
const ROW_HEIGHT = CHART_HEIGHT / ROWS.length;
const LEFT_GUTTER = 160;
const RIGHT_GUTTER = 70;
const GRID_WIDTH = CHART_WIDTH - LEFT_GUTTER - RIGHT_GUTTER;

const TOP_AXIS_HEIGHT = 22; // room for hour numbers above the grid
const REMARKS_HEIGHT = 130; // room for the two-line remarks strip below the grid
const VIEWBOX_HEIGHT = TOP_AXIS_HEIGHT + CHART_HEIGHT + REMARKS_HEIGHT;
const GRID_TOP = TOP_AXIS_HEIGHT;
const GRID_BOTTOM = GRID_TOP + CHART_HEIGHT;
const REMARKS_BASELINE = GRID_BOTTOM + 14;

const hourToX = (h) => LEFT_GUTTER + (h / 24) * GRID_WIDTH;
const rowY = (rowIndex) => GRID_TOP + rowIndex * ROW_HEIGHT;
const rowCenter = (rowIndex) => rowY(rowIndex) + ROW_HEIGHT / 2;

function buildPath(segments) {
  // Produces a single stepped polyline across all 4 rows, the way a real
  // ELD trace looks: flat along the active status, vertical jump on change.
  if (!segments.length) return '';
  let d = '';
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

function formatHours(h) {
  return `${h.toFixed(1).replace(/\.0$/, '')} hrs`;
}

// Leader-line lengths cycle through three lengths (instead of two) so the
// now-taller two-line remark labels have room to stagger without overlapping.
const LEADER_LENGTHS = [18, 42, 66];

export default function DailyLogSheet({ day, date, segments, totals }) {
  const path = buildPath(segments);
  const hourTicks = Array.from({ length: 25 }, (_, i) => i); // 0..24, every hour
  const halfHourTicks = Array.from({ length: 24 }, (_, i) => i + 0.5); // 0.5..23.5
  const remarkSegments = segments.filter(isRemarkSegment);

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
        bgcolor: 'background.paper',
        p: { xs: 2, sm: 3 },
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 2 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          Day {day}
        </Typography>
        {date && (
          <Typography variant="caption" sx={{ fontFamily: dataFont, color: 'text.secondary' }}>
            {date}
          </Typography>
        )}
      </Stack>

      <Box sx={{ overflowX: 'auto' }}>
        <svg
          viewBox={`0 0 ${CHART_WIDTH} ${VIEWBOX_HEIGHT}`}
          width="100%"
          style={{ minWidth: 640, display: 'block' }}
        >
          {/* Row bands + labels */}
          {ROWS.map((row, i) => (
            <g key={row.key}>
              <rect
                x={LEFT_GUTTER}
                y={rowY(i)}
                width={GRID_WIDTH}
                height={ROW_HEIGHT}
                fill={i % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent'}
              />
              <line
                x1={LEFT_GUTTER}
                x2={CHART_WIDTH - RIGHT_GUTTER}
                y1={rowY(i)}
                y2={rowY(i)}
                stroke={colors.hairline}
                strokeWidth={1.75}
              />
              <text
                x={LEFT_GUTTER - 12}
                y={rowCenter(i) + 4}
                textAnchor="end"
                fontSize="12"
                fontWeight="600"
                fill={colors.offwhite}
                fontFamily="Inter, sans-serif"
              >
                {row.label}
              </text>
              <text
                x={CHART_WIDTH - RIGHT_GUTTER + 12}
                y={rowCenter(i) + 4}
                textAnchor="start"
                fontSize="12"
                fill={colors.amber}
                fontFamily={dataFont}
              >
                {formatHours(totals?.[row.key] ?? 0)}
              </text>
            </g>
          ))}
          {/* Bottom border of grid */}
          <line
            x1={LEFT_GUTTER}
            x2={CHART_WIDTH - RIGHT_GUTTER}
            y1={GRID_BOTTOM}
            y2={GRID_BOTTOM}
            stroke={colors.hairline}
            strokeWidth={2}
          />

          {/* Half-hour gridlines (lighter, no labels) */}
          {halfHourTicks.map((h) => (
            <line
              key={`half-${h}`}
              x1={hourToX(h)}
              x2={hourToX(h)}
              y1={GRID_TOP}
              y2={GRID_BOTTOM}
              stroke={colors.hairline}
              strokeWidth={1}
              opacity={0.3}
            />
          ))}

          {/* Hour gridlines + numbers on top, every hour (incl. odd) */}
          {hourTicks.map((h) => (
            <g key={h}>
              <line
                x1={hourToX(h)}
                x2={hourToX(h)}
                y1={GRID_TOP}
                y2={GRID_BOTTOM}
                stroke={colors.hairline}
                strokeWidth={h % 6 === 0 ? 2 : 1.25}
                opacity={h % 6 === 0 ? 0.95 : 0.55}
              />
              <text
                x={hourToX(h)}
                y={GRID_TOP - 8}
                textAnchor="middle"
                fontSize="9.5"
                fill={colors.muted}
                fontFamily={dataFont}
              >
                {h === 0 ? 'MN' : h === 24 ? 'MN' : h === 12 ? 'N' : h % 12 || 12}
              </text>
            </g>
          ))}

          {/* Duty status trace */}
          <path d={path} fill="none" stroke={colors.amber} strokeWidth={2.5} strokeLinejoin="round" />

          {/* Remarks strip — stops and rests only */}
          <text
            x={LEFT_GUTTER - 12}
            y={REMARKS_BASELINE + 4}
            textAnchor="end"
            fontSize="10.5"
            fontWeight="700"
            letterSpacing="0.06em"
            fill={colors.muted}
            fontFamily="Inter, sans-serif"
          >
            REMARKS
          </text>
          <line
            x1={LEFT_GUTTER}
            x2={CHART_WIDTH - RIGHT_GUTTER}
            y1={REMARKS_BASELINE}
            y2={REMARKS_BASELINE}
            stroke={colors.hairline}
            strokeWidth={1.5}
          />
          {remarkSegments.map((seg, i) => {
            const x = hourToX(seg.start);
            const leaderLen = LEADER_LENGTHS[i % LEADER_LENGTHS.length];
            const endX = x + leaderLen * 0.6;
            const endY = REMARKS_BASELINE + leaderLen;
            const locationLine = shortenLocation(seg.location) || 'En Route';
            const activityLine = seg.label || seg.kind;
            return (
              <g key={`${seg.start}-${seg.kind}-${i}`}>
                <circle cx={x} cy={REMARKS_BASELINE} r={2.5} fill={colors.amber} />
                <line
                  x1={x}
                  y1={REMARKS_BASELINE}
                  x2={endX}
                  y2={endY}
                  stroke={colors.amber}
                  strokeWidth={1}
                  opacity={0.75}
                />
                <g transform={`rotate(35 ${endX + 3} ${endY + 3})`}>
                  <text
                    x={endX + 3}
                    y={endY + 3}
                    fontSize="9.5"
                    fontWeight="700"
                    fill={colors.offwhite}
                    fontFamily="Inter, sans-serif"
                  >
                    {locationLine}
                  </text>
                  <text
                    x={endX + 3}
                    y={endY + 14}
                    fontSize="9"
                    fill={colors.muted}
                    fontFamily="Inter, sans-serif"
                  >
                    {activityLine}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </Box>
    </Box>
  );
}
