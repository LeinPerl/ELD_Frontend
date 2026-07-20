import { Box, Typography, Stack, IconButton, Tooltip, useTheme } from '@mui/material';
import FileDownloadRoundedIcon from '@mui/icons-material/FileDownloadRounded';
import { colors, dataFont } from '../theme/theme';
import {
  ROWS,
  isRemarkSegment,
  shortenLocation,
  CHART_WIDTH,
  VIEWBOX_HEIGHT,
  LEFT_GUTTER,
  RIGHT_GUTTER,
  GRID_WIDTH,
  GRID_TOP,
  GRID_BOTTOM,
  REMARKS_BASELINE,
  ROW_HEIGHT,
  hourToX,
  rowY,
  rowCenter,
  buildPath,
  formatHours,
  layoutRemarks,
} from '../utils/dailyLogUtils';

export default function DailyLogSheet({ day, date, segments, totals, onDownload }) {
  const theme = useTheme();
  const path = buildPath(segments);
  const hourTicks = Array.from({ length: 25 }, (_, i) => i); // 0..24, every hour
  const halfHourTicks = Array.from({ length: 24 }, (_, i) => i + 0.5); // 0.5..23.5
  const remarks = layoutRemarks(segments.filter(isRemarkSegment));
  const totalDayHours = segments.reduce((sum, s) => sum + (s.end - s.start), 0);

  // colors.offwhite / colors.muted are tuned for the dark theme and go
  // near-invisible on a light background, so the row labels and remark
  // text derive from the active MUI theme instead — everything else in
  // the chart (grid lines, amber trace) stays as-is since those already
  // read fine in both modes.
  const textStrong = theme.palette.text.primary;
  const textMuted = theme.palette.text.secondary;
  const rowBandFill = theme.palette.action.hover;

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
      <Stack direction="row" alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          Day {day}
        </Typography>
        {date && (
          <Typography variant="caption" sx={{ fontFamily: dataFont, color: 'text.secondary', ml: 1.5 }}>
            {date}
          </Typography>
        )}
        <Box sx={{ flexGrow: 1 }} />
        <Tooltip title="Download PDF">
          <IconButton
            size="small"
            onClick={onDownload}
            disabled={!onDownload}
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              color: 'text.secondary',
              '&:hover': { color: 'primary.main', borderColor: 'primary.main' },
            }}
          >
            <FileDownloadRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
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
                fill={i % 2 === 0 ? rowBandFill : 'transparent'}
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
                fill={textStrong}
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
                fill={textMuted}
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
            fill={textMuted}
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
          <text
            x={CHART_WIDTH - RIGHT_GUTTER + 12}
            y={REMARKS_BASELINE + 4}
            textAnchor="start"
            fontSize="11"
            fontWeight="700"
            fill={colors.amber}
            fontFamily={dataFont}
          >
            {formatHours(totalDayHours)}
          </text>
          {remarks.map(({ seg, x, endX, endY }, i) => {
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
                    fill={textStrong}
                    fontFamily="Inter, sans-serif"
                  >
                    {locationLine}
                  </text>
                  <text
                    x={endX + 3}
                    y={endY + 14}
                    fontSize="9"
                    fill={textMuted}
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
