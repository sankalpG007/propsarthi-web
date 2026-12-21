import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { User, Briefcase, Phone, ShieldCheck, CheckCircle2 } from 'lucide-react';
import logoMark from '../assets/propsarthi_logo_mark.png';
import {
  sendCustomerOtp,
  verifyCustomerOtpAndLogin,
  registerCustomer,
  sendPartnerOtp,
  verifyPartnerOtpAndLogin,
  registerPartner,
} from '../api/propsarthiApi';
import { INDIA_STATES_DISTRICTS } from '../data/indiaStatesDistricts';

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialPortal = searchParams.get('portal') === 'partner' ? 'partner' : 'customer';
  const initialRole =
    searchParams.get('role') === 'channel_partner' ? 'channel_partner' : 'area_admin';
  const [portal, setPortal] = useState(initialPortal); // 'customer' | 'partner'
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [partnerRole, setPartnerRole] = useState(initialRole); // 'area_admin' | 'channel_partner'

  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [regForm, setRegForm] = useState({
    name: '',
    mobileNo: '',
    email: '',
    stateName: 'Maharashtra',
    districtName: 'Pune',
    city: 'Pune',
    agencyName: '',
    reraNumber: '',
    pinCode: '',
  });

  const districts = INDIA_STATES_DISTRICTS[regForm.stateName] || [];

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      if (portal === 'customer') {
        const res = await sendCustomerOtp(phone.trim());
        if (res?.status === true || res?.success === true) {
          setOtpSent(true);
          setSuccessMsg('OTP sent to your +91 mobile number.');
        } else {
          setErrorMsg(res?.message || 'Could not send OTP.');
        }
      } else {
        await sendPartnerOtp(phone.trim(), partnerRole);
        setOtpSent(true);
        setSuccessMsg('Partner OTP sent to your mobile number.');
      }
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      if (portal === 'customer') {
        const res = await verifyCustomerOtpAndLogin(phone.trim(), otp.trim());
        const ok = res?.status === true || res?.status === 'true' || res?.status === 1;
        if (ok && res?.data) {
          localStorage.setItem('propsarthi_customer', JSON.stringify(res.data));
          localStorage.setItem('propsarthi_active_portal', 'customer');
          navigate('/customer/home');
        } else {
          setErrorMsg(res?.message || 'Invalid OTP.');
        }
      } else {
        const res = await verifyPartnerOtpAndLogin(phone.trim(), otp.trim(), partnerRole);
        const ok = res?.status === true || res?.status === 'true' || res?.status === 1;
        if (ok && res?.data) {
          const d = res.data;
          const resolvedAmId = d.amId || d.areaAdminId || d.adminId || '';
          const resolvedCpId = d.cpid || d.cpId || d.agentId || '';
          const locationKey =
            partnerRole === 'channel_partner' && resolvedCpId
              ? `propsarthi_cp_location_${resolvedCpId}`
              : '';
          let savedLocation = null;
          if (locationKey) {
            try {
              savedLocation = JSON.parse(localStorage.getItem(locationKey) || 'null');
            } catch {
              savedLocation = null;
            }
          }
          const resolvedState =
            savedLocation?.stateName || d.stateName || d.state || '';
          const resolvedDistrict =
            savedLocation?.districtName || d.districtName || d.district || d.city || '';

          const normalizedPartner = {
            ...d,
            role: partnerRole,
            areaAdminId: resolvedAmId,
            amId: resolvedAmId,
            cpid: resolvedCpId,
            cpId: resolvedCpId,
            uniqueId: d.uniqueId || d.partnerCode || d.cpCode || resolvedAmId || resolvedCpId || '',
            name: d.name || d.fullName || d.adminName || 'PropSarthi Partner',
            mobileNo: d.mobileNo || d.mobile || d.phone || phone.trim(),
            email: d.email || '',
            stateName: resolvedState,
            state: resolvedState,
            districtName: resolvedDistrict,
            district: resolvedDistrict,
            city: resolvedDistrict,
          };
          localStorage.setItem(
            partnerRole === 'channel_partner'
              ? 'propsarthi_channel_partner'
              : 'propsarthi_area_admin',
            JSON.stringify(normalizedPartner)
          );
          localStorage.setItem('propsarthi_partner', JSON.stringify(normalizedPartner));
          localStorage.setItem('propsarthi_active_portal', partnerRole);
          navigate(
            partnerRole === 'channel_partner' ? '/channel-partner/home' : '/area-admin/home'
          );
        } else {
          setErrorMsg(res?.message || 'Invalid Partner OTP.');
        }
      }
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      if (portal === 'customer') {
        const res = await registerCustomer({
          name: regForm.name.trim(),
          adrs: regForm.city.trim(),
          email: regForm.email.trim(),
          mobile: regForm.mobileNo.trim(),
        });
        setSuccessMsg(res?.message || 'Customer registered! You can now sign in with OTP.');
        setPhone(regForm.mobileNo);
        setMode('login');
      } else {
        const baseFields = {
          name: regForm.name.trim(),
          email: regForm.email.trim(),
          mobile: regForm.mobileNo.trim(),
          mobileAlt: regForm.mobileNo.trim(),
          password: regForm.mobileNo.trim(),
          area: (regForm.agencyName || regForm.districtName || '').trim(),
          stateName: regForm.stateName || '',
          districtName: regForm.districtName || '',
          industryFocus: 'Real Estate',
          propertyFocus: 'Residential',
        };
        const partnerPayload =
          partnerRole === 'channel_partner'
            ? { ...baseFields, subArea: regForm.pinCode || regForm.districtName }
            : baseFields;

        const res = await registerPartner(partnerPayload, partnerRole);
        localStorage.removeItem('propsarthi_profile_photo');
        setSuccessMsg(res?.message || 'Partner registration submitted! Sign in with OTP.');
        setPhone(regForm.mobileNo);
        setMode('login');
      }
    } catch (err) {
      console.error('Registration error:', err?.response?.status, err?.response?.data);
      const data = err?.response?.data;
      const backendMsg =
        data?.message ||
        data?.error ||
        (typeof data === 'string' && data.trim() ? data : '') ||
        (data && typeof data === 'object' ? JSON.stringify(data) : '') ||
        err?.message;
      setErrorMsg(backendMsg || 'Registration failed. Please check details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <div className="mb-5 flex justify-center">
          <div className="rounded-xl bg-[#0B2559] px-5 py-2.5 shadow-sm">
            <img src={logoMark} alt="PropSarthi" className="h-8 w-auto object-contain" />
          </div>
        </div>
        {/* Portal Switcher */}
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1.5">
          <button
            type="button"
            onClick={() => {
              setPortal('customer');
              setOtpSent(false);
              setErrorMsg('');
            }}
            className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition ${
              portal === 'customer'
                ? 'bg-[#0B2559] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#0B2559]'
            }`}
          >
            <User className="h-4 w-4" />
            Customer Portal
          </button>
          <button
            type="button"
            onClick={() => {
              setPortal('partner');
              setOtpSent(false);
              setErrorMsg('');
            }}
            className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition ${
              portal === 'partner'
                ? 'bg-[#0B2559] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#0B2559]'
            }`}
          >
            <Briefcase className="h-4 w-4" />
            Partner Portal
          </button>
        </div>

        {/* Partner Role Toggle */}
        {portal === 'partner' && (
          <div className="mt-4 flex items-center justify-center gap-3">
            {[
              { id: 'area_admin', label: 'Area Admin' },
              { id: 'channel_partner', label: 'Channel Partner (CP)' },
            ].map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setPartnerRole(r.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  partnerRole === r.id
                    ? 'bg-[#F5B800] text-[#0B2559]'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        )}

        {/* Login / Register Tabs */}
        <div className="mt-6 flex border-b border-slate-200">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 pb-3 text-sm font-bold transition ${
              mode === 'login'
                ? 'border-b-2 border-[#0B2559] text-[#0B2559]'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            OTP Login
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`flex-1 pb-3 text-sm font-bold transition ${
              mode === 'register'
                ? 'border-b-2 border-[#0B2559] text-[#0B2559]'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            New Registration
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {successMsg}
          </div>
        )}

        {mode === 'login' ? (
          !otpSent ? (
            <form onSubmit={handleSendOtp} className="mt-6 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Mobile Number (+91)
                </label>
                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                  <Phone className="mr-2 h-4 w-4 text-[#0B2559]" />
                  <span className="mr-2 text-sm font-bold text-[#0B2559]">+91</span>
                  <input
                    required
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="10-digit mobile number"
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
                  Enter OTP sent to +91 {phone}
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
                {loading ? 'Verifying...' : 'Verify & Sign In'}
              </button>
              <button
                type="button"
                onClick={() => setOtpSent(false)}
                className="w-full text-center text-xs font-semibold text-slate-500 hover:text-[#0B2559]"
              >
                Change mobile number
              </button>
            </form>
          )
        ) : (
          <form onSubmit={handleRegister} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600">Full Name</label>
              <input
                required
                type="text"
                value={regForm.name}
                onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0B2559]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Mobile (+91)</label>
              <input
                required
                type="tel"
                maxLength={10}
                value={regForm.mobileNo}
                onChange={(e) =>
                  setRegForm({ ...regForm, mobileNo: e.target.value.replace(/\D/g, '') })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0B2559]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Email</label>
              <input
                required
                type="email"
                value={regForm.email}
                onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0B2559]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">State</label>
              <select
                required
                value={regForm.stateName}
                onChange={(e) =>
                  setRegForm({
                    ...regForm,
                    stateName: e.target.value,
                    districtName: '',
                  })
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
              <label className="mb-1 block text-xs font-semibold text-slate-600">District</label>
              <select
                required
                value={regForm.districtName}
                onChange={(e) => setRegForm({ ...regForm, districtName: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0B2559]"
              >
                <option value="">Select District</option>
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {portal === 'customer' ? (
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-600">City</label>
                <input
                  required
                  type="text"
                  value={regForm.city}
                  onChange={(e) => setRegForm({ ...regForm, city: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0B2559]"
                />
              </div>
            ) : (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Agency / Firm Name
                  </label>
                  <input
                    type="text"
                    value={regForm.agencyName}
                    onChange={(e) => setRegForm({ ...regForm, agencyName: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0B2559]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    RERA Number / Pin Code
                  </label>
                  <input
                    type="text"
                    value={regForm.reraNumber || regForm.pinCode}
                    onChange={(e) =>
                      setRegForm({ ...regForm, reraNumber: e.target.value, pinCode: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0B2559]"
                  />
                </div>
              </>
            )}

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#0B2559] py-3 text-sm font-bold text-white transition hover:bg-[#15367A] disabled:opacity-60"
              >
                {loading
                  ? 'Registering...'
                  : `Register as ${
                      portal === 'customer'
                        ? 'Customer'
                        : partnerRole === 'channel_partner'
                          ? 'Channel Partner'
                          : 'Area Admin'
                    }`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
