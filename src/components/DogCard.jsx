import { MapPin, ShieldPlus, Syringe, TimerReset } from "lucide-react";
import PriorityBadge from "./PriorityBadge";
import { formatRelativeTime, statusLabel } from "../lib/formatters";

function DogCard({ dog, onClick, selected = false }) {
  return (
    <article
      className={`surface-card overflow-hidden ${onClick ? "cursor-pointer" : ""} ${selected ? "ring-2 ring-primary/40" : ""}`}
      onClick={onClick}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
        <img src={dog.image_url} alt={dog.condition} className="h-full w-full object-cover" />
        <div className="absolute right-3 top-3">
          <PriorityBadge priority={dog.priority} />
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[13px] text-stone-600">
            <MapPin className="h-4 w-4" />
            <span className="truncate">{dog.location_address}</span>
          </div>
          <div className="flex items-center gap-2 text-[13px] text-stone-400">
            <TimerReset className="h-4 w-4" />
            <span>{formatRelativeTime(dog.reported_at)}</span>
          </div>
        </div>

        <p className="min-h-12 text-[15px] leading-6 text-stone-800">{dog.condition}</p>

        <div className="space-y-2">
          <div className={`flex items-center gap-2 text-sm font-medium ${dog.rescue_dispatched || dog.status === "rescued" ? "text-green-700" : "text-stone-600"}`}>
            <ShieldPlus className="h-4 w-4" />
            <span>
              {statusLabel(dog.status)}
              {dog.ngo_name ? ` | ${dog.ngo_name}` : ""}
            </span>
          </div>

          {dog.is_vaccinated && (
            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-[13px] font-medium text-green-700">
              <Syringe className="h-3.5 w-3.5" />
              Vaccinated
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default DogCard;
