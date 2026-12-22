import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toPng } from 'html-to-image';
import {
  Camera,
  CheckCircle2,
  CreditCard,
  Download,
  Heart,
  LogOut,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Printer,
  ShieldCheck,
  Briefcase,
} from 'lucide-react';
import logoMark from '../assets/propsarthi_logo_mark.png';
import {
  updateCustomerProfile,
  fetchAreaAdminById,
  fetchChannelPartnerById,
  updateAreaAdminProfile,
} from '../api/propsarthiApi';
import { INDIA_STATES_DISTRICTS } from '../data/indiaStatesDistricts';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const partner = (() => {
    try {
      if (pathname.startsWith('/channel-partner')) {
        const cp = JSON.parse(localStorage.getItem('propsarthi_channel_partner') || 'null');
        if (cp) return cp;
        const fallback = JSON.parse(localStorage.getItem('propsarthi_partner') || 'null');
        return fallback?.role === 'channel_partner' ? fallback : null;
      }
      if (pathname.startsWith('/area-admin')) {
        const aa = JSON.parse(localStorage.getItem('propsarthi_area_admin') || 'null');
        if (aa) return aa;
        const fallback = JSON.parse(localStorage.getItem('propsarthi_partner') || 'null');
        return fallback?.role !== 'channel_partner' ? fallback : null;
      }
      return JSON.parse(localStorage.getItem('propsarthi_partner') || 'null');
    } catch {
      return null;
    }
  })();

  const customer = (() => {
    try {
      return JSON.parse(localStorage.getItem('propsarthi_customer') || 'null');
    } catch {
      return null;
    }
  })();

  const isPartner = Boolean(partner);
  const user = partner || customer;

  const photoUserId =
    user?.uniqueId ||
    user?.partnerId ||
    user?.cpCode ||
    user?.agentId ||
    user?.amId ||
    user?.cpId ||
    user?.cId ||
    user?.id ||
    'PS-USER';

  const photoStorageKey = `propsarthi_profile_photo_${photoUserId}`;
  const [photo, setPhoto] = useState(
    () => localStorage.getItem(photoStorageKey) || user?.photo || user?.profileImage || ''
  );
  const [form, setForm] = useState({
    name: String(user?.name || user?.customerName || user?.fullName || user?.adminName || ''),
    email: String(user?.email || ''),
    mobileNo: String(user?.mobileNo || user?.mobile || user?.phone || ''),
    stateName: String(user?.stateName || user?.state || ''),
    districtName: String(user?.districtName || user?.district || ''),
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const cardRef = useRef(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!isPartner) return;
    const isCp = partner?.role === 'channel_partner';
    const remoteId = isCp
      ? user?.cpid || user?.cpId || user?.agentId || ''
      : user?.amId || user?.areaAdminId || '';
    if (!remoteId || /^\d+$/.test(String(remoteId).trim())) return;
    let active = true;
    (async () => {
      try {
        const live = isCp
          ? await fetchChannelPartnerById(String(remoteId))
          : await fetchAreaAdminById(String(remoteId));
        if (active && live && typeof live === 'object') {
          let savedLocation = null;
          if (isCp) {
            try {
              savedLocation = JSON.parse(
                localStorage.getItem(`propsarthi_cp_location_${remoteId}`) || 'null'
              );
            } catch {
              savedLocation = null;
            }
          }
          setForm((prev) => ({
            name: String(live.name || live.fullName || live.adminName || prev.name || ''),
            email: String(live.email || prev.email || ''),
            mobileNo: String(live.mobileNo || live.mobile || live.phone || prev.mobileNo || ''),
            stateName: String(
              savedLocation?.stateName || prev.stateName || live.stateName || live.state || ''
            ),
            districtName: String(
              savedLocation?.districtName ||
                prev.districtName ||
                live.districtName ||
                live.district ||
                ''
            ),
          }));
        }
      } catch {
        // Fallback immediately to localStorage session data
      }
    })();
    return () => {
      active = false;
    };
  }, [isPartner]);

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-[#0B2559]">Sign in to view your Profile</h2>
        <p className="mt-1 text-sm text-slate-500">
          Access your Customer or Partner account details, favorites, and Digital I-Card.
        </p>
        <Link
          to="/auth"
          className="mt-5 inline-block rounded-xl bg-[#0B2559] px-6 py-2.5 text-sm font-bold text-white"
        >
          Go to Login / Register
        </Link>
      </div>
    );
  }

  const roleBadge = isPartner
    ? partner.role === 'channel_partner'
      ? 'Channel Partner'
      : 'Area Admin'
    : 'Verified Customer';

  const uniqueId =
    user.uniqueId ||
    user.partnerId ||
    user.cpCode ||
    user.cpid ||
    user.agentId ||
    user.amId ||
    user.cpId ||
    user.cId ||
    user.id ||
    'PS-USER';

  const handleDownloadPng = async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(cardRef.current, { pixelRatio: 2, cacheBust: true });
      const link = document.createElement('a');
      link.download = `PropSarthi-ICard-${uniqueId}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      alert('Could not export image. Try Print / Save PDF.');
    } finally {
      setDownloading(false);
    }
  };

  const inquiriesCount = (() => {
    try {
      return JSON.parse(localStorage.getItem('propsarthi_inquiries') || '[]').length;
    } catch {
      return 0;
    }
  })();

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setPhoto(dataUrl);
      localStorage.setItem(photoStorageKey, dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      let savedFromBackend = null;
      if (isPartner && partner?.role !== 'channel_partner') {
        const amId = user?.amId || user?.areaAdminId || user?.uniqueId;
        if (amId) {
          savedFromBackend = await updateAreaAdminProfile(String(amId), {
            name: form.name,
            email: form.email,
            stateName: form.stateName,
            districtName: form.districtName,
          }).catch(() => null);
        }
      } else if (!isPartner && (user.cId || user.id)) {
        await updateCustomerProfile(String(user.cId || user.id), {
          name: form.name,
          customerName: form.name,
          email: form.email,
          stateName: form.stateName,
          districtName: form.districtName,
        }).catch(() => {});
      }
      const updated = {
        ...user,
        ...(savedFromBackend && typeof savedFromBackend === 'object' ? savedFromBackend : {}),
        ...form,
        state: form.stateName,
        district: form.districtName,
        city: form.districtName,
      };
      if (isPartner) {
        const roleKey =
          partner?.role === 'channel_partner'
            ? 'propsarthi_channel_partner'
            : 'propsarthi_area_admin';
        localStorage.setItem(roleKey, JSON.stringify(updated));
        localStorage.setItem('propsarthi_partner', JSON.stringify(updated));
      } else {
        localStorage.setItem('propsarthi_customer', JSON.stringify(updated));
      }
      if (isPartner && partner?.role === 'channel_partner') {
        const cpKeyId = user?.cpid || user?.cpId || user?.agentId || '';
        const locPayload = JSON.stringify({
          stateName: form.stateName,
          districtName: form.districtName,
        });
        localStorage.setItem('propsarthi_cp_location', locPayload);
        if (cpKeyId) {
          localStorage.setItem(`propsarthi_cp_location_${cpKeyId}`, locPayload);
        }
      }
      setSavedMsg('Profile & location updated successfully.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('propsarthi_profile_photo');
    localStorage.removeItem(isPartner ? 'propsarthi_partner' : 'propsarthi_customer');
    navigate('/auth');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Card */}
      <div className="flex flex-col justify-between gap-6 rounded-3xl bg-[#0B2559] p-6 text-white shadow-xl sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-center gap-5">
          <div className="relative">
            {photo ? (
              <img
                src={photo}
                alt={form.name}
                className="h-20 w-20 rounded-full border-4 border-[#F5B800] object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-[#F5B800] bg-[#15367A] text-2xl font-extrabold text-[#F5B800]">
                {(form.name || 'U')[0].toUpperCase()}
              </div>
            )}
            <label className="absolute bottom-0 right-0 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#F5B800] text-[#0B2559] shadow">
              <Camera className="h-3.5 w-3.5" />
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
            </label>
          </div>
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F5B800] px-2.5 py-0.5 text-[11px] font-bold text-[#0B2559]">
              <ShieldCheck className="h-3 w-3" />
              {roleBadge}
            </span>
            <h1 className="mt-1.5 text-2xl font-extrabold">{form.name || 'PropSarthi User'}</h1>
            <p className="text-xs text-slate-300">
              ID: {uniqueId} • +91 {form.mobileNo} • {form.districtName}, {form.stateName}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Activity Summary */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {isPartner ? (
          <>
            <Link
              to="/partner"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#0B2559]"
            >
              <Briefcase className="h-5 w-5 text-[#0B2559]" />
              <p className="mt-2 text-xs text-slate-500">Workspace</p>
              <p className="text-lg font-extrabold text-[#0B2559]">Open Partner CRM →</p>
            </Link>
            <Link
              to="/partner/icard"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#0B2559]"
            >
              <CreditCard className="h-5 w-5 text-[#F5B800]" />
              <p className="mt-2 text-xs text-slate-500">Official Identity</p>
              <p className="text-lg font-extrabold text-[#0B2559]">Download I-Card →</p>
            </Link>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              <p className="mt-2 text-xs text-slate-500">Territory</p>
              <p className="text-lg font-extrabold text-[#0B2559]">{form.districtName}</p>
            </div>
          </>
        ) : (
          <>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <MessageSquare className="h-5 w-5 text-[#0B2559]" />
              <p className="mt-2 text-xs text-slate-500">My Inquiries</p>
              <p className="text-2xl font-extrabold text-[#0B2559]">{inquiriesCount}</p>
            </div>
            <Link
              to="/customer"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#0B2559]"
            >
              <Heart className="h-5 w-5 text-rose-500" />
              <p className="mt-2 text-xs text-slate-500">Saved Favorites</p>
              <p className="text-lg font-extrabold text-[#0B2559]">View Shortlist →</p>
            </Link>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              <p className="mt-2 text-xs text-slate-500">Account Status</p>
              <p className="text-lg font-extrabold text-[#0B2559]">Verified</p>
            </div>
          </>
        )}
      </div>

      {/* Editable Details */}
      <form
        onSubmit={handleSave}
        className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 className="text-lg font-bold text-[#0B2559]">Account Details</h2>
        {savedMsg && (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            {savedMsg}
          </div>
        )}
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Full Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0B2559]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0B2559]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">State</label>
            <select
              value={form.stateName}
              onChange={(e) =>
                setForm({ ...form, stateName: e.target.value, districtName: '' })
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0B2559]"
            >
              <option value="">Select State</option>
              {Object.keys(INDIA_STATES_DISTRICTS).map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">District / City</label>
            <select
              value={form.districtName}
              onChange={(e) => {
                const nextDistrict = e.target.value;
                setForm({ ...form, districtName: nextDistrict });
                localStorage.setItem(
                  'propsarthi_customer_location',
                  JSON.stringify({ stateName: form.stateName, districtName: nextDistrict })
                );
              }}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0B2559]"
            >
              <option value="">Select District</option>
              {(INDIA_STATES_DISTRICTS[form.stateName] || []).map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="mt-5 rounded-xl bg-[#0B2559] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#15367A] disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>

      {/* Digital Partner I-Card (Exclusively inside Partner Profile) */}
      {isPartner && (
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div>
              <h2 className="text-lg font-extrabold text-[#0B2559]">Official Partner Digital I-Card</h2>
              <p className="text-xs text-slate-500">
                Download or print your verified PropSarthi identity card.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={downloading}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2559] px-4 py-2 text-xs font-bold text-white hover:bg-[#15367A] disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                {downloading ? 'Exporting...' : 'Download I-Card (PNG)'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5B800] px-4 py-2 text-xs font-bold text-[#0B2559] hover:bg-[#E0A800]"
              >
                <Printer className="h-4 w-4" />
                Print
              </button>
            </div>
          </div>

          <div className="flex justify-center">
            <div
              ref={cardRef}
              className="w-full max-w-sm overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl"
            >
              <div className="bg-gradient-to-br from-[#0B2559] to-[#15367A] px-6 pb-12 pt-5 text-white">
                <div className="flex items-center justify-between">
                  <img src={logoMark} alt="PropSarthi" className="h-7 w-auto object-contain" />
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                    <ShieldCheck className="h-3 w-3" />
                    VERIFIED
                  </span>
                </div>
              </div>
              <div className="-mt-10 flex flex-col items-center px-6 text-center">
                {photo ? (
                  <img
                    src={photo}
                    alt={form.name}
                    className="h-24 w-24 rounded-full border-4 border-[#F5B800] bg-white object-cover shadow-md"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#F5B800] bg-[#0B2559] text-3xl font-extrabold text-[#F5B800] shadow-md">
                    {(form.name || 'P')[0].toUpperCase()}
                  </div>
                )}
                <h3 className="mt-3 text-xl font-extrabold text-[#0B2559]">
                  {form.name || 'PropSarthi Partner'}
                </h3>
                <span className="mt-1 rounded-full bg-[#F5B800] px-3 py-0.5 text-xs font-bold text-[#0B2559]">
                  {roleBadge}
                </span>
                <p className="mt-1.5 text-xs font-bold text-slate-500">Partner ID: {uniqueId}</p>
              </div>
              <div className="mt-4 space-y-2 border-t border-slate-100 px-6 py-4 text-xs text-slate-600">
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-[#0B2559]" />
                  <span className="font-medium">+91 {form.mobileNo}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-[#0B2559]" />
                  <span className="truncate font-medium">{form.email || 'Not provided'}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-[#0B2559]" />
                  <span className="font-medium">
                    {form.districtName}, {form.stateName}
                  </span>
                </div>
              </div>
              <div className="bg-[#0B2559] px-6 py-3 text-center text-[10px] font-semibold tracking-wider text-[#F5B800]">
                OFFICIAL PROPSARTHI AUTHORIZED PARTNER
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
