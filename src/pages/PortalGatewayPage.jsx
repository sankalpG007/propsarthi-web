import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Briefcase,
  ShieldCheck,
  Users,
  ArrowRight,
  Sparkles,
  XCircle,
  CheckCircle2,
  Home,
  Building2,
  Smartphone,
  CreditCard,
  TrendingUp,
  MapPin,
  X,
} from 'lucide-react';
import logoMark from '../assets/propsarthi_logo_mark.png';

export default function PortalGatewayPage() {
  const navigate = useNavigate();
  const [showPartnerRoles, setShowPartnerRoles] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);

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
          <button
            type="button"
            onClick={() => setShowAboutModal(true)}
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-yellow-400/60 bg-[#0b1b3a]/80 px-5 py-2 text-sm font-semibold text-yellow-300 backdrop-blur-md transition-colors hover:bg-yellow-400 hover:text-[#0b1b3a]"
          >
            <Sparkles className="h-4 w-4" />
            About PropSarthi
          </button>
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

        {/* About PropSarthi Modal */}
        {showAboutModal && (
          <div
            onClick={() => setShowAboutModal(false)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setShowAboutModal(false);
            }}
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0b1b3a] p-6 text-white shadow-2xl sm:p-8"
            >
              <button
                type="button"
                onClick={() => setShowAboutModal(false)}
                aria-label="Close About PropSarthi"
                className="sticky top-0 float-right rounded-full border border-white/20 bg-[#0b1b3a]/90 p-2 text-slate-300 transition hover:border-yellow-400 hover:text-yellow-400"
              >
                <X className="h-5 w-5" />
              </button>
          {/* 1. Header & Elevator Pitch */}
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow-400/50 bg-[#0b1b3a]/80 px-4 py-1.5 text-xs font-semibold text-yellow-300 shadow-md backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              About PropSarthi
            </span>
            <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-4xl">
              Modernizing Real Estate <span className="text-yellow-400">Together</span>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
              Built by Mourya Group of Companies, PropSarthi is a unified digital real estate
              ecosystem connecting homebuyers, channel partners, and area admins in real time
              across web and mobile.
            </p>
          </div>

          {/* 2. Why PropSarthi Is Needed */}
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-red-400/30 bg-red-950/30 p-6 backdrop-blur-sm">
              <h3 className="text-base font-bold text-red-200">Traditional Real Estate</h3>
              <ul className="mt-3 space-y-2.5 text-sm text-red-100/90">
                {[
                  'Fake & outdated listings',
                  'Inquiries lost in WhatsApp chats',
                  'Zero district visibility',
                  'Hard-to-verify advisors',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-yellow-400/40 bg-[#0b1b3a]/80 p-6 shadow-xl backdrop-blur-sm">
              <h3 className="text-base font-bold text-yellow-400">The PropSarthi Way</h3>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-100">
                {[
                  'Verified listings with real photos & honest pricing',
                  'Built-in Smart CRM with instant routing',
                  'Live district dashboard',
                  'Official Digital I-Cards for partners',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-yellow-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 3. Who It's For */}
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                title: 'Homebuyers & Customers',
                icon: Home,
                desc: 'Browse verified flats, plots, villas, offices, shops, and warehouses filtered by State & City (Buy, Sell, Rent & Lease), inquire in one tap.',
              },
              {
                title: 'Channel Partners',
                icon: Users,
                desc: 'Manage routed leads with a built-in Hot / Warm / Cold CRM, log calls & site visits, add notes, and carry a verified Digital I-Card.',
              },
              {
                title: 'Area Admins',
                icon: ShieldCheck,
                desc: 'Manage district-level inventory in real time, approve partners, route inquiries, and track performance.',
              },
            ].map((role) => {
              const Icon = role.icon;
              return (
                <div
                  key={role.title}
                  className="rounded-2xl border border-white/15 bg-[#0b1b3a]/70 p-5 backdrop-blur-sm"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-400 text-[#0b1b3a]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3.5 text-base font-bold text-white">{role.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{role.desc}</p>
                </div>
              );
            })}
          </div>

          {/* 4. Unique Selling Points (6 Compact Cards) */}
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: 'Verified Listings Only',
                icon: ShieldCheck,
                desc: 'Real photos, upfront pricing, no outdated ads.',
              },
              {
                title: 'All-in-One Marketplace',
                icon: Building2,
                desc: 'Residential & commercial buy, sell, rent, and lease.',
              },
              {
                title: 'Dual App & Live Web Sync',
                icon: Smartphone,
                desc: 'PropSarthi & PropSarthi Partner apps synced with www.propsarthi.in.',
              },
              {
                title: 'Official Digital I-Card & Unique ID',
                icon: CreditCard,
                desc: 'Instant client trust on every site visit.',
              },
              {
                title: 'Built-In Smart Lead CRM',
                icon: TrendingUp,
                desc: 'Hot/Warm/Cold pipeline, call logs, and zero lost leads.',
              },
              {
                title: 'Pan-India State & City Coverage',
                icon: MapPin,
                desc: 'Switch locations anytime across India.',
              },
            ].map((usp) => {
              const Icon = usp.icon;
              return (
                <div
                  key={usp.title}
                  className="rounded-xl border border-white/15 bg-white/5 p-4 backdrop-blur-sm transition hover:border-yellow-400/40"
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0 text-yellow-400" />
                    <h4 className="text-sm font-bold text-white">{usp.title}</h4>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-300">{usp.desc}</p>
                </div>
              );
            })}
          </div>

          {/* 5. How It Works */}
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { num: '01', label: 'Register' },
              { num: '02', label: 'Explore' },
              { num: '03', label: 'Connect' },
              { num: '04', label: 'Close' },
            ].map((step) => (
              <div
                key={step.num}
                className="rounded-xl border border-white/15 bg-[#0b1b3a]/60 px-4 py-3 text-center"
              >
                <span className="text-xs font-extrabold text-yellow-400">{step.num}</span>
                <p className="mt-0.5 text-sm font-bold text-white">{step.label}</p>
              </div>
            ))}
          </div>

          {/* 6. Bottom CTA & Footer Note */}
          <div className="mt-10 rounded-2xl border border-white/15 bg-[#0b1b3a]/80 p-6 text-center backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleEnterCustomer}
                className="rounded-xl bg-yellow-400 px-6 py-2.5 text-sm font-bold text-[#0b1b3a] transition hover:bg-yellow-300"
              >
                Explore Properties
              </button>
              <button
                type="button"
                onClick={() => handleSelectPartnerRole('area_admin')}
                className="rounded-xl border border-white/25 bg-white/10 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-white/20"
              >
                Partner Portal
              </button>
            </div>
            <p className="mt-4 text-xs text-slate-300">
              Operated by PropSarthi India Private Limited — Mourya Group of Companies, Nagpur,
              Maharashtra.
            </p>
          </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
