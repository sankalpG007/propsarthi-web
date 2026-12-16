import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { toPng } from 'html-to-image';
import { Building2, Download, Printer, ShieldCheck, Phone, Mail, MapPin } from 'lucide-react';

export default function PartnerICardPage() {
  const cardRef = useRef(null);
  const [downloading, setDownloading] = useState(false);

  const partner = (() => {
    try {
      return JSON.parse(localStorage.getItem('propsarthi_partner') || 'null');
    } catch {
      return null;
    }
  })();

  const photo = localStorage.getItem('propsarthi_profile_photo') || partner?.photo || '';

  if (!partner) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-[#0B2559]">Partner Login Required</h2>
        <p className="mt-1 text-sm text-slate-500">
          Sign in to the Partner Portal to generate and download your official PropSarthi I-Card.
        </p>
        <Link
          to="/auth?portal=partner"
          className="mt-5 inline-block rounded-xl bg-[#0B2559] px-6 py-2.5 text-sm font-bold text-white"
        >
          Partner Login
        </Link>
      </div>
    );
  }

  const fullName = partner.name || partner.fullName || 'PropSarthi Partner';
  const roleLabel = partner.role === 'channel_partner' ? 'Channel Partner' : 'Area Admin';
  const partnerId = partner.uniqueId || partner.amId || partner.cpId || partner.id || 'PS-PARTNER';
  const phone = partner.mobileNo || partner.phone || 'Not provided';
  const email = partner.email || 'Not provided';
  const territory = [partner.districtName, partner.stateName].filter(Boolean).join(', ') || 'India';

  const handleDownloadPng = async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
      });
      const link = document.createElement('a');
      link.download = `PropSarthi-ICard-${partnerId}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      alert('Could not export image due to browser CORS restrictions. Try Print / Save PDF.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B2559]">Digital Partner I-Card</h1>
          <p className="text-xs text-slate-500">
            Official PropSarthi Identity Card for {roleLabel}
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
            {downloading ? 'Exporting...' : 'Download PNG'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5B800] px-4 py-2 text-xs font-bold text-[#0B2559] hover:bg-[#E0A800]"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Executive Vertical Identity Card */}
      <div className="flex justify-center">
        <div
          ref={cardRef}
          className="w-full max-w-sm overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
        >
          {/* Top Navy Header */}
          <div className="bg-gradient-to-br from-[#0B2559] to-[#15367A] px-6 pb-12 pt-6 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5B800] text-[#0B2559]">
                  <Building2 className="h-5 w-5" />
                </div>
                <span className="text-lg font-extrabold">
                  Prop<span className="text-[#F5B800]">Sarthi</span>
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                <ShieldCheck className="h-3 w-3" />
                VERIFIED
              </span>
            </div>
          </div>

          {/* Avatar Overlap */}
          <div className="-mt-10 flex flex-col items-center px-6 text-center">
            {photo ? (
              <img
                src={photo}
                alt={fullName}
                className="h-24 w-24 rounded-full border-4 border-[#F5B800] bg-white object-cover shadow-md"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#F5B800] bg-[#0B2559] text-3xl font-extrabold text-[#F5B800] shadow-md">
                {fullName[0]?.toUpperCase() || 'P'}
              </div>
            )}

            <h2 className="mt-3 text-xl font-extrabold text-[#0B2559]">{fullName}</h2>
            <span className="mt-1 rounded-full bg-[#F5B800] px-3 py-0.5 text-xs font-bold text-[#0B2559]">
              {roleLabel}
            </span>
            <p className="mt-1.5 text-xs font-semibold text-slate-400">ID: {partnerId}</p>
          </div>

          {/* Details */}
          <div className="mt-5 space-y-2.5 border-t border-slate-100 px-6 py-5 text-xs text-slate-600">
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-[#0B2559]" />
              <span className="font-medium">+91 {phone}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-[#0B2559]" />
              <span className="truncate font-medium">{email}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-[#0B2559]" />
              <span className="font-medium">{territory}</span>
            </div>
          </div>

          {/* Bottom Gold Strip */}
          <div className="bg-[#0B2559] px-6 py-3 text-center text-[10px] font-semibold tracking-wider text-[#F5B800]">
            OFFICIAL PROPSARTHI AUTHORIZED PARTNER
          </div>
        </div>
      </div>
    </div>
  );
}
