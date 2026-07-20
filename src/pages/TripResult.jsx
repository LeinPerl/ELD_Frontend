import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Stack,
  Button,
  Alert,
} from '@mui/material';
import { jsPDF } from 'jspdf';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import RouteRoundedIcon from '@mui/icons-material/RouteRounded';
import HourglassBottomRoundedIcon from '@mui/icons-material/HourglassBottomRounded';
import HourglassTopRoundedIcon from '@mui/icons-material/HourglassTopRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';
import RestoreRoundedIcon from '@mui/icons-material/RestoreRounded';
import PictureAsPdfRoundedIcon from '@mui/icons-material/PictureAsPdfRounded';
import RouteMap from '../components/RouteMap';
import DailyLogSheet from '../components/DailyLogSheet';
import { shortenLocation } from '../utils/dailyLogUtils';
import HelpFab from '../components/HelpFab';
import { dataFont } from '../theme/theme';
import { drawOfficialLogPage } from '../utils/officialDailyLog';

const STORAGE_KEY = 'eldlogs.tripResult';

function StatTile({ icon, label, value, subValue, accent }) {
  return (
    <Card elevation={0} sx={{ bgcolor: 'background.paper', height: '100%' }}>
      <CardContent sx={{ p: 2.5 }}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
          {icon}
          <Typography variant="h6" sx={{ mb: 0 }}>{label}</Typography>
        </Stack>
        <Typography
          sx={{
            fontFamily: dataFont,
            fontSize: '1.6rem',
            fontWeight: 600,
            color: accent ? 'primary.main' : 'text.primary',
          }}
        >
          {value}
        </Typography>
        {subValue && (
          <Typography
            sx={{
              fontFamily: dataFont,
              fontSize: '0.78rem',
              color: 'text.secondary',
              mt: 0.25,
            }}
          >
            {subValue}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}

export default function TripResult() {
  const { state } = useLocation();
  const navigate = useNavigate();

  let tripState = state;

  if (!tripState?.trip) {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        tripState = JSON.parse(saved);
      }
    } catch {
      tripState = null;
    }
  }

  if (!tripState?.trip) {
    return (
      <Container maxWidth="sm" sx={{ py: 10, textAlign: 'center' }}>
        <Typography variant="h5" sx={{ mb: 2 }}>No trip to show</Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Generate a trip from the planner first.
        </Typography>
        <Button variant="contained" onClick={() => navigate('/')}>Go to Trip Planner</Button>
      </Container>
    );
  }

  const { trip, form } = tripState;
  const { summary, route, logs, notice } = trip;
  const travelToPickup = summary.travel_to_pickup || '0m';
  const travelToDropoff = summary.travel_to_dropoff || '0m';

  const formatRecapturedDays = (days) => {
    if (!days || days.length === 0) return '—';
    if (days.length === 1) return `Day ${days[0]}`;
    return `Days ${days.join(', ')}`;
  };

  const recapturedSubValue = summary.full_reset_applied
    ? 'Full 34-hr reset'
    : formatRecapturedDays(summary.hours_recaptured_days);

  const [exportingPdf, setExportingPdf] = useState(false);

  // The "From"/"To" a driver writes on each day's paper log is wherever the
  // truck actually was at the start/end of that day — not necessarily the
  // trip's overall pickup/dropoff. Segments only carry a `location` at real
  // stops (pickup, dropoff, inspection, fuel, rest, etc.); plain driving
  // segments don't. So walk every day in order, carrying the last known
  // location forward, and only update it when a segment actually names one.
  const buildDailyLocations = () => {
    let current = route?.current?.label || form?.pickupLocation?.label || '';
    return logs.map((log) => {
      const from = current;
      log.segments.forEach((seg) => {
        if (seg.location) current = seg.location;
      });
      return { day: log.day, from: shortenLocation(from), to: shortenLocation(current) };
    });
  };

  // Miles driven aren't tracked per day, but driving *hours* per day are
  // (totals.D), and the trip's total distance and total drive-hours both
  // are (summary.distance_miles, summary.estimated_drive_hours). Apportion
  // the real total distance across days by each day's share of the driving
  // hours — this stays consistent with the numbers already shown in the
  // Trip Summary tiles above instead of introducing a separate estimate.
  const buildDailyMiles = () => {
    const totalDriveHours = summary.estimated_drive_hours;
    if (!totalDriveHours) return logs.map(() => null);
    return logs.map((log) => (log.totals.D / totalDriveHours) * summary.distance_miles);
  };

  const handleDownloadAllLogs = () => {
    if (exportingPdf || !logs?.length) return;
    setExportingPdf(true);
    try {
      const locations = buildDailyLocations();
      const miles = buildDailyMiles();
      const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'letter' });

      logs.forEach((log, i) => {
        if (i > 0) doc.addPage('letter', 'portrait');
        drawOfficialLogPage(doc, log, {
          fromLabel: locations[i].from,
          toLabel: locations[i].to,
          milesToday: miles[i],
        });
      });

      doc.save(`daily-logs-${logs.length}-day${logs.length === 1 ? '' : 's'}.pdf`);
    } catch (err) {
      // Best-effort client-side generation — surface nothing destructive,
      // just stop the spinner so the user can retry.
      console.error('Failed to build combined log PDF', err);
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <Box sx={{ py: 6 }}>
      <Container maxWidth="lg">
        <Button
          startIcon={<ArrowBackRoundedIcon />}
          onClick={() => navigate('/')}
          sx={{ color: 'text.secondary', mb: 2, pl: 0 }}
        >
          New trip
        </Button>

        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
          <Box sx={{ width: 4, height: 30, bgcolor: 'primary.main', borderRadius: 1 }} />
          <Typography variant="h3" sx={{ fontSize: { xs: '1.6rem', sm: '2rem' } }}>
            Trip Summary
          </Typography>
        </Stack>
        <Typography color="text.secondary" sx={{ mb: 4 }}>
          {form?.pickupLocation?.label} → {form?.dropoffLocation?.label}
        </Typography>

      {notice && (
        <Alert 
          severity="warning" 
          variant="filled" 
          sx={{
            mb: 4,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            fontWeight: 600,
            borderRadius: 2,
            '& .MuiAlert-icon': { color: 'primary.contrastText' },
          }}
        >
          {notice}
        </Alert>
      )}

        <Grid container spacing={2.5} sx={{ mb: 5 }}>
          <Grid size={{ xs: 6, md: 4 }}>
            <StatTile
              icon={<RouteRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />}
              label="Distance"
              value={`${summary.distance_miles.toLocaleString()} mi`}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 4 }}>
            <StatTile
              icon={<HourglassBottomRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />}
              label="Cycle Used"
              value={`${summary.cycle_used_hours} hrs`}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 4 }}>
            <StatTile
              icon={<HourglassTopRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />}
              label="Cycle Remaining"
              value={`${summary.cycle_remaining_before_trip_hours} hrs`}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 4 }}>
            <StatTile
              icon={<TrendingUpRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />}
              label="Total Shift Time"
              value={`${summary.trip_on_duty_hours} hrs`}
              subValue={`${summary.estimated_driving} driving`}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 4 }}>
            <StatTile
              icon={<RestoreRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />}
              label="Hours Recaptured/Reset"
              value={`${summary.hours_recaptured ?? 0} hrs`}
              subValue={recapturedSubValue}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 4 }}>
            <StatTile
              icon={<EventAvailableRoundedIcon sx={{ fontSize: 18, color: 'primary.main' }} />}
              label="Cycle After Trip"
              value={`${summary.cycle_remaining_hours} hrs`}
              accent
            />
          </Grid>
        </Grid>

        <Typography variant="h6" sx={{ mb: 2 }}>Route Map</Typography>
        <Box sx={{ mb: 5 }}>
          <RouteMap route={route} travelToPickup={travelToPickup} travelToDropoff={travelToDropoff} />
        </Box>

        <Stack direction="row" alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="h6" sx={{ mb: 0 }}>Daily Logs</Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Button
            size="small"
            variant="outlined"
            onClick={handleDownloadAllLogs}
            disabled={exportingPdf || !logs?.length}
            startIcon={<PictureAsPdfRoundedIcon sx={{ fontSize: 18 }} />}
            sx={{
              borderColor: 'divider',
              color: 'text.primary',
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: 1.5,
              '&:hover': { borderColor: 'primary.main', bgcolor: 'rgba(245, 166, 35, 0.08)' },
            }}
          >
            {exportingPdf ? 'Preparing PDF…' : 'Download Logs'}
          </Button>
        </Stack>

        {/* Daily Log Sheets Loop */}
        <Stack spacing={4}>
          {(() => {
            const locations = buildDailyLocations();
            const miles = buildDailyMiles();

            return logs.map((log, i) => {
              const handleDownloadSingleLog = () => {
                try {
                  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'letter' });
                  drawOfficialLogPage(doc, log, {
                    fromLabel: locations[i].from,
                    toLabel: locations[i].to,
                    milesToday: miles[i],
                  });
                  doc.save(`daily-log-day-${log.day}.pdf`);
                } catch (err) {
                  console.error(`Failed to build log PDF for Day ${log.day}`, err);
                }
              };

              return (
                <Box key={log.day}>
                  <DailyLogSheet
                    day={log.day}
                    date={log.date}
                    segments={log.segments}
                    totals={log.totals}
                    onDownload={handleDownloadSingleLog}
                  />
                </Box>
              );
            });
          })()}
        </Stack>
      </Container>

      <HelpFab />
    </Box>
  );
}
