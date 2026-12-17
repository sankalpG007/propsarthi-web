import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Briefcase, ShieldCheck, Users, ArrowRight } from 'lucide-react';
import logoMark from '../assets/propsarthi_logo_mark.png';

export default function PortalGatewayPage() {
  const navigate = useNavigate();
  const [showPartnerRoles, setShowPartnerRoles] = useState(false);

  useEffect(() => {
    try {
      const partner = JSON.parse(localStorage.getItem('propsarthi_partner') || 'null');
      if (partner) {
        navigate(
          partner.role === 'channel_partner' ? '/channel-partner/home' : '/area-admin/home',
          { replace: true }
        );
        return;
      }
      const customer = JSON.parse(localStorage.getItem('propsarthi_customer') || 'null');
      if (customer) {
        navigate('/customer/home', { replace: true });
      }
    } catch {
      // ignore
    }
  }, [navigate]);

  const handleEnterCustomer = () => {
    localStorage.setItem('propsarthi_active_portal', 'customer');
    navigate('/customer/home');
  };

  const handleSelectPartnerRole = (role) => {
    localStorage.setItem('propsarthi_active_portal', role);
    navigate(`/auth?portal=partner&role=${role}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B2559] via-[#0F2F70] to-[#15367A] px-4 py-12 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <div className="rounded-2xl bg-[#0B2559] px-6 py-3 shadow-lg ring-1 ring-white/15">
            <img src={logoMark} alt="PropSarthi" className="h-10 w-auto object-contain" />
          </div>
          <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Welcome to <span className="text-[#F5B800]">PropSarthi</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm text-slate-200 sm:text-base">
            Choose your workspace to continue. Browse RERA-verified properties or manage your
            real estate partner pipeline.
          </p>
        </div>

        {/* Two Portal Cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Customer Card */}
          <button
            type="button"
            onClick={handleEnterCustomer}
            className="group flex flex-col justify-between rounded-3xl border border-white/15 bg-white p-7 text-left text-slate-900 shadow-2xl transition-all hover:-translate-y-1 hover:ring-4 hover:ring-[#F5B800]/60"
          >
            <div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0B2559] text-[#F5B800]">
                <User className="h-7 w-7" />
              </div>
              <h2 className="mt-5 text-2xl font-extrabold text-[#0B2559]">Customer</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Browse RERA-verified homes, plots &amp; commercial properties uploaded by PropSarthi
                partners, post inquiries, and track your activity.
              </p>
            </div>
            <div className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#0B2559] group-hover:text-[#15367A]">
              Enter Customer Portal
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>

          {/* Partner Card */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => {
              if (!showPartnerRoles) setShowPartnerRoles(true);
            }}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && !showPartnerRoles) {
                e.preventDefault();
                setShowPartnerRoles(true);
              }
            }}
            className={`flex flex-col justify-between rounded-3xl border border-white/15 bg-white p-7 text-left text-slate-900 shadow-2xl transition-all ${
              !showPartnerRoles
                ? 'cursor-pointer hover:-translate-y-1 hover:ring-4 hover:ring-[#F5B800]/60'
                : ''
            }`}
          >
            <div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5B800] text-[#0B2559]">
                <Briefcase className="h-7 w-7" />
              </div>
              <h2 className="mt-5 text-2xl font-extrabold text-[#0B2559]">Partner</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Real estate partner workspace for Area Admins and Channel Partners.
              </p>
            </div>

            {!showPartnerRoles ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowPartnerRoles(true);
                }}
                className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#0B2559] hover:text-[#15367A]"
              >
                Select Partner Role
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => handleSelectPartnerRole('area_admin')}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left transition hover:border-[#0B2559] hover:bg-[#0B2559] hover:text-white"
                >
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="h-5 w-5 text-[#F5B800]" />
                    <div>
                      <p className="text-sm font-bold">a. Area Admin</p>
                      <p className="text-[11px] opacity-75">
                        Territory, approvals &amp; lead assignment
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectPartnerRole('channel_partner')}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left transition hover:border-[#0B2559] hover:bg-[#0B2559] hover:text-white"
                >
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-[#F5B800]" />
                    <div>
                      <p className="text-sm font-bold">b. Channel Partner</p>
                      <p className="text-[11px] opacity-75">
                        Field CRM, lead pipeline &amp; catalog
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
