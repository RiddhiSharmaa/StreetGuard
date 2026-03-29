import { PawPrint } from "lucide-react";
import { useEffect, useState } from "react";
import DogCard from "../components/DogCard";
import { fetchDogs } from "../lib/api";

const filters = ["All", "Urgent", "Medium", "Rescued", "Vaccinated"];

function Feed() {
  const [dogs, setDogs] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    const loadDogs = async () => {
      setLoading(true);
      const result = await fetchDogs();
      if (!mounted) return;
      setDogs(result.data);
      setError(result.fallback ? "Live feed unavailable, showing verified fallback reports from New Delhi." : "");
      setLoading(false);
    };
    loadDogs();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredDogs = dogs.filter((dog) => {
    if (filter === "All") return true;
    if (filter === "Urgent") return dog.priority === "urgent";
    if (filter === "Medium") return dog.priority === "medium";
    if (filter === "Rescued") return dog.status === "rescued";
    if (filter === "Vaccinated") return dog.is_vaccinated;
    return true;
  });

  return (
    <div className="page-shell">
      <div className="section-shell space-y-8">
        <section className="flex items-end justify-between">
          <div className="space-y-2">
            <h1 className="font-display text-[28px] font-semibold text-stone-900">Community Feed</h1>
            <p className="text-base text-stone-600">Follow active reports, rescue dispatches, and recovered dogs across the city.</p>
          </div>
          <div className="flex items-center gap-3">
            {filters.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={`${filter === item ? "border-primary bg-primary-light text-primary" : ""} chip-button`}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        {error && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-3 gap-6">
            {[1, 2, 3].map((item) => (
              <div key={item} className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
                <div className="aspect-[4/3] animate-pulse bg-stone-200" />
                <div className="space-y-3 p-4">
                  <div className="h-4 animate-pulse rounded bg-stone-200" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-stone-200" />
                  <div className="h-16 animate-pulse rounded bg-stone-200" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-stone-200" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredDogs.length > 0 ? (
          <div className="grid grid-cols-3 gap-6">
            {filteredDogs.map((dog) => (
              <DogCard key={dog.id} dog={dog} />
            ))}
          </div>
        ) : (
          <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white text-center">
            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary-light text-primary">
              <PawPrint className="h-9 w-9" />
            </div>
            <h2 className="mb-2 text-xl font-semibold text-stone-900">No reports yet. Be the first to help a stray.</h2>
            <p className="max-w-md text-stone-600">When community members submit reports, they will appear here with rescue status and location context.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Feed;
