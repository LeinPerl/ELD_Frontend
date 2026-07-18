import { useEffect } from 'react';
import { Box, Stack, Typography, IconButton } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const DEFAULT_CENTER = [39.8283, -98.5795];

const makeIcon = (color) =>
  new L.Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });

const icons = {
  currentLocation: makeIcon('blue'),
  pickupLocation: makeIcon('green'),
  dropoffLocation: makeIcon('orange'),
};

const legend = [
  { field: 'currentLocation', label: 'Current Location', color: '#3B82F6' },
  { field: 'pickupLocation', label: 'Pickup Point', color: '#22C55E' },
  { field: 'dropoffLocation', label: 'Drop-off Point', color: '#F5A623' },
];

function SyncMapView({ points }) {
  const map = useMap();

  useEffect(() => {
    if (points.length > 1) {
      map.fitBounds(points, { padding: [40, 40] });
      return;
    }
    if (points.length === 1) {
      map.setView(points[0], 8);
      return;
    }
    map.setView(DEFAULT_CENTER, 4);
  }, [map, points]);

  return null;
}

function MapClickHandler({ onPick }) {
  useMapEvents({
    click(event) {
      onPick(event.latlng);
    },
  });
  return null;
}

function ZoomControls() {
  const map = useMap();
  const buttonSx = {
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: 1,
    bgcolor: 'background.paper',
    color: 'text.secondary',
    width: 30,
    height: 30,
    '&:hover': { bgcolor: 'background.paper', borderColor: 'primary.main' },
  };

  return (
    <Stack sx={{ position: 'absolute', top: 12, left: 12, zIndex: 1000 }} spacing={0.75}>
      <IconButton size="small" onClick={() => map.zoomIn()} sx={buttonSx}>
        <AddRoundedIcon fontSize="small" />
      </IconButton>
      <IconButton size="small" onClick={() => map.zoomOut()} sx={buttonSx}>
        <RemoveRoundedIcon fontSize="small" />
      </IconButton>
    </Stack>
  );
}

// locations: { currentLocation, pickupLocation, dropoffLocation } each { label, lat, lng }
// selectedField: which of those three keys the next map click will set
export default function TripLocationMap({ locations, onPickLocation }) {
  const markers = Object.entries(locations)
    .filter(([, location]) => Number.isFinite(location?.lat) && Number.isFinite(location?.lng))
    .map(([field, location]) => ({
      field,
      position: [location.lat, location.lng],
      label: location.label,
    }));

  const points = markers.map((marker) => marker.position);

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1.5,
        overflow: 'hidden',
        bgcolor: 'background.paper',
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        rowGap={0.5}
        sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}
      >
        <Typography sx={{ fontWeight: 700, letterSpacing: '0.1em', fontSize: '0.8rem', color: 'text.secondary' }}>
          ROUTE MAP
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Use pin icons in each field to mark on map
        </Typography>
      </Stack>

      <Box sx={{ position: 'relative', height: 360, width: '100%' }}>
        <MapContainer center={DEFAULT_CENTER} zoom={4} zoomControl={false} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
          <MapClickHandler onPick={onPickLocation} />
          {markers.map((marker) => (
            <Marker key={marker.field} position={marker.position} icon={icons[marker.field]} />
          ))}
          <SyncMapView points={points} />
          <ZoomControls />
        </MapContainer>
      </Box>

      <Stack
        direction="row"
        spacing={3}
        justifyContent="center"
        flexWrap="wrap"
        sx={{ py: 2, borderTop: '1px solid', borderColor: 'divider' }}
      >
        {legend.map((item) => (
          <Stack direction="row" spacing={1} alignItems="center" key={item.field}>
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: item.color }} />
            <Typography variant="caption" color="text.secondary">
              {item.label}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}
