import { useEffect, useState } from 'react';
import { Phone, ShieldCheck, Heart, MessageSquare, User, LogOut } from 'lucide-react';
import {
  sendCustomerOtp,
  verifyCustomerOtpAndLogin,
  getCustomerFavorites,
} from '../api/propsarthiApi';

export default function CustomerPortalPage() {
  const [customer, setCustomer] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('propsarthi_customer') || 'null');
    } catch {
      return null;
    }
  });
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeTab, setActiveTab] = useState('inquiries');
  const [favoriteIds, setFavoriteIds] = useState([]);

  const inquiries = (() => {
    try {
      return JSON.parse(localStorage.getItem('propsarthi_inquiries') || '[]');
    } catch {
      return [];
    }
  })();

  useEffect(() => {
    const cId = customer?.cId || customer?.id;
    if (cId) {
      getCustomerFavorites(String(cId))
        .then(setFavoriteIds)
        .catch(() => {});
    }
  }, [customer]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await sendCustomerOtp(phone.trim());
      if (res?.status === true || res?.success === true) {
        setOtpSent(true);
      } else {
        setErrorMsg(res?.message || 'Could not send OTP. Check mobile number.');
      }
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await verifyCustomerOtpAndLogin(phone.trim(), otp.trim());
      const ok = res?.status === true || res?.status === 'true' || res?.status === 1;
      if (ok && res?.data) {
        localStorage.setItem('propsarthi_customer', JSON.stringify(res.data));
        setCustomer(res.data);
      } else {
        setErrorMsg(res?.message || 'Invalid OTP. Please try again.');
      }
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('propsarthi_customer');
    setCustomer(null);
    setOtpSent(false);
    setOtp('');
  };

  if (!customer) {
    return (
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B2559] text-[#F5B800]">
            <Phone className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-[#0B2559]">Customer Portal</h1>
          <p className="mt-1 text-sm text-slate-500">
            Sign in with your +91 mobile number to view saved favorites and inquiry history.
          </p>

          {errorMsg && (
            <div className="mt-4 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
              {errorMsg}
            </div>
          )}

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="mt-6 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Mobile Number (+91)
                </label>
                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                  <span className="mr-2 text-sm font-bold text-[#0B2559]">+91</span>
                  <input
                    required
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 10-digit mobile number"
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading || phone.length < 10}
                className="w-full rounded-xl bg-[#0B2559] py-3 text-sm font-bold text-white transition hover:bg-[#15367A] disabled:opacity-60"
              >
                {loading ? 'Sending OTP...' : 'Send OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Enter 4-Digit OTP sent to +91 {phone}
                </label>
                <input
                  required
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="••••"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center text-lg font-bold tracking-widest outline-none focus:border-[#0B2559]"
                />
              </div>
              <button
                type="submit"
                disabled={loading || otp.length < 4}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5B800] py-3 text-sm font-bold text-[#0B2559] transition hover:bg-[#E0A800] disabled:opacity-60"
              >
                <ShieldCheck className="h-4 w-4" />
                {loading ? 'Verifying...' : 'Verify & Login'}
              </button>
              <button
                type="button"
                onClick={() => setOtpSent(false)}
                className="w-full text-center text-xs font-semibold text-slate-500 hover:text-[#0B2559]"
              >
                Change mobile number
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#0B2559] p-6 text-white shadow-md">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5B800] text-xl font-extrabold text-[#0B2559]">
            {(customer.name || customer.customerName || 'U')[0].toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-bold">
              {customer.name || customer.customerName || 'PropSarthi Customer'}
            </h1>
            <p className="text-xs text-slate-300">
              +91 {customer.mobileNo || customer.phone || phone}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>

      <div className="mt-6 flex gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'inquiries', label: 'My Inquiries', icon: MessageSquare },
          { id: 'favorites', label: 'Saved Favorites', icon: Heart },
          { id: 'profile', label: 'Profile Details', icon: User },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === id
                ? 'bg-[#0B2559] text-white'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {activeTab === 'inquiries' && (
          <div className="space-y-3">
            {inquiries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                No inquiries submitted yet. Browse properties and click &ldquo;Inquire Now&rdquo;.
              </div>
            ) : (
              inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="flex flex-col justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="font-bold text-[#0B2559]">{inq.propertyTitle}</h3>
                    <p className="text-xs text-slate-500">{inq.location}</p>
                    <p className="mt-1 text-xs text-slate-600">{inq.message}</p>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className="text-sm font-extrabold text-[#0B2559]">{inq.price}</span>
                    <p className="text-[11px] text-slate-400">
                      {new Date(inq.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'favorites' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-bold text-[#0B2559]">
              Saved Property IDs ({favoriteIds.length})
            </h3>
            {favoriteIds.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">
                You haven&apos;t saved any favorite properties yet.
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {favoriteIds.map((id) => (
                  <span
                    key={id}
                    className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#0B2559]"
                  >
                    Property #{id}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-bold text-[#0B2559]">Customer Profile</h3>
            <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-400">Customer ID</dt>
                <dd className="font-semibold text-slate-800">
                  {customer.cId || customer.id || 'N/A'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Mobile</dt>
                <dd className="font-semibold text-slate-800">
                  +91 {customer.mobileNo || customer.phone || phone}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Email</dt>
                <dd className="font-semibold text-slate-800">{customer.email || 'Not set'}</dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
