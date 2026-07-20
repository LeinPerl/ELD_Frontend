import { useEffect } from 'react';
import { Box, Stack, Typography, IconButton } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import MyLocationRoundedIcon from '@mui/icons-material/MyLocationRounded';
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

// Specialized custom circular badges for mid-trip activities/rests.
// Rendered as inline SVG rather than emoji characters (⛽ 🛌 🔄) — emoji
// glyphs depend on the host system/browser having a matching emoji font
// installed, and when that font is missing every glyph falls back to the
// same generic placeholder box, making all stop types look identical on
// the map. Inline SVG paints identically everywhere.
const STOP_ICON_PATHS = {
  // local_gas_station
  fuel: 'M19.77 7.23l.01-.01-3.72-3.72L15 4.56l2.11 2.11c-.94.36-1.61 1.26-1.61 2.33 0 1.38 1.12 2.5 2.5 2.5.36 0 .69-.08 1-.21v7.21c0 .55-.45 1-1 1s-1-.45-1-1V14c0-1.1-.9-2-2-2h-1V5c0-1.1-.9-2-2-2H6c-1.1 0-2 .9-2 2v16h10v-7.5h1.5v5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V9c0-.69-.28-1.32-.73-1.77zM12 9H6V5h6v4zm6 1c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z',
  // pause_circle_filled — 30-minute break
  break: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 13H9V9h1v6zm4 0h-1V9h1v6z',
  // hotel — 10-hour rest
  rest: 'M7 13c1.66 0 3-1.34 3-3S8.66 7 7 7s-3 1.34-3 3 1.34 3 3 3zm12-6h-8v7H3V5H1v15h2v-3h18v3h2v-9c0-2.21-1.79-4-4-4z',
  // autorenew — 34-hour restart
  restart: 'M12 6v3l4-4-4-4v3c-4.42 0-8 3.58-8 8 0 1.57.46 3.03 1.24 4.26L6.7 14.8c-.45-.83-.7-1.79-.7-2.8 0-3.31 2.69-6 6-6zm6.76 1.74L17.3 9.2c.44.84.7 1.79.7 2.8 0 3.31-2.69 6-6 6v-3l-4 4 4 4v-3c4.42 0 8-3.58 8-8 0-1.57-.46-3.03-1.24-4.26z',
  // build — pre-trip / post-trip inspection
  inspection: 'M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z',
};

const makeStopSymbol = (backgroundColor, iconPath) =>
  L.divIcon({
    html: `<div style="
      background-color: ${backgroundColor}; 
      width: 30px; 
      height: 30px; 
      border-radius: 50%; 
      display: flex; 
      align-items: center; 
      justify-content: center; 
      box-shadow: 0 2px 5px rgba(0,0,0,0.3);
      border: 2px solid white;">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="white"><path d="${iconPath}" /></svg>
     </div>`,
    className: 'custom-stop-marker',
    iconSize: [30, 30],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });

// A few different labels the trip-planning backend might send for the same
// concept normalize down to one icon/color each; anything unrecognized
// falls back to the 10-hour rest treatment rather than silently reusing it
// for what might actually be a 30-minute break.
const STOP_TYPE_ALIASES = {
  fuel: 'fuel',
  fueling: 'fuel',
  break: 'break',
  '30_minute_break': 'break',
  '30min_break': 'break',
  short_break: 'break',
  rest: 'rest',
  '10_hour_rest': 'rest',
  '10hr_rest': 'rest',
  restart: 'restart',
  '34_hour_restart': 'restart',
  reset: 'restart',
  inspection: 'inspection',
  pretrip: 'inspection',
  pre_trip: 'inspection',
  posttrip: 'inspection',
  post_trip: 'inspection',
};

function resolveStopType(rawType) {
  const key = rawType?.toLowerCase().replace(/[\s-]+/g, '_');
  return STOP_TYPE_ALIASES[key] || key;
}

const STOP_TYPE_META = {
  fuel: { color: '#E67E22' },
  break: { color: '#3498DB' },
  rest: { color: '#D4AC0D' },
  restart: { color: '#9B59B6' },
  inspection: { color: '#16A085' },
};

