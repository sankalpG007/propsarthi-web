import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Users,
  Building2,
  RefreshCw,
  Phone,
  MessageCircle,
  Plus,
  Search,
  CreditCard,
  X,
  StickyNote,
  UserPlus,
  CheckCircle2,
  XCircle,
  ClipboardList,
  TrendingUp,
  Trash2,
  Pencil,
} from 'lucide-react';
import {
  fetchPartnerOwnLeads,
  fetchPartnerLeadsByStatus,
  fetchPropertiesByAreaAdmin,
  fetchAllProperties,
  fetchDashboardProperties,
  fetchAreaAdminInquiryCount,
  fetchUnassignedDistrictInquiries,
  createPartnerLead,
  updateLeadStatus,
  addLeadNote,
  assignLeadToPartner,
  createPropertyListing,
  updatePropertyListingStatus,
  deletePropertySite,
  fetchChannelPartnersByAreaAdmin,
} from '../api/propsarthiApi';
import PropertyCard from '../components/PropertyCard';
import AddPropertyWizardModal from '../components/AddPropertyWizardModal';

const STATUS_TABS = [
  'All',
  'Unassigned Inquiries',
  'New',
  'Hot',
  'Warm',
  'Cold',
  'Site Visit',
  'Closed',
];

const readStoredPartner = () => {
  try {
    return JSON.parse(localStorage.getItem('propsarthi_partner') || 'null');
  } catch {
    return null;
  }
};

const matchesPropertyLocation = (p, targetState, targetDistrict) => {
  if (!targetState || !targetDistrict) return false;
  const pState = String(p?.stateName || p?.state || '').trim().toLowerCase();
  const pDistrict = String(p?.districtName || p?.district || p?.location || '').trim().toLowerCase();
  return pState === targetState.toLowerCase() && pDistrict === targetDistrict.toLowerCase();
};

const matchesLeadLocation = (lead, targetState, targetDistrict) => {
  if (!targetState || !targetDistrict) return false;
  const prop = lead?.inquiry?.property;
  if (prop && (prop.stateName || prop.state || prop.districtName || prop.district)) {
    return matchesPropertyLocation(prop, targetState, targetDistrict);
  }
  const lState = String(lead?.stateName || lead?.state || '').trim();
  const lDistrict = String(lead?.districtName || lead?.district || lead?.city || '').trim();
  if (lState || lDistrict) {
    const stateOk = !lState || lState.toLowerCase() === targetState.toLowerCase();
    const distOk = !lDistrict || lDistrict.toLowerCase() === targetDistrict.toLowerCase();
    return stateOk && distOk;
  }
  const areaPref = String(lead?.areaPreference || '').trim().toLowerCase();
  const propAddr = String(lead?.propertyAddress || '').trim().toLowerCase();
  if (areaPref || propAddr) {
    const combined = `${areaPref} ${propAddr}`;
    return (
      combined.includes(targetDistrict.toLowerCase()) ||
      combined.includes(targetState.toLowerCase())
    );
  }
  return Boolean(lead?.addedByCpId);
};

