import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import IntroSplash from './components/IntroSplash';
import Navbar from './components/Navbar';
import PortalGatewayPage from './pages/PortalGatewayPage';
import HomePage from './pages/HomePage';
import PropertyDetailPage from './pages/PropertyDetailPage';
import CustomerActivityPage from './pages/CustomerActivityPage';
import CustomerFavoritesPage from './pages/CustomerFavoritesPage';
import PartnerDashboardPage from './pages/PartnerDashboardPage';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import AboutPage from './pages/AboutPage';

export default function App() {
  return (
    <IntroSplash>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-50 text-slate-900">
        <Navbar />
        <Routes>
          <Route path="/" element={<PortalGatewayPage />} />
          <Route path="/auth" element={<AuthPage />} />

          {/* Customer Portal (4 tabs: Home, Activity, Favorites, Profile) */}
          <Route path="/customer/home" element={<HomePage />} />
          <Route path="/customer/activity" element={<CustomerActivityPage />} />
          <Route path="/customer/favorites" element={<CustomerFavoritesPage />} />
          <Route path="/customer/profile" element={<ProfilePage />} />
          <Route path="/property/:id" element={<PropertyDetailPage />} />

          {/* Partner - Area Admin (5 tabs: Home, Leads, Listing, Properties, Profile) */}
          <Route path="/area-admin" element={<Navigate to="/area-admin/home" replace />} />
          <Route path="/area-admin/" element={<Navigate to="/area-admin/home" replace />} />
          <Route path="/area-admin/home" element={<PartnerDashboardPage forcedRole="area_admin" />} />
          <Route path="/area-admin/leads" element={<PartnerDashboardPage forcedRole="area_admin" />} />
          <Route path="/area-admin/listing" element={<PartnerDashboardPage forcedRole="area_admin" />} />
          <Route path="/area-admin/properties" element={<PartnerDashboardPage forcedRole="area_admin" />} />
          <Route path="/area-admin/profile" element={<ProfilePage />} />

          {/* Partner - Channel Partner (4 tabs: Home, Leads, Properties, Profile) */}
          <Route path="/channel-partner" element={<Navigate to="/channel-partner/home" replace />} />
          <Route path="/channel-partner/" element={<Navigate to="/channel-partner/home" replace />} />
          <Route path="/channel-partner/home" element={<PartnerDashboardPage forcedRole="channel_partner" />} />
          <Route path="/channel-partner/leads" element={<PartnerDashboardPage forcedRole="channel_partner" />} />
          <Route path="/channel-partner/properties" element={<PartnerDashboardPage forcedRole="channel_partner" />} />
          <Route path="/channel-partner/profile" element={<ProfilePage />} />

          {/* Legacy fallbacks & Privacy Policy */}
          <Route path="/about" element={<AboutPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/partner" element={<PartnerDashboardPage />} />
        </Routes>
      </div>
    </BrowserRouter>
    </IntroSplash>
  );
}
