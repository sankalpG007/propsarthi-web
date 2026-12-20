import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  BedDouble,
  Maximize2,
  CheckCircle2,
  Send,
  Building2,
  Heart,
  X,
} from 'lucide-react';
import {
  createInquiry,
  addToFavorites,
  removeFromFavorites,
  getCustomerFavorites,
} from '../api/propsarthiApi';

export default function PropertyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const property = state?.property;

  const [selectedImage, setSelectedImage] = useState(0);
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);

  const customer = (() => {
    try {
      return JSON.parse(localStorage.getItem('propsarthi_customer') || 'null');
    } catch {
      return null;
    }
  })();

  useEffect(() => {
    if (!property) return;
    try {
      const existing = JSON.parse(localStorage.getItem('propsarthi_recently_viewed') || '[]');
      const filtered = existing.filter((p) => p.id !== property.id);
      localStorage.setItem(
        'propsarthi_recently_viewed',
        JSON.stringify([{ ...property, viewedAt: new Date().toISOString() }, ...filtered].slice(0, 30))
      );
    } catch {
      // ignore
    }
    const cId = customer?.cId || customer?.id;
    if (cId) {
      getCustomerFavorites(String(cId))
        .then((ids) => setIsFavorite(ids.includes(property.id)))
        .catch(() => {});
    }
  }, [property?.id]);

  const handleToggleFavorite = async () => {
    const cId = customer?.cId || customer?.id;
    if (!cId) {
      alert('Please sign in via Customer Portal to save favorites.');
      return;
    }
    const next = !isFavorite;
    setIsFavorite(next);
    try {
      const cached = JSON.parse(localStorage.getItem('propsarthi_favorite_properties') || '[]');
      const nextCache = next
        ? [property, ...cached.filter((p) => p.id !== property.id)]
        : cached.filter((p) => p.id !== property.id);
      localStorage.setItem('propsarthi_favorite_properties', JSON.stringify(nextCache));
      if (next) {
        await addToFavorites(String(cId), property.id);
      } else {
        await removeFromFavorites(String(cId), property.id);
      }
    } catch {
      setIsFavorite(!next);
    }
  };

  const [form, setForm] = useState({
    customerName: customer?.name || customer?.customerName || '',
    mobileNo: customer?.mobileNo || customer?.phone || '',
    email: customer?.email || '',
    message: `I am interested in ${property?.title || `Property #${id}`}. Please share more details.`,
  });

  if (!property) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <Building2 className="mx-auto h-12 w-12 text-slate-300" />
        <h2 className="mt-3 text-xl font-bold text-[#0B2559]">Property details not loaded</h2>
        <p className="mt-1 text-sm text-slate-500">
          Please select a property from the listings page to view full details.
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-6 rounded-xl bg-[#0B2559] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Listings
        </button>
      </div>
    );
  }

  const photos = property.photos?.length ? property.photos : [];

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    const cId = String(
      customer?.cId ||
        customer?.cid ||
        customer?.customerId ||
        customer?.userId ||
        customer?.id ||
        customer?.data?.cId ||
        customer?.data?.customerId ||
        customer?.data?.id ||
        customer?.customer?.cId ||
        customer?.customer?.id ||
        ''
    ).trim();
    if (!cId || cId === '0') {
      setErrorMsg('Please log in as a Customer to submit an inquiry.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      await createInquiry(cId, property.id, {
        customerName: form.customerName,
        mobileNo: form.mobileNo,
        email: form.email,
        message: form.message,
        propertyId: property.id,
        propertyTitle: property.title,
      });

      // Save locally for Customer Portal "My Inquiries" history
      const existing = JSON.parse(localStorage.getItem('propsarthi_inquiries') || '[]');
      localStorage.setItem(
        'propsarthi_inquiries',
        JSON.stringify([
          {
            id: Date.now(),
            propertyId: property.id,
            propertyTitle: property.title,
            location: property.location,
            price: property.formattedPrice,
            ...form,
            createdAt: new Date().toISOString(),
          },
          ...existing,
        ])
      );

      setSubmitted(true);
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message || 'Failed to submit inquiry. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2559] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Properties
        </button>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left: Gallery + Details */}
          <div className="lg:col-span-2 space-y-6">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="relative h-72 w-full bg-slate-100 sm:h-96">
                {photos.length > 0 ? (
                  <img
                    src={photos[selectedImage]}
                    alt={property.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center text-slate-400">
                    <Building2 className="h-14 w-14" />
                    <span className="mt-2 text-sm">No Gallery Images</span>
                  </div>
                )}
                {property.status && (
                  <span className="absolute left-4 top-4 rounded-full bg-[#F5B800] px-3 py-1 text-xs font-bold text-[#0B2559]">
                    {property.status}
                  </span>
                )}
              </div>

              {photos.length > 1 && (
                <div className="flex gap-2 overflow-x-auto p-3">
                  {photos.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImage(idx)}
                      className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 ${
                        selectedImage === idx ? 'border-[#0B2559]' : 'border-transparent'
                      }`}
                    >
                      <img src={img} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="rounded-full bg-[#0B2559]/10 px-3 py-1 text-xs font-semibold text-[#0B2559]">
                    {property.propertyType}
                  </span>
                  <h1 className="mt-2 text-2xl font-extrabold text-[#0B2559] sm:text-3xl">
                    {property.title}
                  </h1>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                    <MapPin className="h-4 w-4 text-[#F5B800]" />
                    {property.location}
                    {property.districtName ? `, ${property.districtName}` : ''}
                    {property.stateName ? `, ${property.stateName}` : ''}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Asking Price
                  </p>
                  <p className="text-2xl font-extrabold text-[#0B2559]">
                    {property.formattedPrice}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4 border-y border-slate-100 py-4 sm:grid-cols-3">
                <div className="flex items-center gap-2.5">
                  <BedDouble className="h-5 w-5 text-[#0B2559]" />
                  <div>
                    <p className="text-[11px] text-slate-400">Configuration</p>
                    <p className="text-sm font-bold text-slate-800">
                      {property.bhk || 'N/A'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Maximize2 className="h-5 w-5 text-[#0B2559]" />
                  <div>
                    <p className="text-[11px] text-slate-400">Area</p>
                    <p className="text-sm font-bold text-slate-800">
                      {property.areaText || 'N/A'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Building2 className="h-5 w-5 text-[#0B2559]" />
                  <div>
                    <p className="text-[11px] text-slate-400">Status</p>
                    <p className="text-sm font-bold text-slate-800">{property.status}</p>
                  </div>
                </div>
              </div>

              {property.description && (
                <div className="mt-6">
                  <h3 className="text-base font-bold text-[#0B2559]">About Property</h3>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                    {property.description}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right: Sticky Inquire Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-[#0B2559]">Interested in this property?</h3>
              <p className="mt-1 text-xs text-slate-500">
                Connect directly with our verified PropSarthi Area Partner for site visits and
                best pricing.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setShowInquiryModal(true);
                }}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5B800] px-5 py-3 text-sm font-bold text-[#0B2559] shadow-sm transition hover:bg-[#E0A800]"
              >
                <Send className="h-4 w-4" />
                Inquire Now
              </button>
              <button
                type="button"
                onClick={handleToggleFavorite}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#0B2559] transition hover:bg-slate-50"
              >
                <Heart
                  className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : 'text-slate-500'}`}
                />
                {isFavorite ? 'Saved in Favorites' : 'Save to Favorites'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Inquiry Modal */}
      {showInquiryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setShowInquiryModal(false)}
              className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>

            {submitted ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
                <h3 className="mt-3 text-lg font-bold text-[#0B2559]">Inquiry Submitted!</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Our PropSarthi partner will reach out to you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setShowInquiryModal(false)}
                  className="mt-5 rounded-xl bg-[#0B2559] px-6 py-2.5 text-sm font-semibold text-white"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-4">
                <h3 className="text-lg font-bold text-[#0B2559]">Inquire Now</h3>
                <p className="text-xs text-slate-500">{property.title}</p>

                {errorMsg && (
                  <p className="rounded-lg bg-rose-50 p-2.5 text-xs font-medium text-rose-700">
                    {errorMsg}
                  </p>
                )}

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Full Name
                  </label>
                  <input
                    required
                    type="text"
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0B2559]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Mobile Number (+91)
                  </label>
                  <input
                    required
                    type="tel"
                    value={form.mobileNo}
                    onChange={(e) => setForm({ ...form, mobileNo: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0B2559]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Message
                  </label>
                  <textarea
                    rows={3}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0B2559]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-[#0B2559] py-2.5 text-sm font-bold text-white transition hover:bg-[#15367A] disabled:opacity-60"
                >
                  {submitting ? 'Submitting...' : 'Submit Inquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
