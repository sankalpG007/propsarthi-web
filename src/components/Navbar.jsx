import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Activity,
  Heart,
  User,
  Users,
  ClipboardList,
  Building2,
  ArrowLeftRight,
  Menu,
  X,
} from 'lucide-react';
import logoMark from '../assets/propsarthi_logo_mark.png';

function detectPortal(pathname) {
  if (pathname.startsWith('/area-admin')) return 'area_admin';
  if (pathname.startsWith('/channel-partner')) return 'channel_partner';
  if (pathname.startsWith('/customer')) return 'customer';
  return localStorage.getItem('propsarthi_active_portal') || 'customer';
}

function getProfileInitials(portal) {
  try {
    const key = portal === 'customer' ? 'propsarthi_customer' : 'propsarthi_partner';
    const user = JSON.parse(localStorage.getItem(key) || 'null');
    const name = user?.name || user?.fullName || user?.customerName || '';
    return name ? name[0].toUpperCase() : 'U';
  } catch {
    return 'U';
  }
}

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname === '/') return null;

  const portal = detectPortal(pathname);
  const roleLabel =
    portal === 'area_admin'
      ? 'Area Admin'
      : portal === 'channel_partner'
        ? 'Channel Partner'
        : 'Customer';

  const tabsByPortal = {
    customer: [
      { to: '/customer/home', label: 'Home', icon: Home },
      { to: '/customer/activity', label: 'Activity', icon: Activity },
      { to: '/customer/favorites', label: 'Favorites', icon: Heart },
      { to: '/customer/profile', label: 'Profile', icon: User },
      { to: '/about', label: 'About', icon: Building2 },
    ],
    area_admin: [
      { to: '/area-admin/home', label: 'Home', icon: Home },
      { to: '/area-admin/leads', label: 'Leads', icon: Users },
      { to: '/area-admin/listing', label: 'Listing', icon: ClipboardList },
      { to: '/area-admin/properties', label: 'Properties', icon: Building2 },
      { to: '/area-admin/profile', label: 'Profile', icon: User },
    ],
    channel_partner: [
      { to: '/channel-partner/home', label: 'Home', icon: Home },
      { to: '/channel-partner/leads', label: 'Leads', icon: Users },
      { to: '/channel-partner/properties', label: 'Properties', icon: Building2 },
      { to: '/channel-partner/profile', label: 'Profile', icon: User },
    ],
  };

  const navItems = tabsByPortal[portal] || tabsByPortal.customer;
  const profilePath = navItems[navItems.length - 1].to;

  const handleSwitchPortal = () => {
    setMobileOpen(false);
    localStorage.removeItem('propsarthi_active_portal');
    localStorage.removeItem('propsarthi_customer');
    localStorage.removeItem('propsarthi_partner');
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B2559] text-white shadow-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Logo + Mobile Role Badge */}
        <Link to={navItems[0].to} className="flex items-center gap-2.5">
          <img src={logoMark} alt="PropSarthi" className="h-8 w-auto object-contain" />
          <span className="rounded-full bg-[#F5B800] px-2 py-0.5 text-[10px] font-bold text-[#0B2559] md:hidden">
            {roleLabel}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map(({ to, label, icon: Icon }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#F5B800] text-[#0B2559]'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right: Desktop Switch Portal / Mobile Avatar + Menu Toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSwitchPortal}
            className="hidden items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-white/20 md:inline-flex"
            title="Switch Portal"
          >
            <ArrowLeftRight className="h-3.5 w-3.5 text-[#F5B800]" />
            <span>Switch Portal</span>
          </button>

          <Link
            to={profilePath}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5B800] text-xs font-extrabold text-[#0B2559] md:hidden"
            aria-label="Profile"
          >
            {getProfileInitials(portal)}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0B2559] px-4 pb-4 pt-2 md:hidden">
          <nav className="space-y-1">
            {navItems.map(({ to, label, icon: Icon }) => {
              const active = pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-[#F5B800] text-[#0B2559]'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={handleSwitchPortal}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 py-2.5 text-xs font-semibold text-white hover:bg-white/20"
          >
            <ArrowLeftRight className="h-3.5 w-3.5 text-[#F5B800]" />
            Switch Portal
          </button>
        </div>
      )}
    </header>
  );
}
