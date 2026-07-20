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
  Alert,
} from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import RouteRoundedIcon from '@mui/icons-material/RouteRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import HourglassBottomRoundedIcon from '@mui/icons-material/HourglassBottomRounded';
import HourglassTopRoundedIcon from '@mui/icons-material/HourglassTopRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';
import RouteMap from '../components/RouteMap';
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
  const { summary, route, logs, notice } = trip;
  const travelToPickup = summary.travel_to_pickup || '0m';
  const travelToDropoff = summary.travel_to_dropoff || '0m';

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

      {notice && (
        <Alert 
          severity="warning" 
          variant="filled" 
          sx={{ mb: 4, bgcolor: '#9B59B6', color: '#fff', fontWeight: 600, borderRadius: 2 }}
        >
          {notice}
        </Alert>
      )}

        <Grid container spacing={2.5} sx={{ mb: 5 }}>
          <Grid size={{ xs: 6, md: 2 }}>
            <StatTile
              icon={<RouteRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />}
              label="Distance"
              value={`${summary.distance_miles.toLocaleString()} mi`}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <StatTile
              icon={<AccessTimeRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />}
              label="Est. Driving"
              value={summary.estimated_driving}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <StatTile
              icon={<HourglassBottomRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />}
              label="Cycle Used"
              value={`${summary.cycle_used_hours} hrs`}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <StatTile
              icon={<HourglassTopRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />}
              label="Cycle Remaining"
              value={`${summary.cycle_remaining_before_trip_hours} hrs`}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <StatTile
              icon={<TrendingUpRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />}
              label="On-Duty Time"
              value={`${summary.trip_on_duty_hours} hrs`}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <StatTile
              icon={<EventAvailableRoundedIcon sx={{ fontSize: 18, color: 'primary.main' }} />}
              label="Remaining After Trip"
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
      </Container>
    </Box>
  );
}
