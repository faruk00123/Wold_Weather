'use client';

import { CircleMarker, MapContainer, Popup, TileLayer, Tooltip, ZoomControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import type { Earthquake } from '@/types';

export default function EarthquakeMap({ earthquakes }: { earthquakes: Earthquake[] }) {
  return (
    <div className="glass h-[460px] overflow-hidden rounded-2xl">
      <MapContainer center={[18, 10]} zoom={2} minZoom={2} maxZoom={11} zoomControl={false} scrollWheelZoom className="h-full w-full">
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <ZoomControl position="bottomright" />
        {earthquakes.map((quake) => {
          const radius = Math.max(4, Math.min(18, quake.magnitude * 2.6));
          const color = quake.magnitude >= 6 ? '#ef4444' : quake.magnitude >= 5 ? '#fb923c' : quake.magnitude >= 4 ? '#facc15' : '#38bdf8';
          return (
            <CircleMarker
              key={quake.id}
              center={[quake.latitude, quake.longitude]}
              radius={radius}
              pathOptions={{ color, fillColor: color, fillOpacity: 0.35, weight: 1.5 }}
            >
              <Tooltip direction="top"><span className="text-xs">M {quake.magnitude.toFixed(1)} · {quake.place}</span></Tooltip>
              <Popup>
                <div className="min-w-[150px] text-xs">
                  <p className="font-bold">M {quake.magnitude.toFixed(1)}</p>
                  <p>{quake.place}</p>
                  <p className="text-slate-500">{new Date(quake.time).toLocaleString()}</p>
                  <p className="text-slate-500">{quake.depth.toFixed(1)} km depth</p>
                  <a href={quake.url} target="_blank" rel="noopener noreferrer" className="text-sky-600 underline">USGS details</a>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
