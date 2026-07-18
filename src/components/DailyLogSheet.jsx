import { Box, Typography, Stack, Divider } from '@mui/material';
import { colors, dataFont } from '../theme/theme';

// Row order matches the paper ELD form top to bottom.
const ROWS = [
  { key: 'OFF', label: 'Off Duty' },
  { key: 'SB', label: 'Sleeper Berth' },
  { key: 'D', label: 'Driving' },
  { key: 'ON', label: 'On Duty (not driving)' },
];

const CHART_WIDTH = 960;
const CHART_HEIGHT = 176; // 4 rows x 44px
const ROW_HEIGHT = CHART_HEIGHT / ROWS.length;
const LEFT_GUTTER = 160;
const RIGHT_GUTTER = 70;
const GRID_WIDTH = CHART_WIDTH - LEFT_GUTTER - RIGHT_GUTTER;

const hourToX = (h) => LEFT_GUTTER + (h / 24) * GRID_WIDTH;
const rowY = (rowIndex) => rowIndex * ROW_HEIGHT;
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

export default function DailyLogSheet({ day, date, segments, totals }) {
  const path = buildPath(segments);
  const hourTicks = Array.from({ length: 25 }, (_, i) => i);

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
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT + 28}`}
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
                strokeWidth={1}
              />
              <text
                x={LEFT_GUTTER - 12}
                y={rowCenter(i) + 4}
                textAnchor="end"
                fontSize="12"
                fill={colors.muted}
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
            y1={CHART_HEIGHT}
            y2={CHART_HEIGHT}
            stroke={colors.hairline}
            strokeWidth={1}
          />

          {/* Hour gridlines + labels */}
          {hourTicks.map((h) => (
            <g key={h}>
              <line
                x1={hourToX(h)}
                x2={hourToX(h)}
                y1={0}
                y2={CHART_HEIGHT}
                stroke={colors.hairline}
                strokeWidth={h % 6 === 0 ? 1.25 : 0.5}
                opacity={h % 6 === 0 ? 0.9 : 0.4}
              />
              {h % 2 === 0 && (
                <text
                  x={hourToX(h)}
                  y={CHART_HEIGHT + 18}
                  textAnchor="middle"
                  fontSize="10"
                  fill={colors.muted}
                  fontFamily={dataFont}
                >
                  {h === 0 ? 'MN' : h === 24 ? 'MN' : h === 12 ? 'N' : h % 12 || 12}
                </text>
              )}
            </g>
          ))}

          {/* Duty status trace */}
          <path d={path} fill="none" stroke={colors.amber} strokeWidth={2.5} strokeLinejoin="round" />
        </svg>
      </Box>

      <Divider sx={{ my: 2 }} />

      <Stack direction="row" spacing={3} flexWrap="wrap">
        {ROWS.map((row) => (
          <Stack direction="row" spacing={1} alignItems="center" key={row.key}>
            <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: 'primary.main' }} />
            <Typography variant="caption" color="text.secondary">
              {row.label}: <span style={{ fontFamily: dataFont, color: colors.offwhite }}>
                {formatHours(totals?.[row.key] ?? 0)}
              </span>
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}
