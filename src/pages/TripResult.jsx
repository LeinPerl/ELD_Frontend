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
  Chip,
} from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import RouteRoundedIcon from '@mui/icons-material/RouteRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import HourglassBottomRoundedIcon from '@mui/icons-material/HourglassBottomRounded';
import HourglassTopRoundedIcon from '@mui/icons-material/HourglassTopRounded';
import RouteMap from '../components/RouteMap';
import TripTimeline from '../components/TripTimeline';
import DailyLogSheet from '../components/DailyLogSheet';
import { dataFont } from '../theme/theme';

const STORAGE_KEY = 'eldlogs.tripResult';

function StatTile({ icon, label, value, accent }) {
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
  const { summary, route, schedule, timeline, logs } = trip;
  const travelToPickup = summary.travel_to_pickup || '0m';
  const travelToDropoff = summary.travel_to_dropoff || '0m';
  const readableSchedule = schedule || timeline?.map((day) => ({
    day: day.day,
    entries: day.events?.map((event) => ({
      time: '',
      activity: event.label,
      status: event.done ? 'Done' : 'Pending',
    })) ?? [],
    totals: null,
  })) || [];

  const formatTotal = (value) => value || '0 mins';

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

        <Typography variant="h3" sx={{ mb: 0.5 }}>Trip Summary</Typography>
        <Typography color="text.secondary" sx={{ mb: 4 }}>
          {form?.pickupLocation?.label} → {form?.dropoffLocation?.label}
        </Typography>

        <Grid container spacing={2.5} sx={{ mb: 5 }}>
          <Grid item xs={6} md={3}>
            <StatTile
              icon={<RouteRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />}
              label="Distance"
              value={`${summary.distance_miles.toLocaleString()} mi`}
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <StatTile
              icon={<AccessTimeRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />}
              label="Est. Driving"
              value={summary.estimated_driving}
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <StatTile
              icon={<HourglassBottomRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />}
              label="Cycle Used"
              value={`${summary.cycle_used_hours} hrs`}
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <StatTile
              icon={<HourglassTopRoundedIcon sx={{ fontSize: 18, color: 'primary.main' }} />}
              label="Cycle Remaining"
              value={`${summary.cycle_remaining_hours} hrs`}
              accent
            />
          </Grid>
        </Grid>

        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 4, flexWrap: 'wrap' }}>
          <Chip size="small" label={`Drive to pickup: ${travelToPickup}`} />
          <Chip size="small" label={`Drive to dropoff: ${travelToDropoff}`} />
          <Typography variant="body2" color="text.secondary">
            These are shown separately so the deadhead and loaded drive legs stay accurate.
          </Typography>
        </Stack>

        <Typography variant="h6" sx={{ mb: 2 }}>Route Map</Typography>
        <Box sx={{ mb: 5 }}>
          <RouteMap route={route} />
        </Box>

        <Typography variant="h6" sx={{ mb: 2 }}>Trip Timeline</Typography>
        <Stack spacing={2.5} sx={{ mb: 5 }}>
          {readableSchedule.map((day) => (
            <Card key={day.day} elevation={0} sx={{ bgcolor: 'background.paper' }}>
              <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    Day {day.day}
                  </Typography>
                  {day.totals && (
                    <Stack direction="row" spacing={1} flexWrap="wrap" justifyContent="flex-end">
                      <Chip size="small" label={`Driving ${formatTotal(day.totals.driving)}`} />
                      <Chip size="small" label={`On Duty ${formatTotal(day.totals.onDuty)}`} />
                      <Chip size="small" label={`Off Duty ${formatTotal(day.totals.offDuty)}`} />
                      <Chip size="small" label={`Sleeper ${formatTotal(day.totals.sleeper)}`} />
                    </Stack>
                  )}
                </Stack>

                <Stack spacing={1.25}>
                  {day.entries.map((entry, index) => (
                    <Box
                      key={`${day.day}-${index}`}
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', sm: '160px 1fr 140px' },
                        gap: 1,
                        alignItems: 'center',
                        p: 1.25,
                        borderRadius: 1,
                        bgcolor: 'rgba(255,255,255,0.02)',
                        border: '1px solid',
                        borderColor: 'divider',
                      }}
                    >
                      <Typography variant="body2" sx={{ fontFamily: 'monospace', color: 'text.secondary' }}>
                        {entry.time || '—'}
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {entry.activity}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', textAlign: { sm: 'right' } }}>
                        {entry.status}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>

        <Grid container spacing={4} sx={{ mb: 2 }}>
          <Grid item xs={12} md={4}>
            <Typography variant="h6" sx={{ mb: 2 }}>Timeline Overview</Typography>
            <Card elevation={0} sx={{ bgcolor: 'background.paper', p: 1 }}>
              <CardContent>
                <TripTimeline days={timeline} />
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={8}>
            <Typography variant="h6" sx={{ mb: 2 }}>Daily Logs</Typography>
            <Stack spacing={3}>
              {logs.map((log) => (
                <DailyLogSheet
                  key={log.day}
                  day={log.day}
                  date={log.date}
                  segments={log.segments}
                  totals={log.totals}
                />
              ))}
            </Stack>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
