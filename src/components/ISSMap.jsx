import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { haversineDistance } from '../utils/haversine';
import { Skeleton } from './Skeleton';

// Custom ISS Icon
const issIcon = new L.Icon({
  iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg',
  iconSize: [50, 50],
  iconAnchor: [25, 25],
  popupAnchor: [0, -25],
});

function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
}

export function ISSMap({ onSpeedUpdate }) {
  const [position, setPosition] = useState(null);
  const [path, setPath] = useState([]);
  const [astros, setAstros] = useState([]);
  const [locationName, setLocationName] = useState('Loading...');
  const [loading, setLoading] = useState(true);
  const prevPositionRef = useRef(null);

  useEffect(() => {
    const fetchAstros = async () => {
      try {
        const res = await fetch('/api/astros');
        const data = await res.json();
        setAstros(data.people.filter(p => p.craft === 'ISS'));
      } catch (err) {
        console.error('Failed to fetch astronauts', err);
      }
    };
    fetchAstros();
  }, []);

  useEffect(() => {
    const fetchLocationName = async (lat, lng) => {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`);
        const data = await res.json();
        if (data.error) {
          setLocationName('Above Ocean');
        } else {
          setLocationName(data.display_name || 'Unknown Location');
        }
      } catch (err) {
        setLocationName('Above Ocean');
      }
    };

    const fetchISSData = async () => {
      try {
        const res = await fetch('/api/iss-now');
        const data = await res.json();
        const { latitude, longitude } = data.iss_position;
        const currentPos = { lat: parseFloat(latitude), lng: parseFloat(longitude) };
        
        setPosition(currentPos);
        setPath(prev => {
          const newPath = [...prev, currentPos];
          return newPath.slice(-15); // Keep last 15 positions
        });

        if (prevPositionRef.current) {
          const distanceKm = haversineDistance(prevPositionRef.current, currentPos);
          // Distance per 15s. Speed in km/h = distance * (3600 / 15) = distance * 240
          const speed = distanceKm * 240;
          if (onSpeedUpdate) onSpeedUpdate(speed);
        }
        
        prevPositionRef.current = currentPos;
        fetchLocationName(currentPos.lat, currentPos.lng);
        setLoading(false);
      } catch (err) {
        console.error('Failed to fetch ISS position', err);
      }
    };

    fetchISSData();
    const interval = setInterval(fetchISSData, 15000);
    return () => clearInterval(interval);
  }, [onSpeedUpdate]);

  if (loading || !position) {
    return <Skeleton className="w-full h-[400px]" />;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-lg border border-slate-100 dark:border-slate-700">
        <h2 className="text-xl font-bold mb-2 bg-gradient-to-r from-blue-500 to-indigo-500 bg-clip-text text-transparent">Live ISS Tracker</h2>
        <div className="text-sm text-slate-500 dark:text-slate-400 mb-4 flex justify-between items-center">
          <span>Currently above: <strong className="text-slate-800 dark:text-slate-200">{locationName}</strong></span>
          <span>Lat: {position.lat.toFixed(4)} | Lng: {position.lng.toFixed(4)}</span>
        </div>
        
        <div className="h-[400px] rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 relative z-0">
          <MapContainer center={position} zoom={4} className="h-full w-full">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapUpdater center={position} />
            <Marker position={position} icon={issIcon}>
              <Popup>
                <div className="font-semibold text-center">ISS is Here!</div>
                <div className="text-xs text-center mt-1 text-slate-500">{astros.length} Astronauts on board</div>
              </Popup>
            </Marker>
            <Polyline positions={path} color="red" weight={3} opacity={0.7} />
          </MapContainer>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {astros.map((astro, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-300 font-bold text-lg">
              {astro.name.charAt(0)}
            </div>
            <div>
              <p className="font-semibold text-slate-800 dark:text-slate-200">{astro.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Astronaut</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
