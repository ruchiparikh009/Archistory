import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Landmark } from '../../hooks/useArciStory';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { useArci } from '../ArciProvider';
import { MapPin, ArrowRight } from 'lucide-react';

// Fix Leaflet icon issue
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function MapFlyTo({ position }: { position: [number, number] }) {
  const map = useMap();
  map.flyTo(position, 13, { duration: 1.5 });
  return null;
}

export default function LandmarkExplorer() {
  const { landmarks, setActiveLandmark, activeLandmark } = useArci();

  return (
    <div className="flex flex-col md:flex-row gap-6 w-full h-[600px] bg-[#0a0a0a]">
      <div className="w-full md:w-2/3 h-[400px] md:h-full rounded-2xl overflow-hidden border border-stone-800 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] relative z-0">
        <MapContainer 
          center={[20, 0]} 
          zoom={2} 
          scrollWheelZoom={false}
          className="w-full h-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
          {landmarks.map((landmark) => (
            <Marker 
              key={`marker-${landmark.id}`} 
              position={landmark.location}
              eventHandlers={{
                click: () => setActiveLandmark(landmark),
              }}
            >
              <Popup className=" historic-popup">
                <div className="p-4 max-w-[220px] bg-[#0f0f0f] text-stone-200 border-none rounded-none shadow-none">
                  <h3 className="font-serif font-bold text-amber-500 text-lg mb-1 italic">{landmark.name}</h3>
                  <p className="text-[10px] text-stone-500 mt-2 italic leading-relaxed">{landmark.description}</p>
                  <button 
                    className="w-full mt-4 py-2 bg-amber-600 hover:bg-amber-500 text-black font-bold rounded-lg text-[10px] uppercase tracking-widest shadow-lg shadow-amber-600/20"
                    onClick={() => setActiveLandmark(landmark)}
                  >
                    Load Blueprint
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
          {activeLandmark && <MapFlyTo position={activeLandmark.location} />}
        </MapContainer>
      </div>

      <div className="w-full md:w-1/3 flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar bg-[#0d0d0d] p-6 rounded-2xl border border-stone-800">
        <h2 className="font-serif text-2xl text-amber-500 flex items-center gap-2 italic">
          <MapPin className="w-5 h-5 text-amber-600" />
          Landmark Atlas
        </h2>
        <div className="space-y-3 mt-4">
          {landmarks.map((landmark) => (
            <Card 
              key={`card-${landmark.id}`}
              className={`cursor-pointer transition-all border-none bg-stone-900 group ${activeLandmark?.id === landmark.id ? 'bg-amber-900/10 ring-1 ring-amber-600/50' : 'hover:bg-stone-800'}`}
              onClick={() => setActiveLandmark(landmark)}
            >
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-serif text-stone-200 group-hover:text-amber-500 transition-colors italic">{landmark.name}</CardTitle>
                <CardDescription className="text-[10px] line-clamp-2 text-stone-500 italic">
                  {landmark.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                 <div className="flex justify-between items-center bg-stone-950/50 p-2 rounded-lg border border-stone-800/50">
                   <span className="text-[9px] uppercase tracking-widest text-stone-600 font-bold">Structural Data Available</span>
                   <ArrowRight className="w-3 h-3 text-amber-600 group-hover:translate-x-1 transition-transform" />
                 </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
