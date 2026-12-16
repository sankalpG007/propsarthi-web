import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Clock, RefreshCw, MapPin, ArrowRight, Building2 } from 'lucide-react';
import { fetchCustomerInquiries, resolveFormattedPropertyPrice } from '../api/propsarthiApi';

export default function CustomerActivityPage() {
  const customer = (() => {
    try {
      return JSON.parse(localStorage.getItem('propsarthi_customer') || 'null');
    } catch {
      return null;
    }
  })();

  const [activeTab, setActiveTab] = useState('inquiries'); // 'inquiries' | 'recent'
  const [inquiries, setInquiries] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('propsarthi_inquiries') || '[]');
    } catch {
      return [];
    }
  });
  const [recentlyViewed] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('propsarthi_recently_viewed') || '[]');
    } catch {
      return [];
    }
  });
  const [loading, setLoading] = useState(false);

  const cId = customer?.cId || customer?.customerId || customer?.id;

  const loadInquiries = async () => {
    if (!cId) return;
    setLoading(true);
    try {
      const data = await fetchCustomerInquiries(String(cId));
      if (Array.isArray(data) && data.length > 0) {
        setInquiries(data);
      }
    } catch {
      // keep local fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInquiries();
  }, [cId]);

  if (!customer && recentlyViewed.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <MessageSquare className="mx-auto h-12 w-12 text-slate-300" />
        <h2 className="mt-3 text-xl font-bold text-[#0B2559]">Sign in to view Activity</h2>
        <p className="mt-1 text-sm text-slate-500">
          Track your submitted property inquiries and recently viewed properties.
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

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B2559]">My Activity</h1>
          <p className="text-xs text-slate-500">
            Track your submitted inquiries and recently viewed properties.
          </p>
        </div>

        {/* Two-Pill Segmented Toggle */}
        <div className="flex items-center gap-1 rounded-full bg-slate-200/80 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('inquiries')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
              activeTab === 'inquiries'
                ? 'bg-[#0B2559] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#0B2559]'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Inquiries ({inquiries.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('recent')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
              activeTab === 'recent'
                ? 'bg-[#0B2559] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#0B2559]'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            Recently Viewed ({recentlyViewed.length})
          </button>
        </div>
      </div>

      {activeTab === 'inquiries' ? (
        <div className="mt-6 space-y-3">
          {customer && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={loadInquiries}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-[#0B2559] ring-1 ring-slate-200 hover:bg-slate-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                Refresh Inquiries
              </button>
            </div>
          )}

          {inquiries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
              No inquiries submitted yet. Browse properties and click &ldquo;Inquire Now&rdquo;.
            </div>
          ) : (
            inquiries.map((inq, idx) => {
              const prop = inq.property || inq.propertySite || {};
              const propId = inq.propertyId || inq.propertySiteId || prop.propertyId || prop.id;
              const title =
                inq.propertyTitle || prop.title || prop.propertyName || `Property #${propId || ''}`;
              const location = inq.location || prop.location || prop.districtName || 'India';
              const price =
                inq.price || resolveFormattedPropertyPrice(prop) || 'Price on Request';

              return (
                <div
                  key={inq.id || inq.inquiryId || idx}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-[#0B2559]">{title}</h3>
                      <span className="rounded-full bg-[#F5B800]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#0B2559]">
                        {inq.status || 'Submitted'}
                      </span>
                    </div>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-[#F5B800]" />
                      {location} • <span className="font-bold text-[#0B2559]">{price}</span>
                    </p>
                    {inq.message && <p className="mt-1 text-xs text-slate-600">{inq.message}</p>}
                  </div>
                  <div className="flex items-center gap-3">
                    {inq.createdAt && (
                      <span className="text-[11px] text-slate-400">
                        {new Date(inq.createdAt).toLocaleDateString()}
                      </span>
                    )}
                    {propId && (
                      <Link
                        to={`/property/${propId}`}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#0B2559] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#15367A]"
                      >
                        View Property
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recentlyViewed.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
              No recently viewed properties yet. Open any property to see it here.
            </div>
          ) : (
            recentlyViewed.map((prop) => (
              <div
                key={prop.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="h-36 w-full bg-slate-100">
                  {prop.coverImage ? (
                    <img
                      src={prop.coverImage}
                      alt={prop.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-300">
                      <Building2 className="h-8 w-8" />
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="line-clamp-1 font-bold text-[#0B2559]">{prop.title}</h3>
                  <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{prop.location}</p>
                  <p className="mt-2 text-base font-extrabold text-[#0B2559]">
                    {prop.formattedPrice}
                  </p>
                  {prop.viewedAt && (
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      Viewed {new Date(prop.viewedAt).toLocaleString()}
                    </p>
                  )}
                  <Link
                    to={`/property/${prop.id}`}
                    state={{ property: prop }}
                    className="mt-3 rounded-xl bg-[#0B2559] py-2 text-center text-xs font-bold text-white hover:bg-[#15367A]"
                  >
                    View Details / Inquire
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
