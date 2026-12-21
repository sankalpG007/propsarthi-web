import { Link } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  Home,
  Users,
  ShieldCheck,
  Building2,
  Smartphone,
  CreditCard,
  TrendingUp,
  MapPin,
  ArrowRight,
} from 'lucide-react';

const TRADITIONAL_PAIN_POINTS = [
  'Fake, duplicate & outdated property listings',
  'Inquiries lost in scattered WhatsApp chats',
  'Zero visibility for regional & district admins',
  'Hard-to-verify advisors & middlemen',
];

const PROPSARTHI_SOLUTIONS = [
  'Verified properties with real photos & upfront pricing',
  'Built-in Smart CRM with instant lead routing',
  'Live district-level dashboard & inventory control',
  'Verified advisors with official Digital I-Cards',
];

const ECOSYSTEM_ROLES = [
  {
    title: 'For Homebuyers & Customers',
    icon: Home,
    description:
      'Filter by State & City to browse verified flats, plots, villas, offices, shops, and warehouses (Buy, Sell, Rent & Lease), inquire in one tap, and track activity.',
  },
  {
    title: 'For Channel Partners',
    icon: Users,
    description:
      'Receive routed leads instantly, manage pipelines with a built-in Hot / Warm / Cold CRM, log calls & site visits, add follow-up notes, and carry a verified Digital I-Card.',
  },
  {
    title: 'For Area Admins',
    icon: ShieldCheck,
    description:
      'Manage district-level property inventory (add, edit, remove in real time), approve partners, route inquiries, and monitor live performance across any city.',
  },
];

const USPS = [
  {
    title: 'Verified Listings Only',
    icon: ShieldCheck,
    description: 'Real photos, honest pricing, and trusted advisors—no outdated ads.',
  },
  {
    title: 'All-in-One Marketplace',
    icon: Building2,
    description:
      'Residential & commercial properties for buy, sell, rent, and lease on one platform.',
  },
  {
    title: 'Live Web & Dual App Sync',
    icon: Smartphone,
    description:
      'Dedicated Android apps (PropSarthi & PropSarthi Partner) synced in real time with www.propsarthi.in.',
  },
  {
    title: 'Official Digital I-Card & Unique ID',
    icon: CreditCard,
    description:
      'Unique tracking code and downloadable digital ID for instant client trust on site visits.',
  },
  {
    title: 'Built-In Smart Lead CRM',
    icon: TrendingUp,
    description:
      'Hot, Warm & Cold lead tracking with follow-up notes, call logs, and zero lost inquiries.',
  },
  {
    title: 'Pan-India State & City Coverage',
    icon: MapPin,
    description:
      'Switch between states and districts anytime to explore and manage properties anywhere in India.',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Register',
    description: 'Quick OTP signup on web or app',
  },
  {
    num: '02',
    title: 'Explore',
    description: 'Browse verified properties filtered by State & City',
  },
  {
    num: '03',
    title: 'Connect',
    description: 'Inquiries route instantly to verified Area Admins & Channel Partners',
  },
  {
    num: '04',
    title: 'Close',
    description: 'Smooth site visits, transparent tracking, and faster closures',
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-[#0b1b3a] py-16 text-white sm:py-24">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(250,204,21,0.14),transparent_50%)]" />
        <div className="relative mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow-400/50 bg-[#0b1b3a]/80 px-4 py-1.5 text-xs font-semibold text-yellow-300 shadow-md backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" />
            About PropSarthi
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Modernizing Real Estate{' '}
            <span className="text-yellow-400">Together</span>
          </h1>
          <p className="mx-auto mt-4 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
            Built by Mourya Group of Companies, PropSarthi is a unified digital real estate
            ecosystem connecting homebuyers, channel partners, and area admins in real time across
            web and mobile.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/customer/home"
              className="inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-6 py-3 text-sm font-bold text-[#0b1b3a] shadow-lg transition hover:bg-yellow-300"
            >
              Explore Properties
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/auth?portal=partner"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              Partner With Us
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Why PropSarthi Is Needed (Problem vs. Solution) */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold text-[#0b1b3a] sm:text-3xl">
            Why PropSarthi Is Needed
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Replacing fragmented, opaque property dealing with a transparent, real-time ecosystem.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Traditional */}
          <div className="rounded-2xl border border-red-200 bg-red-50/60 p-6 shadow-sm">
            <h3 className="text-lg font-bold text-red-900">Traditional Real Estate</h3>
            <ul className="mt-4 space-y-3">
              {TRADITIONAL_PAIN_POINTS.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-red-800">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* The PropSarthi Way */}
          <div className="rounded-2xl border border-[#0b1b3a]/20 bg-[#0b1b3a] p-6 text-white shadow-lg">
            <h3 className="text-lg font-bold text-yellow-400">The PropSarthi Way</h3>
            <ul className="mt-4 space-y-3">
              {PROPSARTHI_SOLUTIONS.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-slate-100">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-yellow-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 3. What PropSarthi Does (Dual Ecosystem Overview) */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-extrabold text-[#0b1b3a] sm:text-3xl">
              What PropSarthi Does
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              One connected platform built for every stakeholder in the property journey.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {ECOSYSTEM_ROLES.map((role) => {
              const Icon = role.icon;
              return (
                <div
                  key={role.title}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-6 transition hover:border-[#0b1b3a]/30 hover:shadow-md"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0b1b3a] text-yellow-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#0b1b3a]">{role.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{role.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Our Unique Selling Points (6 Feature Cards Grid) */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold text-[#0b1b3a] sm:text-3xl">
            Our Unique Selling Points
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Designed for trust, speed, and pan-India scale.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {USPS.map((usp) => {
            const Icon = usp.icon;
            return (
              <div
                key={usp.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-yellow-400 hover:shadow-md"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-400/20 text-[#0b1b3a]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#0b1b3a]">{usp.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{usp.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. How It Works (4-Step Horizontal Flow) */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-extrabold text-[#0b1b3a] sm:text-3xl">How It Works</h2>
            <p className="mt-2 text-sm text-slate-600">
              From discovery to closure in four simple steps.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <div
                key={s.num}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
              >
                <span className="inline-block rounded-lg bg-[#0b1b3a] px-2.5 py-1 text-xs font-extrabold text-yellow-400">
                  {s.num}
                </span>
                <h3 className="mt-3 text-base font-bold text-[#0b1b3a]">{s.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Bottom CTA & Company Backing Footer Banner */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#0b1b3a] px-6 py-12 text-center text-white shadow-xl sm:px-12">
          <h2 className="text-2xl font-extrabold sm:text-3xl">
            Ready to Find Your Next Property or Grow Your Partner Network?
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-300">
            Operated by PropSarthi India Private Limited — Mourya Group of Companies, Nagpur,
            Maharashtra.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/customer/home"
              className="rounded-xl bg-yellow-400 px-6 py-3 text-sm font-bold text-[#0b1b3a] transition hover:bg-yellow-300"
            >
              Browse Properties
            </Link>
            <Link
              to="/auth?portal=partner"
              className="rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/20"
            >
              Switch to Partner Portal
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
