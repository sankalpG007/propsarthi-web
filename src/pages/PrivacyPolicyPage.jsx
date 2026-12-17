import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2559] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B2559] text-[#F5B800]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#0B2559]">PropSarthi Privacy Policy</h1>
            <p className="text-xs text-slate-500">Last updated: December 2026</p>
          </div>
        </div>

        <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-600">
          <p>
            PropSarthi respects your privacy and is committed to protecting your personal
            information across our Customer, Channel Partner, and Area Admin portals.
          </p>
          <h2 className="text-base font-bold text-[#0B2559]">1. Information We Collect</h2>
          <p>
            We collect your name, mobile number, email address, and territory details (State and
            District) to verify your account via OTP, connect property inquiries with verified
            partners, and generate official Partner Digital I-Cards.
          </p>
          <h2 className="text-base font-bold text-[#0B2559]">2. How We Use Your Data</h2>
          <p>
            Your contact details are used strictly to facilitate property inquiries, site visits,
            and partner CRM workflows. We never sell your personal data to third-party marketers.
          </p>
          <h2 className="text-base font-bold text-[#0B2559]">3. Contact Us</h2>
          <p>
            For any privacy or account questions, please contact PropSarthi support through your
            Portal Profile.
          </p>
        </div>
      </div>
    </div>
  );
}