export default function PartnerDashboardPage({ forcedRole }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [partner, setPartner] = useState(readStoredPartner);

  useEffect(() => {
    setPartner(readStoredPartner());
  }, [pathname]);

  const roleView = forcedRole || partner?.role || 'area_admin';
  const activeSection = pathname.endsWith('/leads')
    ? 'leads'
    : pathname.endsWith('/listing')
      ? 'listing'
      : pathname.endsWith('/properties')
        ? 'properties'
        : 'home';

  const [leadTab, setLeadTab] = useState('All');
  const [listingTab, setListingTab] = useState('All Listings');
  const [searchQuery, setSearchQuery] = useState('');
  const [propSearch, setPropSearch] = useState('');

  const [leads, setLeads] = useState([]);
  const [unassignedLeads, setUnassignedLeads] = useState([]);
  const [allProperties, setAllProperties] = useState([]);
  const [myProperties, setMyProperties] = useState([]);
  const [propertyToDelete, setPropertyToDelete] = useState(null);
  const [propertyToEdit, setPropertyToEdit] = useState(null);
  const [deletingProperty, setDeletingProperty] = useState(false);
  const [toast, setToast] = useState(null);
  const [inquiryCount, setInquiryCount] = useState(0);
  const [fetchingData, setFetchingData] = useState(false);

  const [showAddLead, setShowAddLead] = useState(false);
  const [newLead, setNewLead] = useState({
    customerName: '',
    mobileNo: '',
    email: '',
    propertyTitle: '',
    propertyType: 'Apartment',
    budget: '',
    status: 'Hot',
    notes: '',
  });

  const [showAddListing, setShowAddListing] = useState(false);
  const [newListing, setNewListing] = useState({
    title: '',
    propertyType: 'Apartment',
    price: '',
    location: '',
    bhkConfiguration: '2 BHK',
    area: '',
    description: '',
  });

  const [noteModalLead, setNoteModalLead] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [assignCpId, setAssignCpId] = useState('');
  const [channelPartners, setChannelPartners] = useState([]);

  const partnerId = String(
    roleView === 'channel_partner'
      ? partner?.cpid ||
          partner?.cpId ||
          partner?.cpCode ||
          partner?.partnerCode ||
          partner?.agentId ||
          ''
      : partner?.amId || partner?.areaAdminId || ''
  ).trim();
  const stateName = String(partner?.stateName || partner?.state || '').trim();
  const districtName = String(
    partner?.districtName || partner?.district || partner?.city || ''
  ).trim();

  const loadPartnerData = async () => {
    if (!partnerId) return;
    setFetchingData(true);
    try {
      const fetchLeadsForTab = async () => {
        if (leadTab === 'All' || leadTab === 'Unassigned Inquiries') {
          const statusChunks = await Promise.all(
            ['Hot', 'Warm', 'Cold', 'Proccessing', 'CloseToVisit', 'Complete'].map((s) =>
              fetchPartnerLeadsByStatus(partnerId, s, roleView).catch(() => [])
            )
          );
          return statusChunks.flat();
        }
        return fetchPartnerLeadsByStatus(partnerId, leadTab, roleView).catch(() => []);
      };

      const [ownLeads, statusLeads, areaProps, locationDash, unassigned, inqCnt, partnersList] =
        await Promise.all([
          fetchPartnerOwnLeads(partnerId, roleView).catch(() => []),
          fetchLeadsForTab(),
          roleView === 'area_admin'
            ? fetchPropertiesByAreaAdmin(partnerId).catch(() => [])
            : Promise.resolve([]),
          roleView === 'channel_partner'
            ? stateName && districtName
              ? fetchDashboardProperties({ stateName, districtName }).catch(() => ({
                  properties: [],
                }))
              : Promise.resolve({ properties: [] })
            : fetchAllProperties()
                .then((properties) => ({ properties }))
                .catch(() => ({ properties: [] })),
          stateName && districtName
            ? fetchUnassignedDistrictInquiries(stateName, districtName).catch(() => [])
            : Promise.resolve([]),
          roleView === 'area_admin'
            ? fetchAreaAdminInquiryCount(partnerId).catch(() => 0)
            : Promise.resolve(0),
          roleView === 'area_admin'
            ? fetchChannelPartnersByAreaAdmin(stateName, districtName).catch(() => [])
            : Promise.resolve([]),
        ]);
      setChannelPartners(Array.isArray(partnersList) ? partnersList : []);

      const mergedLeadsMap = new Map();
      [...ownLeads, ...statusLeads].forEach((item, idx) => {
        if (!item || typeof item !== 'object') return;
        const key = String(item.id ?? item.leadId ?? item.inquiry?.id ?? `lead_${idx}`);
        if (!mergedLeadsMap.has(key)) {
          mergedLeadsMap.set(key, item);
        }
      });
      const mergedLeads = Array.from(mergedLeadsMap.values());

      if (roleView === 'channel_partner') {
        const strictProps =
          stateName && districtName
            ? (locationDash?.properties || []).filter((p) =>
                matchesPropertyLocation(p, stateName, districtName)
              )
            : [];
        const strictLeads =
          stateName && districtName
            ? mergedLeads.filter((l) => matchesLeadLocation(l, stateName, districtName))
            : [];
        setLeads(strictLeads);
        setUnassignedLeads(stateName && districtName ? unassigned : []);
        setMyProperties(strictProps);
        setAllProperties(strictProps);
        setInquiryCount((stateName && districtName ? unassigned : []).length);
      } else {
        const catalogProps = locationDash?.properties || [];
        setLeads(mergedLeads);
        setUnassignedLeads(unassigned);
        setMyProperties(areaProps);
        setAllProperties(catalogProps.length ? catalogProps : areaProps);
        setInquiryCount(inqCnt || unassigned.length);
      }
    } finally {
      setFetchingData(false);
    }
  };

  useEffect(() => {
    if (partnerId) {
      loadPartnerData();
    }
  }, [partnerId, leadTab, roleView, stateName, districtName]);

  const normalizeLead = (l = {}) => {
    const name = String(
      l.customerName || l.name || l.fullName || l.clientName || l.userName || l.customer?.name || ''
    ).trim();
    const phone = String(
      l.mobile || l.mobileNo || l.phone || l.contactNo || l.phoneNumber || l.customer?.mobile || ''
    ).replace(/\D/g, '');
    const propertyTitle = String(
      l.propertyTitle || l.propertyName || l.property?.title || l.location || (l.propertyId ? `Property #${l.propertyId}` : 'District Inquiry')
    ).trim();
    return { ...l, _name: name, _phone: phone, _propertyTitle: propertyTitle };
  };

  const isValidLead = (l) => {
    const norm = normalizeLead(l);
    const isPlaceholderName = !norm._name || norm._name.toLowerCase() === 'prospect';
    return !(isPlaceholderName && !norm._phone);
  };

  const filteredLeads = useMemo(() => {
    const source = (
      leadTab === 'Unassigned Inquiries' || leadTab === 'New'
        ? unassignedLeads.length
          ? unassignedLeads
          : leads
        : leads
    ).filter(isValidLead);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return source;
    return source.filter(
      (l) =>
        (l.customerName || l.name || '').toLowerCase().includes(q) ||
        (l.mobileNo || l.phone || '').toLowerCase().includes(q) ||
        (l.propertyTitle || l.location || '').toLowerCase().includes(q)
    );
  }, [leads, unassignedLeads, leadTab, searchQuery]);

  const filteredProperties = useMemo(() => {
    const q = propSearch.trim().toLowerCase();
    return allProperties.filter((p) => {
      if (stateName || districtName) {
        const pState = String(p.stateName || p.state || '').trim().toLowerCase();
        const pDistrict = String(p.districtName || p.district || p.location || '').trim().toLowerCase();
        if (stateName && pState && pState !== stateName.trim().toLowerCase()) return false;
        if (districtName && pDistrict && pDistrict !== districtName.trim().toLowerCase()) return false;
      }
      if (!q) return true;
      return (
        p.title?.toLowerCase().includes(q) ||
        p.location?.toLowerCase().includes(q) ||
        p.propertyType?.toLowerCase().includes(q)
      );
    });
  }, [allProperties, propSearch, stateName, districtName]);

  const filteredListings = useMemo(() => {
    const source = myProperties.length ? myProperties : allProperties;
    if (listingTab === 'All Listings') return source;
    return source.filter((p) =>
      (p.status || '').toLowerCase().includes(listingTab.split(' ')[0].toLowerCase())
    );
  }, [myProperties, allProperties, listingTab]);

  const kpis = useMemo(() => {
    const norm = (v) => String(v ?? '').toLowerCase().trim();
    const countStatus = (...terms) =>
      leads.filter((l) => {
        const st = norm(l.status);
        return terms.some((t) => st.includes(norm(t)));
      }).length;
    return {
      totalInquiries: inquiryCount || unassignedLeads.length,
      totalLeads: leads.length + unassignedLeads.length,
      totalProperties: allProperties.length,
      pendingApprovals: allProperties.filter((p) => norm(p.status).includes('pending')).length,
      hot: countStatus('hot'),
      warm: countStatus('warm'),
      cold: countStatus('cold'),
      closedVisits: countStatus('closed', 'complete', 'visit', 'closetovisit'),
    };
  }, [leads, unassignedLeads, allProperties, inquiryCount]);

  if (!partner) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-[#0B2559]">Partner CRM Access</h2>
        <p className="mt-1 text-sm text-slate-500">
          Sign in as a Channel Partner or Area Admin to manage your workspace.
        </p>
        <Link
          to={`/auth?portal=partner&role=${roleView}`}
          className="mt-5 inline-block rounded-xl bg-[#0B2559] px-6 py-2.5 text-sm font-bold text-white"
        >
          Go to Partner Login
        </Link>
      </div>
    );
  }

  const handleCreateLead = async (e) => {
    e.preventDefault();
    try {
      await createPartnerLead({
        ...newLead,
        role: roleView,
        amId: roleView === 'area_admin' ? partnerId : '',
        cpId: roleView === 'channel_partner' ? partnerId : '',
        areaPreference: districtName && stateName ? `${districtName}, ${stateName}` : '',
        propertyAddress: districtName && stateName ? `${districtName}, ${stateName}` : '',
        stateName,
        districtName,
      });
      setShowAddLead(false);
      setNewLead({
        customerName: '',
        mobileNo: '',
        email: '',
        propertyTitle: '',
        propertyType: 'Apartment',
        budget: '',
        status: 'Hot',
        notes: '',
      });
      setToast({ type: 'success', message: 'Lead saved successfully.' });
      loadPartnerData();
    } catch {
      alert('Could not create lead. Please check fields and try again.');
    }
  };

  const handleCreateListing = async (e) => {
    e.preventDefault();
    try {
      await createPropertyListing(partnerId, {
        ...newListing,
        stateName,
        districtName,
        areaAdminAmId: partnerId,
      });
      setShowAddListing(false);
      setNewListing({
        title: '',
        propertyType: 'Apartment',
        price: '',
        location: '',
        bhkConfiguration: '2 BHK',
        area: '',
        description: '',
      });
      loadPartnerData();
    } catch {
      alert('Could not create listing. Please check fields and try again.');
    }
  };

  const handleStatusChange = async (leadId, status, isInquiryOnly = false) => {
    if (isInquiryOnly || !leadId) {
      alert('Please assign this inquiry to a Channel Partner first to convert it into a Lead.');
      return;
    }
    try {
      await updateLeadStatus(leadId, status);
      loadPartnerData();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to update lead status.');
    }
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!noteModalLead || !noteText.trim()) return;
    const targetLeadId =
      noteModalLead._resolvedLeadId ||
      noteModalLead.leadId ||
      (!noteModalLead._isInquiryOnly ? noteModalLead.id : null);
    if (noteModalLead._isInquiryOnly || !targetLeadId) {
      alert('Please assign this inquiry to a Channel Partner first before updating status or adding notes.');
      return;
    }
    try {
      const areaAdminAMid =
        noteModalLead.areaAdminAMid ||
        noteModalLead.areaAdminId ||
        partner?.areaAdminId ||
        partner?.amId ||
        '';
      await addLeadNote(targetLeadId, noteText.trim(), partnerId, areaAdminAMid);
      setNoteModalLead(null);
      setNoteText('');
      loadPartnerData();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to add note.');
    }
  };

  const handleAssignLead = async (inquiryOrLeadId, leadAreaAdminId = '') => {
    if (!assignCpId.trim()) {
      alert('Please enter a Channel Partner ID (e.g. PCP1).');
      return;
    }
    try {
      await assignLeadToPartner(
        inquiryOrLeadId,
        assignCpId.trim().toUpperCase(),
        leadAreaAdminId || partnerId
      );
      setAssignCpId('');
      alert('Lead assigned to Channel Partner successfully!');
      loadPartnerData();
    } catch (err) {
      alert(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          'Failed to assign lead.'
      );
    }
  };

  const handleListingApproval = async (propertyId, status) => {
    try {
      await updatePropertyListingStatus(propertyId, status, partnerId);
      loadPartnerData();
    } catch {
      alert(`Failed to update listing status to ${status}.`);
    }
  };

  const renderLeadCard = (rawLead, idx) => {
    const lead = normalizeLead(rawLead);
    if (idx === 0) {
      console.log('[PartnerDashboard] sample rawLead:', rawLead);
    }
    const isInquiryOnly = Boolean(
      !rawLead?.leadId &&
        (leadTab === 'Unassigned Inquiries' ||
          unassignedLeads.includes(rawLead) ||
          lead.leadFlag === false ||
          !rawLead?.inquiry)
    );
    const realLeadId = !isInquiryOnly
      ? rawLead?.leadId || (rawLead?.inquiry ? rawLead?.id : null)
      : null;
    const leadId = realLeadId || lead.inquiryId || lead.id || null;
    const cardKey = leadId || idx;
    const phone = lead._phone;
    return (
      <div
        key={cardKey}
        className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center"
      >
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-[#0B2559]">
              {lead._name || 'Customer Inquiry'}
            </h3>
            <span className="rounded-full bg-[#F5B800]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#0B2559]">
              {lead.status || leadTab}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            +91 {phone || 'N/A'} • {lead._propertyTitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {phone && (
            <>
              <a
                href={`tel:+91${phone}`}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#0B2559] hover:bg-slate-200"
              >
                <Phone className="h-3.5 w-3.5" />
                Call
              </a>
              <a
                href={`https://wa.me/91${phone}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
            </>
          )}

          {!isInquiryOnly && Boolean(realLeadId) && (
            <>
              <select
                value={
                  lead.status === 'CloseToVisit'
                    ? 'Site Visit'
                    : lead.status === 'Complete'
                      ? 'Closed'
                      : lead.status === 'Proccessing'
                        ? 'New'
                        : lead.status || 'Hot'
                }
                onChange={(e) => handleStatusChange(realLeadId, e.target.value, isInquiryOnly)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-none"
              >
                {['New', 'Hot', 'Warm', 'Cold', 'Site Visit', 'Closed'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() =>
                  setNoteModalLead({
                    ...lead,
                    _isInquiryOnly: isInquiryOnly,
                    _resolvedLeadId: realLeadId,
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                <StickyNote className="h-3.5 w-3.5" />
                Note
              </button>
            </>
          )}

          {isInquiryOnly && roleView === 'channel_partner' && (
            <button
              type="button"
              onClick={async () => {
                try {
                  await assignLeadToPartner(
                    leadId,
                    partnerId,
                    lead.areaAdminAMid || lead.areaAdminId || ''
                  );
                  setToast({ type: 'success', message: 'Added to your Leads!' });
                  loadPartnerData();
                } catch (err) {
                  const msg =
                    err?.response?.data?.message ||
                    err?.message ||
                    'Could not claim inquiry.';
                  setToast({ type: 'error', message: msg });
                }
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0b1b3a] px-3 py-1.5 text-xs font-bold text-yellow-400 hover:bg-[#14377a]"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Add to Lead
            </button>
          )}

          {roleView === 'area_admin' && (
            <div className="flex items-center gap-1">
              <select
                value={assignCpId}
                onChange={(e) => setAssignCpId(e.target.value)}
                className="max-w-[170px] rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs outline-none"
              >
                <option value="">Select Partner</option>
                {channelPartners.map((agent, i) => {
                  const cpVal = agent.cpId || agent.cpid || agent.agentUserId || agent.userId || '';
                  const label = `${agent.name || agent.fullName || 'Partner'} (${cpVal || agent.id || i})`;
                  return (
                    <option key={cpVal || agent.id || i} value={cpVal}>
                      {label}
                    </option>
                  );
                })}
              </select>
              <button
                type="button"
                onClick={() =>
                  handleAssignLead(
                    lead.inquiryId || lead.id || leadId,
                    lead.areaAdminId || lead.areaAdminAMid || ''
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg bg-[#0B2559] px-2.5 py-1.5 text-xs font-bold text-white"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Assign
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6 text-white shadow-lg ${
          roleView === 'channel_partner'
            ? 'bg-[#0b1b3a]'
            : 'border-l-4 border-emerald-400 bg-gradient-to-r from-[#0f172a] to-[#1e293b]'
        }`}
      >
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`rounded-full px-3 py-0.5 text-[11px] font-bold ${
                roleView === 'channel_partner'
                  ? 'bg-yellow-400 text-[#0b1b3a]'
                  : 'bg-emerald-400 text-slate-950'
              }`}
            >
              {roleView === 'channel_partner'
                ? 'CHANNEL PARTNER • FIELD WORKSPACE'
                : 'AREA ADMIN • CITY COMMAND CENTER'}
            </span>
            <span className="text-xs text-slate-300">
              {districtName && stateName ? `${districtName}, ${stateName}` : 'Location not set'}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold">
            {partner.name || partner.fullName || 'PropSarthi Partner'} Workspace
          </h1>
          <p className="mt-1 text-xs text-slate-300">
            {roleView === 'channel_partner'
              ? 'Call customers, claim inquiries, and manage your personal lead pipeline.'
              : 'Oversee all customer inquiries, partner lead assignments, and live city activity.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddLead(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5B800] px-4 py-2 text-xs font-bold text-[#0B2559] hover:bg-[#E0A800]"
          >
            <Plus className="h-4 w-4" />
            Add Lead
          </button>
          <Link
            to={roleView === 'channel_partner' ? '/channel-partner/profile' : '/area-admin/profile'}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            <CreditCard className="h-4 w-4" />
            Profile &amp; I-Card
          </Link>
          <button
            type="button"
            onClick={loadPartnerData}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            <RefreshCw className={`h-4 w-4 ${fetchingData ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* HOME TAB */}
      {activeSection === 'home' && (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: 'Total Inquiries', value: kpis.totalInquiries, color: 'text-[#0B2559]' },
              { label: 'Total Leads', value: kpis.totalLeads, color: 'text-[#0B2559]' },
              { label: 'Total Properties', value: kpis.totalProperties, color: 'text-[#0B2559]' },
              { label: 'Pending Approvals', value: kpis.pendingApprovals, color: 'text-amber-600' },
            ].map((k) => (
              <div
                key={k.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {k.label}
                </p>
                <p className={`mt-1 text-3xl font-extrabold ${k.color}`}>{k.value}</p>
              </div>
            ))}
          </div>

          {/* Integrated CRM Pipeline Health */}
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#0B2559]">
                <TrendingUp className="h-5 w-5 text-[#F5B800]" />
                CRM Pipeline Health
              </h2>
              <button
                type="button"
                onClick={() =>
                  navigate(
                    roleView === 'channel_partner' ? '/channel-partner/leads' : '/area-admin/leads'
                  )
                }
                className="text-xs font-bold text-[#0B2559] hover:underline"
              >
                Open Full Lead Pipeline →
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'New / Unassigned', value: unassignedLeads.length, color: 'bg-amber-50 text-amber-800' },
                { label: 'Hot Leads', value: kpis.hot, color: 'bg-rose-50 text-rose-700' },
                { label: 'Warm Leads', value: kpis.warm, color: 'bg-orange-50 text-orange-700' },
                { label: 'Closed / Visits', value: kpis.closedVisits, color: 'bg-emerald-50 text-emerald-700' },
              ].map((p) => (
                <div key={p.label} className={`rounded-xl p-4 ${p.color}`}>
                  <p className="text-xs font-semibold">{p.label}</p>
                  <p className="mt-1 text-2xl font-extrabold">{p.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-3">
              <h3 className="text-sm font-bold text-[#0B2559]">
                {roleView === 'channel_partner'
                  ? 'Incoming Customer Inquiries'
                  : 'City Incoming Inquiries'}
              </h3>
              {(() => {
                const recent = unassignedLeads.filter(isValidLead).slice(0, 5);
                return recent.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs text-slate-500">
                    {roleView === 'channel_partner' && (!stateName || !districtName) ? (
                      <>
                        Please select your State and City/District in{' '}
                        <Link to="/channel-partner/profile" className="font-bold text-[#0B2559] underline">
                          Profile
                        </Link>{' '}
                        to view inquiries and leads.
                      </>
                    ) : roleView === 'channel_partner' ? (
                      `No incoming inquiries found in ${districtName}, ${stateName}.`
                    ) : (
                      'No incoming district inquiries yet.'
                    )}
                  </div>
                ) : (
                  recent.map(renderLeadCard)
                );
              })()}
            </div>

            {roleView === 'area_admin' && (
              <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* All City Leads */}
                <div className="lg:col-span-2">
                  <h3 className="text-sm font-bold text-[#0B2559]">
                    All City Leads ({leads.filter(isValidLead).length})
                  </h3>
                  <div className="mt-3 space-y-2.5">
                    {leads.filter(isValidLead).slice(0, 6).map((raw, i) => {
                      const l = normalizeLead(raw);
                      const assignedCp =
                        raw.assignedAgent?.cpId || raw.assignedAgentId || raw.cpId || 'Unassigned';
                      const latestNote = raw.notes || raw.remark || raw.latestNote || '';
                      return (
                        <div
                          key={l.leadId || l.id || i}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs"
                        >
                          <div>
                            <p className="font-bold text-[#0B2559]">
                              {l._name || 'Customer'} •{' '}
                              <span className="font-normal text-slate-600">{l._propertyTitle}</span>
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500">
                              Assigned to: <span className="font-semibold text-slate-700">{assignedCp}</span>
                              {latestNote ? ` • Note: ${latestNote}` : ''}
                            </p>
                          </div>
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                            {l.status || 'New'}
                          </span>
                        </div>
                      );
                    })}
                    {leads.filter(isValidLead).length === 0 && (
                      <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400">
                        No city leads converted yet.
                      </p>
                    )}
                  </div>
                </div>

                {/* Live City Activity */}
                <div>
                  <h3 className="text-sm font-bold text-[#0B2559]">Live City Activity</h3>
                  <div className="mt-3 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                    {[
                      ...unassignedLeads.filter(isValidLead).slice(0, 3).map((raw, i) => {
                        const l = normalizeLead(raw);
                        return {
                          key: `inq-${l.inquiryId || l.id || i}`,
                          text: `Customer ${l._name || 'User'} inquired on ${l._propertyTitle || 'Property'}`,
                        };
                      }),
                      ...leads.filter(isValidLead).slice(0, 4).map((raw, i) => {
                        const l = normalizeLead(raw);
                        const cp = raw.assignedAgent?.cpId || raw.assignedAgentId || raw.cpId || 'Partner';
                        return {
                          key: `lead-${l.leadId || l.id || i}`,
                          text: `Lead assigned to ${cp} — Status: ${l.status || 'New'}`,
                        };
                      }),
                    ].map((act) => (
                      <div key={act.key} className="border-b border-slate-200/70 pb-2 last:border-0 last:pb-0 text-slate-700">
                        {act.text}
                      </div>
                    ))}
                    {unassignedLeads.length === 0 && leads.length === 0 && (
                      <p className="text-center text-slate-400">No recent city activity.</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {roleView === 'area_admin' && (
              <div className="mt-6">
                <h3 className="text-sm font-bold text-[#0B2559]">
                  Channel Partners ({channelPartners.length})
                </h3>
                {channelPartners.length === 0 ? (
                  <p className="mt-2 rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400">
                    No channel partners registered under this Area Admin yet.
                  </p>
                ) : (
                  <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {channelPartners.map((agent, i) => {
                      const cpVal = agent.cpId || agent.cpid || agent.agentUserId || agent.id || i;
                      return (
                        <div
                          key={cpVal}
                          className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs"
                        >
                          <p className="font-bold text-[#0B2559]">
                            {agent.name || agent.fullName || 'Partner'}{' '}
                            <span className="font-semibold text-emerald-700">({cpVal})</span>
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            {agent.mobile || agent.mobileNo || 'N/A'} •{' '}
                            {agent.districtName || agent.city || districtName || 'India'}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </section>
        </>
      )}

      {/* LEADS TAB */}
      {activeSection === 'leads' && (
        <section className="mt-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#0B2559]">
              <Users className="h-5 w-5 text-[#F5B800]" />
              Lead Pipeline &amp; Inquiries
            </h2>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, phone, property..."
                className="w-56 bg-transparent text-xs outline-none"
              />
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setLeadTab(tab)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  leadTab === tab
                    ? 'bg-[#0B2559] text-white'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="mt-4 space-y-3">
            {filteredLeads.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                {roleView === 'channel_partner' && (!stateName || !districtName) ? (
                  <>
                    Please select your State and City/District in{' '}
                    <Link to="/channel-partner/profile" className="font-bold text-[#0B2559] underline">
                      Profile
                    </Link>{' '}
                    to view leads for your area.
                  </>
                ) : roleView === 'channel_partner' ? (
                  `No leads found in ${districtName}, ${stateName} for "${leadTab}" pipeline.`
                ) : (
                  `No leads found in "${leadTab}" pipeline.`
                )}
              </div>
            ) : (
              filteredLeads.map(renderLeadCard)
            )}
          </div>
        </section>
      )}

      {/* LISTING TAB (Area Admin) */}
      {activeSection === 'listing' && (
        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#0B2559]">
              <ClipboardList className="h-5 w-5 text-[#F5B800]" />
              Property Listing Management
            </h2>
            <button
              type="button"
              onClick={() => setShowAddListing(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2559] px-4 py-2 text-xs font-bold text-white hover:bg-[#15367A]"
            >
              <Plus className="h-4 w-4" />
              Add New Listing
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {['All Listings', 'Pending Approval', 'Approved', 'Rejected'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setListingTab(t)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  listingTab === t
                    ? 'bg-[#0B2559] text-white'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="mt-4 space-y-3">
            {filteredListings.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
              >
                <div>
                  <h3 className="font-bold text-[#0B2559]">{p.title}</h3>
                  <p className="text-xs text-slate-500">
                    {p.location} • <span className="font-bold text-[#0B2559]">{p.formattedPrice}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleListingApproval(p.id, 'Approved')}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleListingApproval(p.id, 'Rejected')}
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* PROPERTIES TAB */}
      {activeSection === 'properties' && (
        <section className="mt-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#0B2559]">
              <Building2 className="h-5 w-5 text-[#F5B800]" />
              Complete Property Catalog ({filteredProperties.length})
            </h2>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={propSearch}
                onChange={(e) => setPropSearch(e.target.value)}
                placeholder="Search properties..."
                className="w-56 bg-transparent text-xs outline-none"
              />
            </div>
          </div>

          {filteredProperties.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
              {roleView === 'channel_partner' && (!stateName || !districtName) ? (
                <>
                  Please select your State and City/District in{' '}
                  <Link
                    to="/channel-partner/profile"
                    className="font-bold text-[#0B2559] underline"
                  >
                    Profile
                  </Link>{' '}
                  to view properties.
                </>
              ) : roleView === 'channel_partner' ? (
                `No properties found in ${districtName}, ${stateName}`
              ) : (
                'No properties found.'
              )}
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProperties.map((p) => (
                <div key={p.id} className="relative">
                  <PropertyCard property={p} />
                  {roleView === 'area_admin' && (
                    <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPropertyToEdit(p)}
                        title="Edit Property"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0B2559]/95 px-2.5 py-1.5 text-xs font-semibold text-white shadow-md transition hover:bg-[#14377a]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setPropertyToDelete(p)}
                        title="Delete Property"
                        className="inline-flex items-center gap-1 rounded-lg bg-red-600/95 px-2.5 py-1.5 text-xs font-semibold text-white shadow-md transition hover:bg-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-xl ${
            toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-2 text-white/80 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Delete Property Confirmation Modal */}
      {propertyToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#0B2559]">Delete Property?</h3>
                <p className="text-xs text-slate-500">This action cannot be undone.</p>
              </div>
            </div>
            <p className="mt-3 text-sm text-slate-600">
              Are you sure you want to remove{' '}
              <span className="font-semibold text-slate-800">
                {propertyToDelete.title || propertyToDelete.propertyName || 'this property'}
              </span>
              ?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={deletingProperty}
                onClick={() => setPropertyToDelete(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingProperty}
                onClick={async () => {
                  setDeletingProperty(true);
                  try {
                    await deletePropertySite(propertyToDelete.id);
                    setAllProperties((prev) => prev.filter((item) => item.id !== propertyToDelete.id));
                    setMyProperties((prev) => prev.filter((item) => item.id !== propertyToDelete.id));
                    setToast({ type: 'success', message: 'Property deleted successfully.' });
                    setPropertyToDelete(null);
                  } catch (err) {
                    const msg =
                      err?.response?.data?.message ||
                      err?.response?.data?.error ||
                      (typeof err?.response?.data === 'string' && err.response.data.trim()
                        ? err.response.data
                        : '') ||
                      err?.message ||
                      'Failed to delete property.';
                    setToast({ type: 'error', message: msg });
                  } finally {
                    setDeletingProperty(false);
                  }
                }}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deletingProperty ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Lead Modal */}
      {showAddLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleCreateLead}
            className="relative w-full max-w-md space-y-3 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setShowAddLead(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-lg font-bold text-[#0B2559]">Add New Lead</h3>
            <input
              required
              type="text"
              placeholder="Customer Name"
              value={newLead.customerName}
              onChange={(e) => setNewLead({ ...newLead, customerName: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
            />
            <input
              required
              type="tel"
              placeholder="Mobile Number (+91)"
              value={newLead.mobileNo}
              onChange={(e) => setNewLead({ ...newLead, mobileNo: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
            />
            <input
              type="email"
              placeholder="Email (optional)"
              value={newLead.email}
              onChange={(e) => setNewLead({ ...newLead, email: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
            />
            <input
              type="text"
              placeholder="Property / Project Interested"
              value={newLead.propertyTitle}
              onChange={(e) => setNewLead({ ...newLead, propertyTitle: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Budget (e.g. 50 L)"
                value={newLead.budget}
                onChange={(e) => setNewLead({ ...newLead, budget: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
              />
              <select
                value={newLead.status}
                onChange={(e) => setNewLead({ ...newLead, status: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
              >
                {['Hot', 'Warm', 'Cold', 'Site Visit'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={2}
              placeholder="Notes"
              value={newLead.notes}
              onChange={(e) => setNewLead({ ...newLead, notes: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0B2559] py-2.5 text-sm font-bold text-white"
            >
              Save Lead
            </button>
          </form>
        </div>
      )}

      {/* Add / Edit Listing Wizard Modal */}
      <AddPropertyWizardModal
        isOpen={showAddListing || Boolean(propertyToEdit)}
        onClose={() => {
          setShowAddListing(false);
          setPropertyToEdit(null);
        }}
        partnerId={partnerId}
        defaultStateName={stateName}
        defaultDistrictName={districtName}
        initialProperty={propertyToEdit}
        onSuccess={(wasEdit) => {
          setToast({
            type: 'success',
            message: wasEdit
              ? 'Property updated successfully!'
              : 'Property listing submitted successfully!',
          });
          loadPartnerData();
        }}
      />

      {/* Add Note Modal */}
      {noteModalLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveNote}
            className="relative w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setNoteModalLead(null)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-lg font-bold text-[#0B2559]">Add Follow-up Note</h3>
            <textarea
              required
              rows={3}
              placeholder="Enter call summary or site visit notes..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0B2559] py-2.5 text-sm font-bold text-white"
            >
              Save Note
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
