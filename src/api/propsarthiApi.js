import axios from 'axios';

export const REMOTE_BASE_URL = 'https://api.propsarthi.in/PropSarthiProject';
export const BASE_URL = '/PropSarthiProject';
export const API_BASE_URL = `${BASE_URL}/api`;
export const CUSTOMER_BASE_URL = `${API_BASE_URL}/Customer`;
export const PROPERTY_SITE_BASE_URL = `${API_BASE_URL}/propertieSite`;
export const IMAGE_BASE_URL = `${REMOTE_BASE_URL}/images`;
export const AREA_ADMIN_BASE_URL = `${API_BASE_URL}/AreaAdmin`;
export const CHANNEL_PARTNER_BASE_URL = `${API_BASE_URL}/AgentUser`;
export const LEADS_BASE_URL = `${API_BASE_URL}/Leads`;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export function formatInrPriceDisplay(raw) {
  if (raw === null || raw === undefined) return '';
  const str = String(raw).trim();
  if (!str || str.toLowerCase() === 'null' || str === '0' || str === '0.0') {
    return '';
  }
  const numericOnly = Number(str.replace(/,/g, ''));
  if (!Number.isNaN(numericOnly) && Number.isFinite(numericOnly)) {
    if (numericOnly <= 0) return '';
    if (numericOnly >= 10000000) {
      const cr = numericOnly / 10000000;
      return `₹${cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(2)} Cr`;
    }
    if (numericOnly >= 100000) {
      const l = numericOnly / 100000;
      return `₹${l % 1 === 0 ? l.toFixed(0) : l.toFixed(2)} L`;
    }
    return `₹${numericOnly.toFixed(0)}`;
  }
  return str.startsWith('₹') ? str : `₹${str}`;
}

export function resolveFormattedPropertyPrice(json = {}) {
  const keys = [
    'price',
    'expectedPrice',
    'propertyValue',
    'startingPrice',
    'priceRange',
    'rentPerMonth',
    'monthlyRent',
    'budget',
    'cost',
  ];
  for (const k of keys) {
    const formatted = formatInrPriceDisplay(json[k]);
    if (formatted) return formatted;
  }
  const minF = formatInrPriceDisplay(json.minPrice);
  const maxF = formatInrPriceDisplay(json.maxPrice);
  if (minF && maxF) return `${minF} - ${maxF}`;
  if (minF) return minF;
  if (maxF) return maxF;
  return 'Price on Request';
}

export function buildImageUrl(rawPath, customBasePath = IMAGE_BASE_URL) {
  if (!rawPath) return '';
  const trimmed = String(rawPath).trim();
  if (!trimmed || trimmed.toLowerCase() === 'null') return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const base = (customBasePath || IMAGE_BASE_URL).trim().replace(/\/+$/, '');
  const path = trimmed.replace(/^\/+/, '');
  return `${base}/${path}`;
}

