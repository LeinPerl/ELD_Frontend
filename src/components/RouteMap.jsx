import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Box } from '@mui/material';
import 'leaflet/dist/leaflet.css';

// Leaflet's default marker icons reference image paths that don't survive
// Vite's bundling — rebuild them from the CDN so pins actually render.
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
  current: makeIcon('blue'),
  pickup: makeIcon('gold'),
  dropoff: makeIcon('red'),
};

function FitBounds({ points }) {
  const map = useMap();
  if (points.length > 1) {
    map.fitBounds(points, { padding: [40, 40] });
  }
  return null;
}

export default function RouteMap({ route, height = 380 }) {
  if (!route) return null;
  const { current, pickup, dropoff, polyline } = route;
  const points = polyline?.length ? polyline : [
    [current.lat, current.lng],
    [pickup.lat, pickup.lng],
    [dropoff.lat, dropoff.lng],
  ];
  const center = points[0];

  return (
    <Box
      sx={{
        height,
        width: '100%',
        borderRadius: 1,
        overflow: 'hidden',
        border: '1px solid',
        borderColor: 'divider',
        '& .leaflet-container': { bgcolor: '#0F1216' },
      }}
    >
      <MapContainer center={center} zoom={5} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        <Marker position={[current.lat, current.lng]} icon={icons.current}>
          <Popup>Current: {current.label}</Popup>
        </Marker>
        <Marker position={[pickup.lat, pickup.lng]} icon={icons.pickup}>
          <Popup>Pickup: {pickup.label}</Popup>
        </Marker>
        <Marker position={[dropoff.lat, dropoff.lng]} icon={icons.dropoff}>
          <Popup>Dropoff: {dropoff.label}</Popup>
        </Marker>
        <Polyline positions={points} pathOptions={{ color: '#F5A623', weight: 4, opacity: 0.85 }} />
        <FitBounds points={points} />
      </MapContainer>
    </Box>
  );
}
