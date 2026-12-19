import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  TrendingUp,
  Building2,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  PhoneCall,
  Eye,
  X,
} from 'lucide-react';
import {
  fetchDashboardProperties,
  fetchAllStates,
  getCustomerFavorites,
  addToFavorites,
  removeFromFavorites,
} from '../api/propsarthiApi';
import { INDIA_LOCATIONS } from '../data/locations';
import PropertyCard from '../components/PropertyCard';
import propertyBgVideo from '../assets/property_bg.mp4';

export default function HomePage() {
  const [stateName, setStateName] = useState('Maharashtra');
  const [districtName, setDistrictName] = useState('Nagpur');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statesList, setStatesList] = useState(Object.keys(INDIA_LOCATIONS));
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [quickViewProperty, setQuickViewProperty] = useState(null);

  const customer = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('propsarthi_customer') || 'null');
    } catch {
      return null;
    }
  }, []);

  const districts = INDIA_LOCATIONS[stateName] || ['Nagpur'];

  useEffect(() => {
    fetchAllStates()
      .then((res) => {
        if (Array.isArray(res) && res.length > 0) {
          const names = res
            .map((s) => (typeof s === 'string' ? s : s?.stateName || s?.name || ''))
            .filter(Boolean);
          if (names.length > 0) setStatesList(names);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (customer?.cId || customer?.id) {
      getCustomerFavorites(String(customer.cId || customer.id))
        .then(setFavoriteIds)
        .catch(() => {});
    }
  }, [customer]);

  const loadProperties = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetchDashboardProperties({ stateName, districtName });
      setProperties(res.properties || []);
    } catch (err) {
      setErrorMsg(
        err?.code === 'ECONNABORTED'
          ? 'Request timed out while connecting to PropSarthi servers. Please retry.'
          : 'Unable to load live properties right now. Please check your connection or retry.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProperties();
  }, [stateName, districtName]);

  const handleStateChange = (newState) => {
    setStateName(newState);
    const nextDistricts = INDIA_LOCATIONS[newState];
    if (nextDistricts && nextDistricts.length > 0) {
      setDistrictName(nextDistricts[0]);
    }
  };

  const handleToggleFavorite = async (propertyId) => {
    const cId = customer?.cId || customer?.id;
    if (!cId) {
      alert('Please sign in via Customer Portal to save favorites.');
      return;
    }
    const isFav = favoriteIds.includes(propertyId);
    setFavoriteIds((prev) =>
      isFav ? prev.filter((id) => id !== propertyId) : [...prev, propertyId]
    );
    try {
      const cached = JSON.parse(localStorage.getItem('propsarthi_favorite_properties') || '[]');
      const propObj = properties.find((p) => p.id === propertyId);
      const nextCache = isFav
        ? cached.filter((p) => p.id !== propertyId)
        : propObj
          ? [propObj, ...cached.filter((p) => p.id !== propertyId)]
          : cached;
      localStorage.setItem('propsarthi_favorite_properties', JSON.stringify(nextCache));
    } catch {
      // ignore
    }
    try {
      if (isFav) {
        await removeFromFavorites(String(cId), propertyId);
      } else {
        await addToFavorites(String(cId), propertyId);
      }
    } catch {
      setFavoriteIds((prev) =>
        isFav ? [...prev, propertyId] : prev.filter((id) => id !== propertyId)
      );
    }
  };

  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      const matchesType =
        typeFilter === 'All' ||
        p.propertyType?.toLowerCase().includes(typeFilter.toLowerCase()) ||
        p.status?.toLowerCase().includes(typeFilter.toLowerCase());
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.title?.toLowerCase().includes(q) ||
        p.location?.toLowerCase().includes(q) ||
        p.propertyType?.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [properties, searchQuery, typeFilter]);

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden text-white">
        <video
          src={propertyBgVideo}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-100"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0b1b3a]/85 via-[#0b1b3a]/55 to-[#0b1b3a]/90" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow-400/50 bg-[#0b1b3a]/80 px-4 py-1.5 text-xs font-semibold text-yellow-300 shadow-md backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              RERA-Verified Real Estate Marketplace
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)] sm:text-5xl">
              Discover Verified Homes &amp; Plots in{' '}
              <span className="text-yellow-400">{districtName}</span>
            </h1>
            <p className="mt-3 text-sm text-slate-100 drop-shadow-sm sm:text-base">
              Real-time inventory synced directly with PropSarthi&apos;s verified builder and
              area partner network across India.
            </p>
          </div>

          {/* Glassmorphism Search Bar */}
          <div className="mt-8 rounded-2xl border border-white/20 bg-[#0b1b3a]/65 p-4 shadow-2xl backdrop-blur-xl">
            <div className="grid grid-cols-1 gap-3 rounded-xl bg-white p-3 text-slate-900 md:grid-cols-12">
              <div className="md:col-span-3">
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  State
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-[#0B2559]" />
                  <select
                    value={stateName}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full bg-transparent text-sm font-medium outline-none"
                  >
                    {statesList.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="md:col-span-3">
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  District / City
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                  <Building2 className="h-4 w-4 shrink-0 text-[#0B2559]" />
                  <select
                    value={districtName}
                    onChange={(e) => setDistrictName(e.target.value)}
                    className="w-full bg-transparent text-sm font-medium outline-none"
                  >
                    {districts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="md:col-span-6">
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Search Apartment, Plot, or Project
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-3 pr-1.5">
                  <Search className="h-4 w-4 shrink-0 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by project name, locality, or type..."
                    className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      document
                        .getElementById('listings-section')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="shrink-0 rounded-lg bg-yellow-400 px-4 py-2 text-xs font-semibold text-[#0b1b3a] transition hover:bg-yellow-300"
                  >
                    Search
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Category Pills */}
            <div className="mt-3 flex flex-wrap items-center gap-2 px-1">
              {['All', 'Apartment', 'Plot', 'Villa', 'Commercial', 'New Launch'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setTypeFilter(cat)}
                  className={`rounded-full px-3.5 py-1 text-xs font-bold transition ${
                    typeFilter === cat
                      ? 'bg-[#F5B800] text-[#0B2559]'
                      : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Animated Property Pulse Strip */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Live Listings', value: loading ? '...' : properties.length },
              { label: 'Active District', value: districtName },
              { label: 'RERA Verified', value: '100%' },
              { label: 'Partner Response', value: '< 15 Mins' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-white/15 bg-[#0b1b3a]/75 px-4 py-3 backdrop-blur-md transition-colors hover:border-yellow-400/40"
              >
                <p className="flex items-center gap-1.5 text-xs text-slate-300">
                  <TrendingUp className="h-3.5 w-3.5 text-[#F5B800]" />
                  {stat.label}
                </p>
                <p className="mt-0.5 text-lg font-extrabold text-[#F5B800]">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-[#0B2559] sm:text-2xl">
              Featured RERA-Verified Projects
            </h2>
            <p className="text-xs text-slate-500">
              Showing <span className="font-bold text-[#0B2559]">{filteredProperties.length}</span>{' '}
              properties in {districtName}, {stateName}
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
              <p className="text-sm font-medium">{errorMsg}</p>
            </div>
            <button
              type="button"
              onClick={loadProperties}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2559] px-4 py-2 text-xs font-semibold text-white hover:bg-[#15367A]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="h-44 w-full animate-pulse rounded-xl bg-slate-200" />
                <div className="mt-4 h-4 w-3/4 animate-pulse rounded bg-slate-200" />
                <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-slate-200" />
                <div className="mt-6 flex justify-between">
                  <div className="h-6 w-24 animate-pulse rounded bg-slate-200" />
                  <div className="h-8 w-24 animate-pulse rounded-xl bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <Building2 className="mx-auto h-12 w-12 text-slate-300" />
            <h3 className="mt-3 text-base font-bold text-[#0B2559]">
              No properties found in {districtName}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing your search filter or selecting another district.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProperties.map((property) => (
              <div key={property.id} className="relative">
                <PropertyCard
                  property={property}
                  isFavorite={favoriteIds.includes(property.id)}
                  onToggleFavorite={handleToggleFavorite}
                />
                <button
                  type="button"
                  onClick={() => setQuickViewProperty(property)}
                  className="absolute bottom-20 right-4 inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#0B2559] shadow ring-1 ring-slate-200 transition hover:bg-[#F5B800]"
                >
                  <Eye className="h-3 w-3" />
                  Quick View
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Why PropSarthi Trust Section */}
        <section className="mt-16 rounded-3xl bg-[#0B2559] p-8 text-white shadow-xl sm:p-10">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#F5B800]">
              Why PropSarthi
            </span>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              Trusted by Homebuyers &amp; Channel Partners
            </h2>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: '100% RERA-Verified',
                desc: 'Every listed project is vetted by our local Area Admins for clear titles and RERA compliance.',
              },
              {
                icon: PhoneCall,
                title: 'Direct Partner Connect',
                desc: 'Zero spam. Your inquiry goes directly to the verified district partner for instant site visits.',
              },
              {
                icon: Building2,
                title: 'End-to-End CRM',
                desc: 'Channel Partners & Area Admins manage leads, follow-ups, and digital I-Cards seamlessly.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <Icon className="h-7 w-7 text-[#F5B800]" />
                <h3 className="mt-3 text-base font-bold">{title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">{desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Quick View Modal */}
      {quickViewProperty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setQuickViewProperty(null)}
              className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
            <span className="rounded-full bg-[#F5B800] px-3 py-1 text-xs font-bold text-[#0B2559]">
              {quickViewProperty.propertyType}
            </span>
            <h3 className="mt-3 text-xl font-extrabold text-[#0B2559]">
              {quickViewProperty.title}
            </h3>
            <p className="mt-1 text-xs text-slate-500">{quickViewProperty.location}</p>
            <p className="mt-4 text-2xl font-extrabold text-[#0B2559]">
              {quickViewProperty.formattedPrice}
            </p>
            <p className="mt-3 line-clamp-3 text-sm text-slate-600">
              {quickViewProperty.description || 'Verified listing on PropSarthi.'}
            </p>
            <div className="mt-6 flex gap-3">
              <Link
                to={`/property/${quickViewProperty.id}`}
                state={{ property: quickViewProperty }}
                className="flex-1 rounded-xl bg-[#0B2559] py-2.5 text-center text-sm font-bold text-white hover:bg-[#15367A]"
              >
                Full Details &amp; Inquire
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
