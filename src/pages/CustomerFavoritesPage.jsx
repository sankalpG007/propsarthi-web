import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Building2, MapPin, Send } from 'lucide-react';
import { getCustomerFavorites, removeFromFavorites } from '../api/propsarthiApi';

export default function CustomerFavoritesPage() {
  const customer = (() => {
    try {
      return JSON.parse(localStorage.getItem('propsarthi_customer') || 'null');
    } catch {
      return null;
    }
  })();

  const [favoriteIds, setFavoriteIds] = useState([]);
  const [cachedProps, setCachedProps] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('propsarthi_favorite_properties') || '[]');
    } catch {
      return [];
    }
  });
  const [loading, setLoading] = useState(false);

  const cId = customer?.cId || customer?.customerId || customer?.id;

  useEffect(() => {
    if (!cId) return;
    setLoading(true);
    getCustomerFavorites(String(cId))
      .then((ids) => setFavoriteIds(ids))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [cId]);

  const handleRemove = async (propertyId) => {
    setFavoriteIds((prev) => prev.filter((id) => id !== propertyId));
    setCachedProps((prev) => {
      const next = prev.filter((p) => p.id !== propertyId);
      localStorage.setItem('propsarthi_favorite_properties', JSON.stringify(next));
      return next;
    });
    try {
      await removeFromFavorites(String(cId), propertyId);
    } catch {
      // ignore
    }
  };

  if (!customer) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <Heart className="mx-auto h-12 w-12 text-slate-300" />
        <h2 className="mt-3 text-xl font-bold text-[#0B2559]">Sign in to view Favorites</h2>
        <p className="mt-1 text-sm text-slate-500">
          Save properties you are interested in and access them anytime.
        </p>
        <Link
          to="/auth?portal=customer"
          className="mt-5 inline-block rounded-xl bg-[#0B2559] px-6 py-2.5 text-sm font-bold text-white"
        >
          Customer OTP Login
        </Link>
      </div>
    );
  }

  const displayItems =
    cachedProps.length > 0
      ? cachedProps
      : favoriteIds.map((id) => ({
          id,
          title: `Property #${id}`,
          location: 'India',
          formattedPrice: 'Price on Request',
          coverImage: '',
        }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold text-[#0B2559]">Properties I&apos;m Interested In</h1>
      <p className="text-xs text-slate-500">Your shortlisted properties on PropSarthi.</p>

      <div className="mt-6">
        {loading && displayItems.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
            Loading favorites...
          </div>
        ) : displayItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
            You haven&apos;t saved any favorite properties yet. Tap the heart icon on any
            property to save it here.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayItems.map((prop) => (
              <div
                key={prop.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="relative h-44 w-full bg-slate-100">
                  {prop.coverImage ? (
                    <img
                      src={prop.coverImage}
                      alt={prop.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0B2559]/10 to-[#F5B800]/15 text-[#0B2559]/40">
                      <Building2 className="h-10 w-10" />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemove(prop.id)}
                    className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-rose-500 shadow hover:bg-white"
                    title="Remove from Favorites"
                  >
                    <Heart className="h-4 w-4 fill-rose-500" />
                  </button>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h3 className="line-clamp-1 font-bold text-[#0B2559]">{prop.title}</h3>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5 text-[#F5B800]" />
                    <span className="line-clamp-1">{prop.location}</span>
                  </p>
                  <p className="mt-3 text-lg font-extrabold text-[#0B2559]">
                    {prop.formattedPrice}
                  </p>
                  <div className="mt-auto pt-4">
                    <Link
                      to={`/property/${prop.id}`}
                      state={prop.title?.startsWith('Property #') ? undefined : { property: prop }}
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#F5B800] py-2.5 text-xs font-bold text-[#0B2559] hover:bg-[#E0A800]"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Inquire Now
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