export function parsePropertyPhotos(rawPhotos) {
  if (!rawPhotos) return [];
  let decoded = rawPhotos;
  if (typeof rawPhotos === 'string') {
    const trimmed = rawPhotos.trim();
    if (trimmed.startsWith('[')) {
      try {
        decoded = JSON.parse(trimmed);
      } catch {
        decoded = rawPhotos;
      }
    }
  }
  const list = Array.isArray(decoded) ? decoded : [decoded];
  return list
    .flatMap((val) => String(val ?? '').split(','))
    .map((val) => val.trim().replace(/^["']+|["']+$/g, '').trim())
    .filter((val) => val && val.toLowerCase() !== 'null')
    .map((val) => buildImageUrl(val));
}

export function normalizeProperty(raw = {}) {
  const photos = parsePropertyPhotos(raw.photos || raw.imageUrl || raw.images);
  const id = String(
    raw.propertyId ?? raw.id ?? raw.pId ?? raw.property_id ?? Math.random().toString(36).slice(2)
  );
  return {
    ...raw,
    id,
    propertyId: id,
    title: raw.title || raw.propertyName || 'Untitled Property',
    propertyType: raw.propertyType || 'Residential',
    location: raw.location || raw.area || raw.districtName || raw.district || '',
    stateName: raw.stateName || raw.state || '',
    districtName: raw.districtName || raw.district || '',
    formattedPrice: resolveFormattedPropertyPrice(raw),
    bhk:
      raw.bhkConfiguration || raw.bhk || raw.noOfBedrooms
        ? `${raw.bhkConfiguration || raw.bhk || raw.noOfBedrooms}`
        : '',
    areaText: raw.superBuiltupArea || raw.builtupArea || raw.carpetArea || raw.area || '',
    status: raw.constructionStatus || raw.status || (raw.isActive === 'Y' ? 'Available' : 'Listed'),
    photos,
    coverImage: photos[0] || '',
  };
}

function extractPropertiesFromResponse(payload) {
  const data = payload?.data ?? payload;
  const seen = new Set();
  const result = [];

  const pushItem = (item) => {
    if (!item || typeof item !== 'object') return;
    const norm = normalizeProperty(item);
    if (!seen.has(norm.id)) {
      seen.add(norm.id);
      result.push(norm);
    }
  };

  if (Array.isArray(data)) {
    data.forEach(pushItem);
  } else if (data && typeof data === 'object') {
    if (data.title || data.propertyName || data.propertyId || data.id) {
      pushItem(data);
    } else {
      Object.entries(data).forEach(([key, value]) => {
        if (key === 'distinctAreas') return;
        if (Array.isArray(value)) {
          value.forEach(pushItem);
        }
      });
    }
  }
  return result;
}

// ==========================================
// 1. PROPERTIES & DASHBOARD
// ==========================================

export async function fetchDashboardProperties({
  stateName = '',
  districtName = '',
  isActiveStatus = 'Y',
} = {}) {
  if (!stateName || !districtName) {
    return { status: true, message: '', properties: [], distinctAreas: [] };
  }
  const res = await apiClient.get('/propertieSite/GetpropertyByStatusStateAndDistrictForDashboard', {
    params: { isActiveStatus, stateName, districtName },
    timeout: 25000,
  });
  return {
    status: Boolean(res.data?.status ?? true),
    message: res.data?.message || '',
    properties: extractPropertiesFromResponse(res.data),
    distinctAreas: Array.isArray(res.data?.data?.distinctAreas) ? res.data.data.distinctAreas : [],
  };
}

export async function fetchAllStates() {
  const res = await apiClient.get('/propertieSite/getAllStatesFromPropertySite');
  const data = res.data?.data ?? res.data;
  return Array.isArray(data) ? data : [];
}

export async function fetchBanners() {
  const res = await apiClient.get('/Banner/getAllBannerImages');
  const data = res.data?.data ?? res.data;
  return Array.isArray(data) ? data : [];
}

export async function fetchPropertiesByAreaAdmin(areaAdminId) {
  const cleanId = String(areaAdminId ?? '').trim();
  if (!cleanId || /^\d+$/.test(cleanId)) return [];
  try {
    const res = await apiClient.get(`/propertieSite/getPropertiesByAreaAdmin/${encodeURIComponent(cleanId)}`);
    return extractPropertiesFromResponse(res.data);
  } catch (error) {
    if (error?.response?.status === 404) {
      return [];
    }
    throw error;
  }
}

export async function fetchAllProperties() {
  const res = await apiClient.get('/propertieSite/AllProperties', { timeout: 25000 });
  return extractPropertiesFromResponse(res.data);
}

export async function fetchAreaAdminInquiryCount(pamId) {
  const cleanId = String(pamId ?? '').trim();
  if (!cleanId || /^\d+$/.test(cleanId)) return 0;
  const res = await apiClient.get(`/Customer/countInquiriesByAreaAdmin/${encodeURIComponent(cleanId)}`);
  return Number(res.data?.count ?? res.data?.data ?? res.data ?? 0) || 0;
}

export async function createPropertyListing(pamId, payload) {
  const isFormData = typeof FormData !== 'undefined' && payload instanceof FormData;
  const res = await apiClient.post(
    `/propertieSite/createPropertieSite/${pamId}`,
    payload,
    isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
  );
  return res.data;
}

export async function updatePropertyListing(pamId, propertyId, payload) {
  const isFormData = typeof FormData !== 'undefined' && payload instanceof FormData;
  const res = await apiClient.put(
    `/propertieSite/updatePropertieSite/${pamId}/${propertyId}`,
    payload,
    isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
  );
  return res.data;
}

export async function updatePropertyListingStatus(propertyId, status, adminId = '') {
  const isActive = status === 'Approved' || status === 'Y' ? 'Y' : 'N';
  const res = await apiClient.put(`/propertieSite/updatePropertyStatus/${propertyId}`, null, {
    params: { adminId, status: isActive },
  });
  return res.data;
}

export async function deletePropertySite(propertyId) {
  const res = await apiClient.delete(`/propertieSite/deletePropertySite/${propertyId}`);
  return res.data;
}

// ==========================================
// 2. INQUIRY & FAVORITES
// ==========================================

export async function createInquiry(customerId, propertyId, inquiryData) {
  if (!customerId || String(customerId) === '0') {
    throw new Error('Please log in as a Customer to submit an inquiry.');
  }
  const res = await apiClient.post(`/Customer/createInquiry/${customerId}/${propertyId}`, inquiryData);
  return res.data;
}

export async function fetchCustomerInquiries(customerId) {
  const res = await apiClient.get(`/Customer/getInquiriesByCustomerId/${customerId}`);
  const data = res.data?.data ?? res.data;
  return Array.isArray(data) ? data : [];
}

export async function getCustomerFavorites(customerId) {
  const res = await apiClient.get(`/Customer/${customerId}/favorites`);
  const data = res.data?.favorites ?? res.data?.data ?? res.data;
  if (!Array.isArray(data)) return [];
  return data
    .map((item) => {
      if (typeof item === 'object' && item !== null) {
        return String(item.id ?? item.propertyId ?? item.pId ?? item.property_id ?? '');
      }
      return String(item ?? '');
    })
    .filter(Boolean);
}

export async function addToFavorites(customerId, propertyId) {
  const res = await apiClient.post(`/Customer/${customerId}/favorites/${propertyId}`, {
    customerId,
    propertyId,
  });
  return res.data;
}

export async function removeFromFavorites(customerId, propertyId) {
  const res = await apiClient.delete(`/Customer/${customerId}/favorites/${propertyId}`);
  return res.data;
}

// ==========================================
// 3. CUSTOMER AUTH, REGISTRATION & PROFILE
// ==========================================

export async function sendCustomerOtp(mobileNo) {
  const res = await apiClient.post('/Customer/SendOTP', null, {
    params: { MobileNo: mobileNo },
  });
  return res.data;
}

export async function verifyCustomerOtpAndLogin(mobileNo, otp) {
  const res = await apiClient.post('/Customer/VerifyOTPandLogin', null, {
    params: { MobileNo: mobileNo, otp },
  });
  return res.data;
}

export async function sendCustomerRegOtp(mobileNo) {
  const res = await apiClient.get('/Customer/sendOtpForRegistration', {
    params: { MobileNo: mobileNo },
  });
  return res.data;
}

export async function verifyCustomerRegOtp(mobileNo, otp) {
  const res = await apiClient.post('/Customer/verifyOtpForRegistration', null, {
    params: { MobileNo: mobileNo, otp },
  });
  return res.data;
}

export async function registerCustomer({ name, adrs, email, mobile }) {
  const res = await apiClient.post('/Customer/SignUp', null, {
    params: { name, adrs, email, mobile },
  });
  return res.data;
}

export async function updateCustomerProfile(cId, payload) {
  const res = await apiClient.put(`/Customer/UpdateCustomer/${cId}`, payload);
  return res.data;
}

// ==========================================
// 4. PARTNER (AREA ADMIN & CHANNEL PARTNER) AUTH & REGISTRATION
// ==========================================

export async function sendPartnerOtp(mobileNo, role = 'area_admin') {
  const prefix = role === 'channel_partner' ? '/AgentUser' : '/AreaAdmin';
  const res = await apiClient.post(`${prefix}/SendOTP`, null, {
    params: { MobileNo: mobileNo },
  });
  return res.data;
}

export async function verifyPartnerOtpAndLogin(mobileNo, otp, role = 'area_admin') {
  const prefix = role === 'channel_partner' ? '/AgentUser' : '/AreaAdmin';
  const res = await apiClient.post(`${prefix}/VerifyOTPandLogin`, null, {
    params: { MobileNo: mobileNo, otp },
  });
  return res.data;
}

export async function registerPartner(payload, role = 'area_admin') {
  const prefix = role === 'channel_partner' ? '/AgentUser' : '/AreaAdmin';
  const formData = new FormData();
  Object.entries(payload || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null) {
      formData.append(k, String(v));
    }
  });
  // Attach minimal 1x1 PNG placeholder for required Spring Boot MultipartFile parts if not provided
  const emptyPng = new Blob(
    [
      new Uint8Array([
        137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 1, 0, 0, 0, 1, 8, 6,
        0, 0, 0, 31, 21, 196, 137, 0, 0, 0, 10, 73, 68, 65, 84, 120, 156, 99, 0, 1, 0, 0, 5, 0, 1,
        13, 10, 45, 180, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130,
      ]),
    ],
    { type: 'image/png' }
  );
  if (!formData.has('aadharCardPhoto')) formData.append('aadharCardPhoto', emptyPng, 'aadhar.png');
  if (!formData.has('reraCertificationPhoto'))
    formData.append('reraCertificationPhoto', emptyPng, 'rera.png');
  if (!formData.has('photo')) formData.append('photo', emptyPng, 'photo.png');

  const res = await axios.post(`${API_BASE_URL}${prefix}/SignUp`, formData, {
    timeout: 60000,
    headers: { Accept: 'application/json' },
  });
  return res.data;
}

export async function fetchAreaAdminById(amId) {
  const cleanId = String(amId ?? '').trim();
  if (!cleanId || /^\d+$/.test(cleanId)) return null;
  try {
    const res = await apiClient.get(`/AreaAdmin/GetByAmId/${encodeURIComponent(cleanId)}`);
    return res.data?.data ?? null;
  } catch (error) {
    if (error?.response?.status === 404) return null;
    throw error;
  }
}

export async function updateAreaAdminProfile(amId, payload = {}) {
  const cleanId = String(amId ?? '').trim();
  if (!cleanId) throw new Error('Missing Area Admin ID');
  const params = {};
  if (payload.name !== undefined) params.name = payload.name;
  if (payload.mobileAlt !== undefined) params.mobileAlt = payload.mobileAlt;
  if (payload.area !== undefined) params.area = payload.area;
  if (payload.industryFocus !== undefined) params.industryFocus = payload.industryFocus;
  if (payload.propertyFocus !== undefined) params.propertyFocus = payload.propertyFocus;
  const res = await apiClient.put(
    `/AreaAdmin/updateAreaAdminDetails/${encodeURIComponent(cleanId)}`,
    null,
    { params }
  );
  return res.data?.data ?? res.data;
}

export async function fetchChannelPartnerById(cpId) {
  const cleanId = String(cpId ?? '').trim();
  if (!cleanId) return null;
  try {
    const res = await apiClient.get(`/AgentUser/GetBycpId/${encodeURIComponent(cleanId)}`);
    return res.data?.data?.data ?? res.data?.data ?? null;
  } catch (error) {
    if (error?.response?.status === 404) return null;
    throw error;
  }
}

export async function fetchChannelPartnersByAreaAdmin(state, district, status = 'Y') {
  const cleanState = String(state ?? '').trim();
  const cleanDistrict = String(district ?? '').trim();
  if (!cleanState || !cleanDistrict) return [];
  try {
    const res = await apiClient.get(
      `/AgentUser/getAgentsByStatusAndLocation/${encodeURIComponent(status)}/${encodeURIComponent(cleanState)}/${encodeURIComponent(cleanDistrict)}`
    );
    const data = res.data?.data?.data ?? res.data?.data ?? res.data;
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// ==========================================
// 5. PARTNER & AREA ADMIN CRM LEADS
// ==========================================

const LEAD_STATUS_TO_BACKEND = {
  new: 'Proccessing',
  proccessing: 'Proccessing',
  processing: 'Proccessing',
  hot: 'Hot',
  warm: 'Warm',
  cold: 'Cold',
  'site visit': 'CloseToVisit',
  closetovisit: 'CloseToVisit',
  closed: 'Complete',
  complete: 'Complete',
  cancel: 'Cancel',
};

export function toBackendLeadStatus(status) {
  const key = String(status || '').trim().toLowerCase();
  return LEAD_STATUS_TO_BACKEND[key] || status || 'Hot';
}

export async function fetchPartnerOwnLeads(partnerId, role = 'area_admin') {
  const cleanId = String(partnerId ?? '').trim();
  if (!cleanId || /^\d+$/.test(cleanId)) return [];
  try {
    if (role === 'channel_partner') {
      const res = await apiClient.get('/Leads/getOwnLeadByAgent', {
        params: { cpId: cleanId },
      });
      const data = res.data?.data ?? res.data?.leads ?? res.data;
      return Array.isArray(data) ? data : [];
    }
    const res = await apiClient.get('/Leads/getOwnLeadByAreaAdmin', {
      params: { amId: cleanId },
    });
    const data = res.data?.data ?? res.data?.leads ?? res.data?.result ?? res.data;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    if (error?.response?.status === 404) return [];
    throw error;
  }
}

export async function fetchPartnerLeadsByStatus(partnerId, status, role = 'area_admin') {
  const cleanId = String(partnerId ?? '').trim();
  if (!cleanId || /^\d+$/.test(cleanId)) return [];
  const backendStatus = toBackendLeadStatus(status);
  try {
    const res =
      role === 'channel_partner'
        ? await apiClient.get('/Leads/getLeadsByAgentCpIdAndStatus', {
            params: { cpId: cleanId, status: backendStatus },
          })
        : await apiClient.get(
            `/Leads/getLeadsByAssingByAndStatus/${encodeURIComponent(cleanId)}/${encodeURIComponent(backendStatus)}`
          );
    const data = res.data?.data ?? res.data;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    if (error?.response?.status === 404) {
      return [];
    }
    throw error;
  }
}

export async function fetchUnassignedDistrictInquiries(
  stateName = '',
  districtName = '',
  leadFlag = false
) {
  if (!stateName || !districtName) return [];
  try {
    const res = await apiClient.get(
      `/Customer/getInquiriesByStateDistrict/${encodeURIComponent(stateName)}/${encodeURIComponent(districtName)}`,
      { params: { leadFlag } }
    );
    const data = res.data?.data ?? res.data;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    if (error?.response?.status === 404) {
      return [];
    }
    throw error;
  }
}

export async function createPartnerLead(payload) {
  const isChannelPartner = payload.role === 'channel_partner' || (!payload.amId && Boolean(payload.cpId));
  const leadBody = {
    name: payload.customerName || payload.name || '',
    mobile: payload.mobileNo || payload.mobile || '',
    email: payload.email || '',
    propertyName: payload.propertyTitle || payload.propertyName || '',
    propertyAddress: payload.propertyAddress || '',
    areaPreference: payload.areaPreference || '',
    category: payload.propertyType || payload.category || 'Residential',
    categoryType: payload.propertyType || payload.categoryType || 'Apartment',
    minBudget: payload.budget || payload.minBudget || '',
    maxBudget: payload.budget || payload.maxBudget || '',
    adrs: payload.notes || payload.adrs || '',
    status: toBackendLeadStatus(payload.status || 'Hot'),
    addedByCpId: isChannelPartner ? (payload.cpId || payload.addedByCpId || null) : null,
    addedByAmId: !isChannelPartner ? (payload.amId || payload.addedByAmId || null) : null,
  };
  const res = await apiClient.post('/Leads/saveOwnLead', leadBody);
  return res.data;
}

export async function updateLeadStatus(leadId, status) {
  const backendStatus = toBackendLeadStatus(status);
  const res = await apiClient.put(`/Leads/updateLeadStatus/${leadId}`, null, {
    params: { status: backendStatus },
  });
  return res.data;
}

export async function addLeadNote(leadId, note, addedBy, areaAdminAMid = '') {
  const now = new Date();
  const date = now.toISOString().split('T')[0];
  const time = now.toTimeString().slice(0, 8);
  const params = {
    visitType: 'Call',
    title: 'Follow-up Note',
    remark: note,
    date,
    time,
    agentUserId: addedBy || '',
  };
  if (areaAdminAMid) {
    params.areaAdminAMid = areaAdminAMid;
  }
  const res = await apiClient.post(`/Leads/${leadId}/saveNotes`, null, { params });
  return res.data;
}

export async function assignLeadToPartner(inquiryId, cpId, areaAdminId = '') {
  if (!inquiryId) {
    throw new Error('Missing inquiryId for lead assignment.');
  }
  const params = {
    inquiryId,
    assignedAgentId: cpId,
    areaAdminId: String(areaAdminId || cpId || '').trim(),
  };
  const res = await apiClient.post('/Leads/saveLead', {}, { params });
  return res.data;
}