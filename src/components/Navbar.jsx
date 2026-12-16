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
} from 'lucide-react';
import logoMark from '../assets/propsarthi_logo_mark.png';

function detectPortal(pathname) {
  if (pathname.startsWith('/area-admin')) return 'area_admin';
  if (pathname.startsWith('/channel-partner')) return 'channel_partner';
  if (pathname.startsWith('/customer')) return 'customer';
  return localStorage.getItem('propsarthi_active_portal') || 'customer';
}

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // Hide navbar on the initial Portal Gateway screen
  if (pathname === '/') return null;

  const portal = detectPortal(pathname);

  const tabsByPortal = {
    customer: [
      { to: '/customer/home', label: 'Home', icon: Home },
      { to: '/customer/activity', label: 'Activity', icon: Activity },
      { to: '/customer/favorites', label: 'Favorites', icon: Heart },
      { to: '/customer/profile', label: 'Profile', icon: User },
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

  const handleSwitchPortal = () => {
    localStorage.removeItem('propsarthi_active_portal');
    localStorage.removeItem('propsarthi_customer');
    localStorage.removeItem('propsarthi_partner');
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B2559] text-white shadow-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-6 lg:px-8">
        <Link to={navItems[0].to} className="flex items-center gap-2">
          <img src={logoMark} alt="PropSarthi" className="h-8 w-auto object-contain" />
        </Link>

        <nav className="flex items-center gap-1 overflow-x-auto">
          {navItems.map(({ to, label, icon: Icon }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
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
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-white/20"
          title="Switch Portal"
        >
          <ArrowLeftRight className="h-3.5 w-3.5 text-[#F5B800]" />
          <span className="hidden sm:inline">Switch Portal</span>
        </button>
      </div>
    </header>
  );
}
