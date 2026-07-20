import { useEffect } from 'react';
import { Box, Stack, Typography, IconButton } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import { MapContainer, Marker, TileLayer, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const DEFAULT_CENTER = [39.8283, -98.5795];

// Sequence indexes matching your standard container design
const FIELD_INDEXES = {
  currentLocation: '01',
  pickupLocation: '02',
  dropoffLocation: '03',
};

// Generates Leaflet divIcons overlaying custom HTML badge indexes on standard map pins
const makeIndexedIcon = (color, indexText) => {
  return L.divIcon({
    html: `
      <div style="position: relative; width: 25px; height: 41px;">
        <img src="https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png" 
             style="width: 25px; height: 41px; display: block;" />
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
    className: 'custom-indexed-marker',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
  });
};

const destinationIcons = {
  currentLocation: makeIndexedIcon('blue', FIELD_INDEXES.currentLocation),
  pickupLocation: makeIndexedIcon('green', FIELD_INDEXES.pickupLocation),
  dropoffLocation: makeIndexedIcon('orange', FIELD_INDEXES.dropoffLocation),
};

// Specialized custom circular badges for mid-trip activities/rests
const makeStopSymbol = (emoji, backgroundColor) => 
  L.divIcon({
    html: `<div style="
      background-color: ${backgroundColor}; 
      width: 30px; 
      height: 30px; 
      border-radius: 50%; 
      display: flex; 
      align-items: center; 
      justify-content: center; 
      font-size: 15px; 
      box-shadow: 0 2px 5px rgba(0,0,0,0.3);
      border: 2px solid white;">
        ${emoji}
     </div>`,
    className: 'custom-stop-marker',
    iconSize: [30, 30],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });

const stopSymbols = {
  fuel: makeStopSymbol('⛽', '#E67E22'),
  rest: makeStopSymbol('🛌', '#F1C40F'),
  restart: makeStopSymbol('🔄', '#9B59B6'),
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
      map.fitBounds(points, { padding: [50, 50] });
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

export default function RouteMap({ route, height = 380 }) {
  if (!route) return null;

  const { current, pickup, dropoff, polyline, stops = [] } = route;

  // Gather coordinates to set map bounds correctly
  const points = polyline?.length ? polyline : [
    [current.lat, current.lng],
    [pickup.lat, pickup.lng],
    [dropoff.lat, dropoff.lng],
  ];

  const mapKey = `route-map-${points.length}-${stops.length}`;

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
      {/* Dynamic Header Copying TripLocation Layout Styling */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        rowGap={0.5}
        sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}
      >
        <Typography sx={{ fontWeight: 700, letterSpacing: '0.1em', fontSize: '0.8rem', color: '#ffffff' }}>
          GENERATED ROUTE PLAN
        </Typography>
        {route.notice && (
          <Typography variant="caption" sx={{ color: '#F1C40F', fontWeight: 600, ml: 'auto' }}>
            ⚠️ {route.notice}
          </Typography>
        )}
      </Stack>

      <Box sx={{ position: 'relative', height, width: '100%' }}>
        <MapContainer 
          key={mapKey} 
          center={points[0] || DEFAULT_CENTER} 
          zoom={4} 
          zoomControl={false} 
dragging={false}
scrollWheelZoom={false}
doubleClickZoom={false}
touchZoom={false}
boxZoom={false}
keyboard={false}
tap={false}
          style={{ height: '100%', width: '100%' }}
        >
              <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* 1. Core Geocoded Terminal Pins */}
          {current && (
            <Marker position={[current.lat, current.lng]} icon={destinationIcons.currentLocation}>
              <Popup><strong>Current Location:</strong><br />{current.label}</Popup>
            </Marker>
          )}

          {pickup && (
            <Marker position={[pickup.lat, pickup.lng]} icon={destinationIcons.pickupLocation}>
              <Popup><strong>Pickup Point:</strong><br />{pickup.label}</Popup>
            </Marker>
          )}

          {dropoff && (
            <Marker position={[dropoff.lat, dropoff.lng]} icon={destinationIcons.dropoffLocation}>
              <Popup><strong>Drop-off Point:</strong><br />{dropoff.label}</Popup>
            </Marker>
          )}

          {/* 2. Custom Symbols for Mid-Route Stops & Rests */}
          {stops.map((stop, index) => {
            const typeKey = stop.type?.toLowerCase(); // 'fuel', 'rest', or 'restart'
            const stopIcon = stopSymbols[typeKey] || stopSymbols.rest;

            return (
              <Marker key={`stop-${index}`} position={[stop.lat, stop.lng]} icon={stopIcon}>
                <Popup>
                  <div style={{ fontFamily: 'sans-serif', minWidth: '160px' }}>
                    <strong style={{ 
                      color: typeKey === 'fuel' ? '#E67E22' : typeKey === 'restart' ? '#9B59B6' : '#D4AC0D'
                    }}>
                      {stop.type?.toUpperCase()} STOP
                    </strong>
                    <br />
                    <strong>Arrival:</strong> {stop.arrival_time || 'N/A'}
                    <br />
                    <strong>Duration:</strong> {stop.duration_hours} hr(s)
                    <br />
                    <small style={{ color: '#64748B', display: 'block', marginTop: '4px' }}>
                      {stop.reason || 'Scheduled stop'}
                    </small>
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* Clean path rendering connecting route segments */}
          {points.length > 1 && (
            <Polyline 
              positions={points} 
              pathOptions={{ 
                color: '#17335b',      
                weight: 4,             
                opacity: 0.85 
              }} 
            />
          )}

          <SyncMapView points={points} />
          <ZoomControls />
        </MapContainer>
      </Box>

      {/* Synchronized Footer Component Layout matches TripLocation design */}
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
            <Typography variant="caption" sx={{ color: '#ffffff', fontWeight: 500 }}>
              {item.label}
            </Typography>
          </Box>
        ))}
      </Stack>
    </Box>
  );
}