const stopSymbols = {
  fuel: makeStopSymbol(STOP_TYPE_META.fuel.color, STOP_ICON_PATHS.fuel),
  break: makeStopSymbol(STOP_TYPE_META.break.color, STOP_ICON_PATHS.break),
  rest: makeStopSymbol(STOP_TYPE_META.rest.color, STOP_ICON_PATHS.rest),
  restart: makeStopSymbol(STOP_TYPE_META.restart.color, STOP_ICON_PATHS.restart),
  inspection: makeStopSymbol(STOP_TYPE_META.inspection.color, STOP_ICON_PATHS.inspection),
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

function RecenterControl({ points }) {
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

  const handleRecenter = () => {
    if (points.length > 1) {
      map.fitBounds(points, { padding: [50, 50] });
    } else if (points.length === 1) {
      map.setView(points[0], 8);
    } else {
      map.setView(DEFAULT_CENTER, 4);
    }
  };

  return (
    <IconButton
      size="small"
      onClick={handleRecenter}
      title="Recenter map"
      sx={{ ...buttonSx, position: 'absolute', top: 90, left: 12, zIndex: 1000 }}
    >
      <MyLocationRoundedIcon fontSize="small" />
    </IconButton>
  );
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

export default function RouteMap({ route, height = 380, travelToPickup, travelToDropoff }) {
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
        <Typography sx={{ fontWeight: 700, letterSpacing: '0.1em', fontSize: '0.8rem', color: 'text.primary' }}>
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

          {/* 2. Custom Symbols for Mid-Route Stops & Rests. Pickup/dropoff
              stop entries are intentionally skipped here — they already
              have dedicated numbered pins (destinationIcons) at the same
              coordinates; rendering a second overlapping circle marker for
              them would just duplicate/conflict with that pin. */}
          {stops
            .filter((stop) => !['pickup', 'dropoff'].includes(resolveStopType(stop.type)))
            .map((stop, index) => {
            const typeKey = resolveStopType(stop.type);
            const stopIcon = stopSymbols[typeKey] || stopSymbols.rest;
            const meta = STOP_TYPE_META[typeKey] || STOP_TYPE_META.rest;

            return (
              <Marker key={`stop-${index}`} position={[stop.lat, stop.lng]} icon={stopIcon}>
                <Popup>
                  <div style={{ fontFamily: 'sans-serif', minWidth: '160px' }}>
                    <strong style={{ color: meta.color }}>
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

          {/* Two clickable legs instead of one solid line — clicking either
              shows both drive-time figures, since that's what a dispatcher
              actually needs regardless of which leg they tapped. */}
          {current && pickup && (
            <Polyline
              positions={[
                [current.lat, current.lng],
                [pickup.lat, pickup.lng],
              ]}
              pathOptions={{ color: '#17335b', weight: 5, opacity: 0.85 }}
            >
              <Popup>
                <div style={{ fontFamily: 'sans-serif', minWidth: '160px' }}>
                  <strong>Drive to pickup:</strong> {travelToPickup || '—'}
                  <br />
                  <strong>Drive to dropoff:</strong> {travelToDropoff || '—'}
                </div>
              </Popup>
            </Polyline>
          )}
          {pickup && dropoff && (
            <Polyline
              positions={[
                [pickup.lat, pickup.lng],
                [dropoff.lat, dropoff.lng],
              ]}
              pathOptions={{ color: '#17335b', weight: 5, opacity: 0.85 }}
            >
              <Popup>
                <div style={{ fontFamily: 'sans-serif', minWidth: '160px' }}>
                  <strong>Drive to pickup:</strong> {travelToPickup || '—'}
                  <br />
                  <strong>Drive to dropoff:</strong> {travelToDropoff || '—'}
                </div>
              </Popup>
            </Polyline>
          )}

          <SyncMapView points={points} />
          <ZoomControls />
          <RecenterControl points={points} />
        </MapContainer>
      </Box>

      {/* Synchronized Footer Component Layout matches TripLocation design */}
      <Stack
        direction="row"
        flexWrap="wrap"
        rowGap={1}
        sx={{
          py: 2,
          px: 1,
          borderTop: '1px solid',
          borderColor: 'divider',
        }}
      >
        {legend.map((item) => (
          <Box
            key={item.field}
            sx={{
              flex: '1 1 33%',
              minWidth: 130,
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