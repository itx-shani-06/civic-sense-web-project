import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { STATUS_COLORS } from '../../utils/constants.js';

const makeIcon = (color) =>
  L.divIcon({
    className: 'civic-marker',
    html: `<span style="background:${color}" class="block h-4 w-4 rounded-full ring-2 ring-white shadow-md"></span>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });

function ClickCapture({ onPick }) {
  useMapEvents({
    click(e) {
      onPick?.({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

export default function MapView({
  reports = [],
  onPick,
  picked,
  center = [28.6139, 77.209],
  zoom = 12,
  className = 'h-[60vh]',
}) {
  return (
    <div className={`${className} w-full`}>
      <MapContainer center={center} zoom={zoom} scrollWheelZoom>
        <TileLayer
          attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {onPick && <ClickCapture onPick={onPick} />}
        {reports.map((r) => {
          const [lng, lat] = r.location?.coordinates || [];
          if (typeof lng !== 'number' || typeof lat !== 'number') return null;
          return (
            <Marker
              key={r._id}
              position={[lat, lng]}
              icon={makeIcon(STATUS_COLORS[r.status] || '#64748b')}
            >
              <Popup>
                <div className="space-y-1">
                  <div className="font-semibold">{r.title}</div>
                  <div className="text-xs text-slate-600">{r.category} · {r.status}</div>
                  <Link className="text-brand-600 text-xs underline" to={`/reports/${r._id}`}>View details</Link>
                </div>
              </Popup>
            </Marker>
          );
        })}
        {picked && (
          <Marker position={[picked.lat, picked.lng]} icon={makeIcon('#2563eb')}>
            <Popup>Selected location</Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
