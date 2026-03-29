import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useState } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import { Link } from "react-router-dom";
import { ArrowLeft, MapPin, RefreshCw, ShieldCheck, Syringe } from "lucide-react";
import DogCard from "../components/DogCard";
import PriorityBadge from "../components/PriorityBadge";
import { fetchDogs } from "../lib/api";
import { formatRelativeTime, statusLabel } from "../lib/formatters";

const filters = ["All", "Urgent", "Medium", "Rescued"];

function markerStyle(dog) {
  if (dog.is_vaccinated) {
    return { color: "#ffffff", fillColor: "#16A34A", radius: 8, fillOpacity: 0.95, weight: 2 };
  }
  if (dog.priority === "urgent") {
    return { color: "#DC2626", fillColor: "#DC2626", radius: 10, fillOpacity: 0.85, weight: 1 };
  }
  if (dog.priority === "medium") {
    return { color: "#D97706", fillColor: "#D97706", radius: 8, fillOpacity: 0.85, weight: 1 };
  }
  return { color: "#16A34A", fillColor: "#16A34A", radius: 8, fillOpacity: 0.85, weight: 1 };
}

function MapPage() {
  const [dogs, setDogs] = useState([]);
  const [filter, setFilter] = useState("All");
  const [selectedDog, setSelectedDog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let mounted = true;

    const loadDogs = async () => {
      const result = await fetchDogs();
      if (!mounted) return;
      setDogs(result.data);
      setNotice(result.fallback ? "Live rescue data is temporarily unavailable. Displaying the latest fallback reports." : "");
      setLoading(false);
    };

    loadDogs();
    const interval = setInterval(loadDogs, 30000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const filteredDogs = useMemo(() => {
    return dogs.filter((dog) => {
      if (filter === "All") return true;
      if (filter === "Urgent") return dog.priority === "urgent";
      if (filter === "Medium") return dog.priority === "medium";
      if (filter === "Rescued") return dog.status === "rescued";
      return true;
    });
  }, [dogs, filter]);

  return (
    <div className="pt-16">
      <div className="grid h-[calc(100dvh-64px)] grid-cols-[360px_1fr] overflow-hidden">
        <aside className="flex h-full flex-col border-r border-stone-200 bg-white shadow-md">
          <div className="space-y-5 border-b border-stone-200 px-6 py-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-[28px] font-semibold text-stone-900">Live Rescue Map</h1>
                <p className="mt-2 text-sm leading-6 text-stone-600">Reported stray dogs requiring rescue, treatment, or monitoring.</p>
              </div>
              <span className="rounded-full bg-primary-light px-3 py-1 text-sm font-semibold text-primary">
                {filteredDogs.length} active
              </span>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-1">
              {filters.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setFilter(item);
                    setSelectedDog(null);
                  }}
                  className={`${filter === item ? "border-primary bg-primary-light text-primary" : ""} chip-button whitespace-nowrap`}
                >
                  {item}
                </button>
              ))}
            </div>

            {notice && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                {notice}
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-5">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="rounded-2xl border border-stone-200 bg-white p-4">
                    <div className="mb-4 h-40 animate-pulse rounded-2xl bg-stone-200" />
                    <div className="h-4 animate-pulse rounded bg-stone-200" />
                    <div className="mt-3 h-4 w-2/3 animate-pulse rounded bg-stone-200" />
                  </div>
                ))}
              </div>
            ) : selectedDog ? (
              <div className="space-y-4">
                <button type="button" onClick={() => setSelectedDog(null)} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-dark">
                  <ArrowLeft className="h-4 w-4" />
                  Back to list
                </button>
                <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                  <img src={selectedDog.image_url} alt={selectedDog.condition} className="h-48 w-full rounded-2xl bg-stone-100 object-cover" />
                  <div className="flex items-center justify-between">
                    <PriorityBadge priority={selectedDog.priority} size="lg" />
                    <span className="rounded-full bg-stone-100 px-3 py-1 text-sm font-medium text-stone-600">{statusLabel(selectedDog.status)}</span>
                  </div>
                  <p className="text-[15px] leading-7 text-stone-800">{selectedDog.condition}</p>
                  <div className="space-y-3 rounded-2xl bg-stone-50 p-4 text-sm text-stone-600">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span>{selectedDog.location_address}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <RefreshCw className="h-4 w-4 text-primary" />
                      <span>Reported {formatRelativeTime(selectedDog.reported_at)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-primary" />
                      <span>{selectedDog.ngo_name ? `Assigned NGO: ${selectedDog.ngo_name}` : "Awaiting NGO assignment"}</span>
                    </div>
                    {selectedDog.is_vaccinated && (
                      <div className="flex items-center gap-2 text-green-700">
                        <Syringe className="h-4 w-4" />
                        <span>Vaccinated</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredDogs.map((dog) => (
                  <DogCard key={dog.id} dog={dog} onClick={() => setSelectedDog(dog)} selected={selectedDog?.id === dog.id} />
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-stone-200 p-5">
            <Link to="/report" className="primary-button w-full">
              + Report a Dog
            </Link>
          </div>
        </aside>

        <div className="h-full bg-stone-100">
          <MapContainer center={[28.6139, 77.209]} zoom={12} scrollWheelZoom className="h-full w-full">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {filteredDogs.map((dog) => {
              const style = markerStyle(dog);
              return (
                <CircleMarker
                  key={dog.id}
                  center={[dog.latitude, dog.longitude]}
                  pathOptions={style}
                  radius={style.radius}
                  eventHandlers={{ click: () => setSelectedDog(dog) }}
                  className={dog.priority === "urgent" ? "map-marker-urgent" : ""}
                >
                  <Popup>
                    <div className="space-y-2">
                      <p className="font-semibold text-stone-900">{dog.location_address}</p>
                      <p className="text-sm text-stone-600">{dog.condition}</p>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>
        </div>
      </div>
    </div>
  );
}

export default MapPage;
