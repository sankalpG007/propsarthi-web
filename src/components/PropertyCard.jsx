import { Link } from 'react-router-dom';
import { MapPin, BedDouble, Maximize2, Heart, Building2 } from 'lucide-react';

export default function PropertyCard({ property, isFavorite = false, onToggleFavorite }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative h-52 w-full overflow-hidden bg-slate-100">
        {property.coverImage ? (
          <img
            src={property.coverImage}
            alt={property.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0B2559]/10 to-[#F5B800]/15 text-[#0B2559]/50">
            <Building2 className="h-10 w-10" />
            <span className="mt-1 text-xs font-medium">No Image Available</span>
          </div>
        )}

        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="rounded-full bg-[#0B2559]/90 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            {property.propertyType}
          </span>
          {property.status && (
            <span className="rounded-full bg-[#F5B800] px-2.5 py-1 text-xs font-bold text-[#0B2559]">
              {property.status}
            </span>
          )}
        </div>

        {onToggleFavorite && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleFavorite(property.id);
            }}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm transition hover:bg-white"
            aria-label="Toggle favorite"
          >
            <Heart
              className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}`}
            />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-base font-bold text-[#0B2559]">
            {property.title}
          </h3>
        </div>

        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#F5B800]" />
          <span className="line-clamp-1">
            {property.location}
            {property.districtName ? `, ${property.districtName}` : ''}
          </span>
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-600">
          {property.bhk && (
            <span className="flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 font-medium">
              <BedDouble className="h-3.5 w-3.5 text-[#0B2559]" />
              {property.bhk}
            </span>
          )}
          {property.areaText && (
            <span className="flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 font-medium">
              <Maximize2 className="h-3.5 w-3.5 text-[#0B2559]" />
              {property.areaText}
            </span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3.5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Price
            </p>
            <p className="text-lg font-extrabold text-[#0B2559]">
              {property.formattedPrice}
            </p>
          </div>
          <Link
            to={`/property/${property.id}`}
            state={{ property }}
            className="rounded-xl bg-[#0B2559] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#15367A]"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
