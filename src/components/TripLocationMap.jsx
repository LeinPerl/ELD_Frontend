import { useEffect } from 'react';
import { Box, Stack, Typography, IconButton } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import { MapContainer, Marker, TileLayer, Polyline, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const DEFAULT_CENTER = [39.8283, -98.5795];

// Map matching each field to its sequence index text
const FIELD_INDEXES = {
  currentLocation: '01',
  pickupLocation: '02',
  dropoffLocation: '03',
};

// UPGRADED: Returns an L.divIcon that overlays HTML elements over the asset pin image
const makeIndexedIcon = (color, indexText) => {
  return L.divIcon({
    html: `
      <div style="position: relative; width: 25px; height: 41px;">
        <!-- The default pin asset -->
        <img src="https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png" 
             style="width: 25px; height: 41px; display: block;" />
        
        <!-- The Badge: Styled text positioned at the upper right -->
        <div style="
          position: absolute;
          top: -6px;
          right: -14px;
          background-color: #1e293b;
          color: #ffffff;
          font-family: monospace, sans-serif;
          font-size: 10px;
          font-weight: 800;
          padding: 1px 4px;
          border-radius: 4px;
          border: 1px solid rgba(255, 255, 255, 0.4);
          box-shadow: 0px 2px 4px rgba(0,0,0,0.3);
          white-space: nowrap;
          z-index: 1000;
        ">
          ${indexText}
        </div>
      </div>
    `,
    className: 'custom-indexed-marker', // Removes leaflet's default white background box styling
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
  });
};

const icons = {
  currentLocation: makeIndexedIcon('blue', FIELD_INDEXES.currentLocation),
  pickupLocation: makeIndexedIcon('green', FIELD_INDEXES.pickupLocation),
  dropoffLocation: makeIndexedIcon('orange', FIELD_INDEXES.dropoffLocation),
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

export default function TripLocationMap({ locations, onPickLocation }) {
  const order = ['currentLocation', 'pickupLocation', 'dropoffLocation'];
  
  const markers = order
    .map((field) => ({ field, location: locations[field] }))
    .filter(({ location }) => Number.isFinite(location?.lat) && Number.isFinite(location?.lng))
    .map(({ field, location }) => ({
      field,
      position: [location.lat, location.lng],
      label: location.label,
    }));

  const points = markers.map((marker) => marker.position);
  const mapKey = `light-map-${points.length}`;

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
        <Typography sx={{ fontWeight: 700, letterSpacing: '0.1em', fontSize: '0.8rem', color: 'text.primary' }}>
          ROUTE MAP
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', ml: 'auto' }}>
          Use pin icons in each field to mark on map
        </Typography>
      </Stack>

      <Box sx={{ position: 'relative', height: 360, width: '100%' }}>
        <MapContainer 
          key={mapKey} 
          center={DEFAULT_CENTER} 
          zoom={4} 
          zoomControl={false} 
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onPick={onPickLocation} />
          
          {points.length > 1 && (
            <Polyline 
              positions={points} 
              pathOptions={{ 
                color: '#17335b',      
                weight: 3,             
                dashArray: '8, 8',     
                opacity: 0.7 
              }} 
            />
          )}

          {markers.map((marker) => (
            <Marker key={marker.field} position={marker.position} icon={icons[marker.field]} />
          ))}
          <SyncMapView points={points} />
          <ZoomControls />
        </MapContainer>
      </Box>

      <Stack
        direction="row"
        sx={{
          py: 2,
          borderTop: '1px solid',
          borderColor: 'divider',
        }}
      >
        {legend.map((item) => (
          <Box
            key={item.field}
            sx={{
              flex: 1,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                bgcolor: item.color,
                flexShrink: 0,
              }}
            />
            <Typography variant="caption" sx={{ color: 'text.primary', fontWeight: 500 }}>
              {item.label} 
            </Typography>
          </Box>
        ))}
      </Stack>
    </Box>
  );
}