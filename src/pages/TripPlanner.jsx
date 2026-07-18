import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Container, Button, Typography, Stack, Grid, Chip, Alert } from '@mui/material';
import AppHeader from '../components/AppHeader';
import LocationPicker from '../components/LocationPicker';
import CycleHoursField from '../components/CycleHoursField';
import TripLocationMap from '../components/TripLocationMap';
import HelpFab from '../components/HelpFab';
import { reverseGeocode } from '../api/geocode';
import api from '../api/client';

const emptyLocation = { label: '', lat: null, lng: null };

const FIELD_META = {
  currentLocation: { index: '01', color: '#3B82F6' },
  pickupLocation: { index: '02', color: '#22C55E' },
  dropoffLocation: { index: '03', color: '#F5A623' },
  cycleUsed: { index: '04', color: 'text.secondary' },
};

export default function TripPlanner() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    currentLocation: emptyLocation,
    pickupLocation: emptyLocation,
    dropoffLocation: emptyLocation,
    cycleUsed: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [selectedField, setSelectedField] = useState('currentLocation');

  const setLocationField = (field) => (locationValue) => {
    setForm((prev) => ({ ...prev, [field]: locationValue }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const handleCycleChange = (e) => {
    setForm((prev) => ({ ...prev, cycleUsed: e.target.value }));
    if (errors.cycleUsed) setErrors((prev) => ({ ...prev, cycleUsed: null }));
  };

  // Shared map click: fill in whichever field is currently "listening",
  // reverse-geocoding the tapped point to a readable label.
  const handleMapPick = async (latlng) => {
    const field = selectedField;
    setForm((prev) => ({
      ...prev,
      [field]: { label: 'Looking up address…', lat: latlng.lat, lng: latlng.lng },
    }));
    const address = await reverseGeocode(latlng.lat, latlng.lng);
    setForm((prev) => ({
      ...prev,
      [field]: {
        label: address || `${latlng.lat.toFixed(5)}, ${latlng.lng.toFixed(5)}`,
        lat: latlng.lat,
        lng: latlng.lng,
      },
    }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const validate = () => {
    const next = {};
    if (!form.currentLocation.label?.trim()) next.currentLocation = 'Required';
    if (!form.pickupLocation.label?.trim()) next.pickupLocation = 'Required';
    if (!form.dropoffLocation.label?.trim()) next.dropoffLocation = 'Required';
    if (form.cycleUsed === '' || Number(form.cycleUsed) < 0 || Number(form.cycleUsed) > 70) {
      next.cycleUsed = 'Enter hours between 0 and 70';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleGenerate = async () => {
    if (!validate()) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      const { data } = await api.post('trips/plan/', form);
      sessionStorage.setItem('eldlogs.tripResult', JSON.stringify({ trip: data, form }));
      navigate('/result', { state: { trip: data, form } });
    } catch (error) {
      const message = error?.response?.data?.message || error?.message || 'Failed to generate trip.';
      setSubmitError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <AppHeader />

      <Container maxWidth="lg" sx={{ py: 5 }}>
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
          <Box sx={{ width: 4, height: 30, bgcolor: 'primary.main', borderRadius: 1 }} />
          <Typography variant="h3" sx={{ fontSize: { xs: '1.6rem', sm: '2rem' } }}>
            Truck Trip Planner
          </Typography>
          <Chip
            label="HOS COMPLIANT"
            size="small"
            sx={{
              color: 'info.main',
              border: '1px solid',
              borderColor: 'info.main',
              bgcolor: 'transparent',
              fontWeight: 700,
              letterSpacing: '0.06em',
              fontSize: '0.7rem',
            }}
          />
        </Stack>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 640 }}>
          Enter your route and cycle hours to generate a compliant driving plan. Type an
          address or click the pin icon to mark locations on the map.
        </Typography>

        <Grid container spacing={2.5} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6}>
            <LocationPicker
              index={FIELD_META.currentLocation.index}
              indexColor={FIELD_META.currentLocation.color}
              label="Current Location"
              placeholder="City, state or coordinates"
              value={form.currentLocation}
              onChange={setLocationField('currentLocation')}
              error={!!errors.currentLocation}
              helperText={errors.currentLocation}
              pinActive={selectedField === 'currentLocation'}
              onPinClick={() => setSelectedField('currentLocation')}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <LocationPicker
              index={FIELD_META.pickupLocation.index}
              indexColor={FIELD_META.pickupLocation.color}
              label="Pickup Location"
              placeholder="Origin / loading point"
              value={form.pickupLocation}
              onChange={setLocationField('pickupLocation')}
              error={!!errors.pickupLocation}
              helperText={errors.pickupLocation}
              pinActive={selectedField === 'pickupLocation'}
              onPinClick={() => setSelectedField('pickupLocation')}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <LocationPicker
              index={FIELD_META.dropoffLocation.index}
              indexColor={FIELD_META.dropoffLocation.color}
              label="Drop-off Location"
              placeholder="Destination / delivery point"
              value={form.dropoffLocation}
              onChange={setLocationField('dropoffLocation')}
              error={!!errors.dropoffLocation}
              helperText={errors.dropoffLocation}
              pinActive={selectedField === 'dropoffLocation'}
              onPinClick={() => setSelectedField('dropoffLocation')}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <CycleHoursField
              index={FIELD_META.cycleUsed.index}
              indexColor={FIELD_META.cycleUsed.color}
              value={form.cycleUsed}
              onChange={handleCycleChange}
              error={!!errors.cycleUsed}
              helperText={errors.cycleUsed || 'Based on 70 hrs / 8-day cycle'}
            />
          </Grid>
        </Grid>

        <TripLocationMap
          locations={{
            currentLocation: form.currentLocation,
            pickupLocation: form.pickupLocation,
            dropoffLocation: form.dropoffLocation,
          }}
          onPickLocation={handleMapPick}
        />

        {submitError && (
          <Alert severity="error" sx={{ mt: 3 }}>
            {submitError}
          </Alert>
        )}

        <Button
          variant="contained"
          color="primary"
          size="large"
          onClick={handleGenerate}
          disabled={submitting}
          fullWidth
          sx={{ py: 1.5, fontSize: '0.95rem', fontWeight: 800, letterSpacing: '0.04em', mt: 3 }}
        >
          {submitting ? 'GENERATING…' : 'GENERATE TRIP PLAN'}
        </Button>
      </Container>

      <HelpFab />
    </Box>
  );
}
