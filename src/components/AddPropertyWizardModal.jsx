import { useEffect, useState } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Upload,
  MapPin,
  CheckCircle2,
  Building2,
  Trash2,
} from 'lucide-react';
import { createPropertyListing, updatePropertyListing } from '../api/propsarthiApi';
import { INDIA_STATES_DISTRICTS } from '../data/indiaStatesDistricts';

const RESIDENTIAL_TYPES = [
  'Flat/Apartment',
  'Independent House / Villa',
  'Independent / Builder Floor',
  '1 RK/ Studio Apartment',
  'Serviced Apartment',
  'Farmhouse',
  'Plot / Land',
];

const COMMERCIAL_TYPES = [
  'Office',
  'Retail / Shop',
  'Plot / Land',
  'Storage / Warehouse',
  'Industry / Factory',
  'Hospitality',
  'Other',
];

const BHK_OPTIONS = ['1 BHK', '2 BHK', '3 BHK', '4 BHK', '5 BHK+'];
const AREA_UNITS = ['sq.ft.', 'sq.yards', 'sq.m.', 'acres', 'hectares'];
const OTHER_ROOMS = ['Pooja Room', 'Study Room', 'Servant Room', 'Store Room'];
const HIGHLIGHTS = [
  'Corner Property',
  'Park Facing',
  'Main Road Facing',
  'Vastu Compliant',
  'Gated Society',
  '24x7 Security',
  'Power Backup',
];
const FLOOR_OPTIONS = [
  'Basement',
  'Lower Ground',
  'Ground',
  ...Array.from({ length: 30 }, (_, i) => String(i + 1)),
];

export default function AddPropertyWizardModal({
  isOpen,
  onClose,
  partnerId,
  defaultStateName = 'Maharashtra',
  defaultDistrictName = 'Nagpur',
  initialProperty = null,
  onSuccess,
}) {
  const isEdit = Boolean(initialProperty?.id);
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [form, setForm] = useState({
    // Step 1
    purpose: 'Sell',
    kind: 'Residential',
    propertyType: 'Flat/Apartment',
    // Step 2
    stateName: defaultStateName,
    districtName: defaultDistrictName,
    city: defaultDistrictName || '',
    locality: '',
    subLocality: '',
    society: '',
    project: '',
    houseNo: '',
    latitude: '',
    longitude: '',
    // Step 3
    bhkType: '2 BHK',
    bedrooms: '2',
    bathrooms: '2',
    balconies: '1',
    builderFloorType: '',
    carpetArea: '',
    carpetAreaUnit: 'sq.ft.',
    builtUpArea: '',
    builtUpAreaUnit: 'sq.ft.',
    superBuiltUpArea: '',
    superBuiltUpAreaUnit: 'sq.ft.',
    plotArea: '',
    plotAreaUnit: 'sq.ft.',
    otherRooms: [],
    furnishing: 'Un-furnished',
    coveredParking: 0,
    openParking: 0,
    totalFloors: '',
    propertyOnFloor: '',
    availabilityStatus: 'Ready to move',
    possessionBy: '',
    ageOfProperty: '0-1 years',
    availableFrom: '',
    willingToRentTo: 'Anyone',
    openSides: '',
    washroomFacility: '',
    conferenceRoom: '',
    liftFacility: '',
    parkingFacility: '',
    furnishingFacility: '',
    washroomType: '',
    shopParkingType: '',
    warehouseWashrooms: '',
    highlights: [],
    // Step 4
    videoLink: '',
    // Step 5
    expectedPrice: '',
    pricePerSqFt: '',
    allInclusivePrice: false,
    taxExcluded: false,
    priceNegotiable: false,
    maintenanceMonthly: '',
    expectedRentalIncome: '',
    bookingAmount: '',
    annualDues: '',
    membershipCharge: '',
    expectedRent: '',
    electricityWaterExcluded: false,
    maintenanceAmount: '',
    maintenancePeriod: 'Monthly',
    bookingAmountRent: '',
    securityDeposit: '',
    securityDepositType: 'Fixed',
    rentPricePerSqFt: '',
    ownershipType: 'Freehold',
    approvedBy: '',
    isPreLeased: '',
    brokersAllowed: 'Y',
    description: '',
  });

  const [photos, setPhotos] = useState([]);
  const [brochurePdf, setBrochurePdf] = useState(null);
  const [reraQrCode, setReraQrCode] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setErrorMsg('');
    setPhotos([]);
    setBrochurePdf(null);
    setReraQrCode(null);

    if (initialProperty) {
      const p = initialProperty;
      const splitArea = (val) => {
        if (!val) return { num: '', unit: 'sq.ft.' };
        const parts = String(val).trim().split(/\s+/);
        return { num: parts[0] || '', unit: parts[1] || 'sq.ft.' };
      };
      const carpet = splitArea(p.carpetArea);
      const builtUp = splitArea(p.builtupArea || p.builtUpArea);
      const superBuilt = splitArea(p.superBuiltupArea || p.superBuiltUpArea);
      const plot = splitArea(p.plotArea);
      const csv = (v) =>
        Array.isArray(v)
          ? v
          : typeof v === 'string' && v.trim()
          ? v.split(',').map((s) => s.trim()).filter(Boolean)
          : [];

      setForm((prev) => ({
        ...prev,
        purpose: p.purpose || 'Sell',
        kind: p.kind || 'Residential',
        propertyType: p.propertyType || 'Flat/Apartment',
        stateName: p.stateName || p.state || defaultStateName,
        districtName: p.districtName || p.district || defaultDistrictName,
        city: p.location || p.city || defaultDistrictName || '',
        locality: p.area || p.locality || '',
        subLocality: p.subLocality || '',
        society: p.title || p.society || '',
        project: p.project || '',
        houseNo: p.houseNo || '',
        latitude: p.lat ? String(p.lat) : '',
        longitude: p.longi ? String(p.longi) : '',
        bhkType: p.bhkType || p.bhkConfiguration || '2 BHK',
        bedrooms: p.noOfBedrooms ? String(p.noOfBedrooms) : '2',
        bathrooms: p.noOfBathroom ? String(p.noOfBathroom) : '2',
        balconies: p.titnoOfBalconies ? String(p.titnoOfBalconies) : '1',
        carpetArea: carpet.num,
        carpetAreaUnit: carpet.unit,
        builtUpArea: builtUp.num,
        builtUpAreaUnit: builtUp.unit,
        superBuiltUpArea: superBuilt.num,
        superBuiltUpAreaUnit: superBuilt.unit,
        plotArea: plot.num,
        plotAreaUnit: plot.unit,
        otherRooms: csv(p.otherRooms),
        furnishing:
          p.furnishingStatus === 'FURNISHED'
            ? 'Furnished'
            : p.furnishingStatus === 'SEMI_FURNISHED'
            ? 'Semi-furnished'
            : p.furnishing || 'Un-furnished',
        coveredParking: Number(p.coveredParking || 0),
        openParking: Number(p.openParking || 0),
        totalFloors: p.totalFloorInBuilding ? String(p.totalFloorInBuilding) : '',
        propertyOnFloor: p.propertyLocatedOnFloor ? String(p.propertyLocatedOnFloor) : '',
        availabilityStatus:
          p.constructionStatus === 'READY_TO_MOVE'
            ? 'Ready to move'
            : p.availabilityStatus || 'Ready to move',
        ageOfProperty: p.ageOfProperty || p.ageOfPropertyYears || '0-1 years',
        availableFrom: p.availableFrom || '',
        willingToRentTo: p.willingToRentTo || 'Anyone',
        highlights: csv(p.highlights || p.amenities),
        videoLink: p.videoLink || '',
        expectedPrice: p.price ? String(p.price) : '',
        pricePerSqFt: p.pricePerSqFt ? String(p.pricePerSqFt) : '',
        allInclusivePrice: p.allIncluivePrice === 'Y',
        taxExcluded: p.taxAndGovChargesExcl === 'Y',
        priceNegotiable: p.priceNegotable === 'Y',
        maintenanceMonthly: p.maintenanceMonthly ? String(p.maintenanceMonthly) : '',
        bookingAmount: p.bookingAmount ? String(p.bookingAmount) : '',
        expectedRent: p.expectedRent ? String(p.expectedRent) : '',
        securityDeposit: p.securityDeposit ? String(p.securityDeposit) : '',
        ownershipType: p.ownershipType || 'Freehold',
        description: p.description || '',
      }));
    }
  }, [isOpen, initialProperty, defaultStateName, defaultDistrictName]);

  if (!isOpen) return null;

  const propertyTypes = form.kind === 'Commercial' ? COMMERCIAL_TYPES : RESIDENTIAL_TYPES;
  const districts = INDIA_STATES_DISTRICTS[form.stateName] || [];
  const isPlot = form.propertyType === 'Plot / Land';
  const isCommercial = form.kind === 'Commercial';
  const isRent = form.purpose === 'Rent';

  const toggleArrayItem = (field, value) => {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((x) => x !== value) : [...prev[field], value],
      };
    });
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        }));
        setErrorMsg('');
      },
      () => setErrorMsg('Unable to fetch current location. Please enter manually.')
    );
  };

  const validateStep = () => {
    setErrorMsg('');
    if (step === 1) {
      if (!form.purpose || !form.kind || !form.propertyType) {
        setErrorMsg('Please select Purpose, Category, and Property Type.');
        return false;
      }
    } else if (step === 2) {
      if (!form.stateName || !form.districtName || !form.city.trim() || !form.locality.trim()) {
        setErrorMsg('Please fill State, District, City, and Locality.');
        return false;
      }
    } else if (step === 5) {
      if (!isRent && !form.expectedPrice) {
        setErrorMsg('Please enter Expected Price.');
        return false;
      }
      if (isRent && !form.expectedRent) {
        setErrorMsg('Please enter Expected Rent.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep()) setStep((s) => Math.min(5, s + 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep()) return;

    setSubmitting(true);
    setErrorMsg('');
    try {
      const fd = new FormData();
      const yn = (val) => (val ? 'Y' : 'N');
      const areaWithUnit = (val, unit) => (val ? `${val} ${unit}` : '');
      const constructionStatus =
        form.availabilityStatus === 'Ready to move' ? 'READY_TO_MOVE' : 'UNDER_CONSTRUCTION';

      const fields = {
        title: form.society.trim() || form.project.trim() || `${form.propertyType} in ${form.locality}`,
        price: form.expectedPrice ? String(Math.round(Number(form.expectedPrice))) : '',
        location: form.city.trim(),
        lat: form.latitude,
        longi: form.longitude,
        area: form.locality.trim(),
        propertyType: form.propertyType,
        bhkConfiguration:
          form.bhkType || (form.bedrooms ? `${form.bedrooms} BHK` : ''),
        FurnishingStatus: form.furnishing.toUpperCase().replaceAll('-', '_'),
        ConstructionStatus: constructionStatus,
        Amenities: form.highlights.join(','),
        ageOfProperty: form.ageOfProperty,
        allIncluivePrice: yn(form.allInclusivePrice),
        priceNegotable: yn(form.priceNegotiable),
        taxAndGovChargesExcl: yn(form.taxExcluded),
        carpetArea: areaWithUnit(form.carpetArea, form.carpetAreaUnit),
        builtupArea: areaWithUnit(form.builtUpArea, form.builtUpAreaUnit),
        superBuiltupArea: areaWithUnit(form.superBuiltUpArea, form.superBuiltUpAreaUnit),
        noOfBedrooms: form.bedrooms,
        noOfBathroom: form.bathrooms,
        titnoOfBalconies: form.balconies,
        coveredParking: String(form.coveredParking),
        openParking: String(form.openParking),
        totalFloorInBuilding: form.totalFloors,
        propertyLocatedOnFloor: form.propertyOnFloor,
        ownershipType: form.ownershipType,
        description: form.description.trim(),
        state: form.stateName,
        stateName: form.stateName,
        district: form.districtName,
        districtName: form.districtName,
        videoLink: form.videoLink.trim(),
        purpose: form.purpose,
        kind: form.kind,
        project: form.project.trim(),
        houseNo: form.houseNo.trim(),
        subLocality: form.subLocality.trim(),
        pricePerSqFt: form.pricePerSqFt,
        maintenanceMonthly: form.maintenanceMonthly,
        expectedRentalIncome: form.expectedRentalIncome,
        bookingAmount: form.bookingAmount,
        annualDues: form.annualDues,
        membershipCharge: form.membershipCharge,
        expectedRent: form.expectedRent,
        electricityWaterExcluded: yn(form.electricityWaterExcluded),
        rentPricePerSqFt: form.rentPricePerSqFt,
        maintenanceAmount: form.maintenanceAmount,
        maintenancePeriod: form.maintenancePeriod,
        bookingAmountRent: form.bookingAmountRent,
        securityDeposit: form.securityDeposit,
        securityDepositType: form.securityDepositType,
        availabilityStatus: form.availabilityStatus,
        possessionBy: form.possessionBy,
        availableFrom: form.availableFrom,
        willingToRentTo: form.willingToRentTo,
        builderFloorType: form.builderFloorType,
        bhkType: form.bhkType,
        plotArea: areaWithUnit(form.plotArea, form.plotAreaUnit),
        otherRooms: form.otherRooms.join(','),
        highlights: form.highlights.join(','),
        openSides: form.openSides,
        ageOfPropertyYears: form.ageOfProperty,
        washroomFacility: form.washroomFacility,
        furnishingFacility: form.furnishingFacility,
        liftFacility: form.liftFacility,
        parkingFacility: form.parkingFacility,
        washroomType: form.washroomType,
        shopParkingType: form.shopParkingType,
        warehouseWashrooms: form.warehouseWashrooms,
        ownershipCoopSociety:
          form.ownershipType === 'Co-operative society' ? form.ownershipType : '',
        approvedBy: form.approvedBy,
        isPreLeased: form.isPreLeased,
        areaAdminAmId: partnerId,
      };

      Object.entries(fields).forEach(([k, v]) => {
        if (v !== undefined && v !== null && String(v).trim() !== '') {
          fd.append(k, String(v));
        }
      });

      photos.forEach((file) => fd.append('photos', file));
      if (brochurePdf) fd.append('brochurePdf', brochurePdf);
      if (reraQrCode) fd.append('reraQrCode', reraQrCode);

      if (isEdit) {
        await updatePropertyListing(partnerId, initialProperty.id, fd);
      } else {
        await createPropertyListing(partnerId, fd);
      }
      onSuccess?.(isEdit);
      onClose();
    } catch (err) {
      const data = err?.response?.data;
      const msg =
        data?.message ||
        data?.error ||
        (typeof data === 'string' && data.trim() ? data : '') ||
        err?.message ||
        'Could not create property listing. Please check details.';
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-sm sm:p-6">
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B2559] text-[#F5B800]">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#0B2559]">
                {isEdit ? 'Edit Property' : 'List New Property'}
              </h3>
              <p className="text-xs text-slate-500">Step {step} of 5</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Stepper Bar */}
        <div className="grid grid-cols-5 gap-1 bg-slate-50 px-6 py-2.5">
          {['Basic Info', 'Location', 'Profile', 'Photos', 'Pricing'].map((label, idx) => {
            const num = idx + 1;
            const active = step === num;
            const done = step > num;
            return (
              <button
                key={label}
                type="button"
                onClick={() => num < step && setStep(num)}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#0B2559] text-white'
                    : done
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'text-slate-400'
                }`}
              >
                {done && <CheckCircle2 className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">{label}</span>
                <span className="sm:hidden">{num}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto p-6">
          {errorMsg && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
              {errorMsg}
            </div>
          )}

          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  I want to
                </label>
                <div className="flex gap-3">
                  {['Sell', 'Rent'].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setForm({ ...form, purpose: p })}
                      className={`flex-1 rounded-xl border py-2.5 text-sm font-bold transition ${
                        form.purpose === p
                          ? 'border-[#0B2559] bg-[#0B2559] text-white'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Property Category
                </label>
                <div className="flex gap-3">
                  {['Residential', 'Commercial'].map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          kind: k,
                          propertyType: k === 'Commercial' ? COMMERCIAL_TYPES[0] : RESIDENTIAL_TYPES[0],
                        })
                      }
                      className={`flex-1 rounded-xl border py-2.5 text-sm font-bold transition ${
                        form.kind === k
                          ? 'border-[#0B2559] bg-[#0B2559] text-white'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {k}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Property Type
                </label>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {propertyTypes.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setForm({ ...form, propertyType: type })}
                      className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                        form.propertyType === type
                          ? 'border-[#0B2559] bg-[#0B2559]/10 text-[#0B2559]'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">State *</label>
                <select
                  value={form.stateName}
                  onChange={(e) =>
                    setForm({ ...form, stateName: e.target.value, districtName: '' })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0B2559]"
                >
                  <option value="">Select State</option>
                  {Object.keys(INDIA_STATES_DISTRICTS).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">District *</label>
                <select
                  value={form.districtName}
                  onChange={(e) => setForm({ ...form, districtName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0B2559]"
                >
                  <option value="">Select District</option>
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">City *</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="e.g. Nagpur"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0B2559]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Locality *</label>
                <input
                  type="text"
                  value={form.locality}
                  onChange={(e) => setForm({ ...form, locality: e.target.value })}
                  placeholder="e.g. Dharampeth"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0B2559]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Sub-Locality (optional)
                </label>
                <input
                  type="text"
                  value={form.subLocality}
                  onChange={(e) => setForm({ ...form, subLocality: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0B2559]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  {isCommercial ? 'Project / Building Name' : 'Society / Apartment Name'}
                </label>
                <input
                  type="text"
                  value={isCommercial ? form.project : form.society}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      [isCommercial ? 'project' : 'society']: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0B2559]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  House / Flat No. (optional)
                </label>
                <input
                  type="text"
                  value={form.houseNo}
                  onChange={(e) => setForm({ ...form, houseNo: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0B2559]"
                />
              </div>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Latitude</label>
                  <input
                    type="text"
                    value={form.latitude}
                    onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                    placeholder="21.1458"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                  />
                </div>
                <div className="flex-1">
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Longitude</label>
                  <input
                    type="text"
                    value={form.longitude}
                    onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                    placeholder="79.0882"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  title="Use Current Location"
                  className="rounded-xl border border-slate-200 p-2.5 text-[#0B2559] hover:bg-slate-50"
                >
                  <MapPin className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="space-y-4">
              {!isCommercial && !isPlot && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    BHK Configuration
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {BHK_OPTIONS.map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setForm({ ...form, bhkType: b })}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                          form.bhkType === b
                            ? 'border-[#0B2559] bg-[#0B2559] text-white'
                            : 'border-slate-200 text-slate-700'
                        }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!isCommercial && !isPlot && (
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Bedrooms</label>
                    <input
                      type="number"
                      min="0"
                      value={form.bedrooms}
                      onChange={(e) => setForm({ ...form, bedrooms: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Bathrooms</label>
                    <input
                      type="number"
                      min="0"
                      value={form.bathrooms}
                      onChange={(e) => setForm({ ...form, bathrooms: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Balconies</label>
                    <input
                      type="number"
                      min="0"
                      value={form.balconies}
                      onChange={(e) => setForm({ ...form, balconies: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {!isPlot && (
                  <>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="mb-1 block text-xs font-semibold text-slate-600">Carpet Area</label>
                        <input
                          type="number"
                          value={form.carpetArea}
                          onChange={(e) => setForm({ ...form, carpetArea: e.target.value })}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                        />
                      </div>
                      <div className="w-24">
                        <label className="mb-1 block text-xs font-semibold text-slate-600">Unit</label>
                        <select
                          value={form.carpetAreaUnit}
                          onChange={(e) => setForm({ ...form, carpetAreaUnit: e.target.value })}
                          className="w-full rounded-xl border border-slate-200 px-2 py-2 text-sm outline-none"
                        >
                          {AREA_UNITS.map((u) => (
                            <option key={u} value={u}>{u}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="mb-1 block text-xs font-semibold text-slate-600">Built-up Area</label>
                        <input
                          type="number"
                          value={form.builtUpArea}
                          onChange={(e) => setForm({ ...form, builtUpArea: e.target.value })}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                        />
                      </div>
                      <div className="w-24">
                        <label className="mb-1 block text-xs font-semibold text-slate-600">Unit</label>
                        <select
                          value={form.builtUpAreaUnit}
                          onChange={(e) => setForm({ ...form, builtUpAreaUnit: e.target.value })}
                          className="w-full rounded-xl border border-slate-200 px-2 py-2 text-sm outline-none"
                        >
                          {AREA_UNITS.map((u) => (
                            <option key={u} value={u}>{u}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </>
                )}

                {isPlot && (
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <label className="mb-1 block text-xs font-semibold text-slate-600">Plot Area</label>
                      <input
                        type="number"
                        value={form.plotArea}
                        onChange={(e) => setForm({ ...form, plotArea: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                      />
                    </div>
                    <div className="w-24">
                      <label className="mb-1 block text-xs font-semibold text-slate-600">Unit</label>
                      <select
                        value={form.plotAreaUnit}
                        onChange={(e) => setForm({ ...form, plotAreaUnit: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 px-2 py-2 text-sm outline-none"
                      >
                        {AREA_UNITS.map((u) => (
                          <option key={u} value={u}>{u}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {!isPlot && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Furnishing</label>
                    <select
                      value={form.furnishing}
                      onChange={(e) => setForm({ ...form, furnishing: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                    >
                      <option value="Furnished">Furnished</option>
                      <option value="Semi-furnished">Semi-furnished</option>
                      <option value="Un-furnished">Un-furnished</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Total Floors</label>
                    <input
                      type="number"
                      min="0"
                      value={form.totalFloors}
                      onChange={(e) => setForm({ ...form, totalFloors: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Property on Floor</label>
                    <select
                      value={form.propertyOnFloor}
                      onChange={(e) => setForm({ ...form, propertyOnFloor: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                    >
                      <option value="">Select</option>
                      {FLOOR_OPTIONS.map((f) => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Availability Status</label>
                  <select
                    value={form.availabilityStatus}
                    onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                  >
                    <option value="Ready to move">Ready to move</option>
                    <option value="Under construction">Under construction</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Age of Property</label>
                  <select
                    value={form.ageOfProperty}
                    onChange={(e) => setForm({ ...form, ageOfProperty: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                  >
                    <option value="0-1 years">0-1 years</option>
                    <option value="1-5 years">1-5 years</option>
                    <option value="5-10 years">5-10 years</option>
                    <option value="10+ years">10+ years</option>
                  </select>
                </div>
              </div>

              {isRent && !isCommercial && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Available From</label>
                    <input
                      type="date"
                      value={form.availableFrom}
                      onChange={(e) => setForm({ ...form, availableFrom: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Willing to Rent To</label>
                    <select
                      value={form.willingToRentTo}
                      onChange={(e) => setForm({ ...form, willingToRentTo: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                    >
                      {['Anyone', 'Family', 'Single men', 'Single women', 'Company leasing'].map((w) => (
                        <option key={w} value={w}>{w}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">Other Rooms</label>
                <div className="flex flex-wrap gap-2">
                  {OTHER_ROOMS.map((room) => (
                    <button
                      key={room}
                      type="button"
                      onClick={() => toggleArrayItem('otherRooms', room)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                        form.otherRooms.includes(room)
                          ? 'border-[#0B2559] bg-[#0B2559] text-white'
                          : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      {room}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Highlights & Amenities
                </label>
                <div className="flex flex-wrap gap-2">
                  {HIGHLIGHTS.map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => toggleArrayItem('highlights', h)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                        form.highlights.includes(h)
                          ? 'border-[#0B2559] bg-[#0B2559] text-white'
                          : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Property Photos (multiple)
                </label>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 p-6 text-center hover:border-[#0B2559]">
                  <Upload className="h-6 w-6 text-slate-400" />
                  <span className="mt-2 text-xs font-semibold text-slate-600">
                    Click to select images (PNG, JPG, WEBP)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      setPhotos((prev) => [...prev, ...files]);
                    }}
                  />
                </label>
                {photos.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {photos.map((file, idx) => (
                      <div key={idx} className="relative rounded-lg border border-slate-200 p-1">
                        <img
                          src={URL.createObjectURL(file)}
                          alt={file.name}
                          className="h-20 w-full rounded object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute right-1.5 top-1.5 rounded-full bg-red-600 p-1 text-white"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Video Link (YouTube / Drive, optional)
                </label>
                <input
                  type="url"
                  value={form.videoLink}
                  onChange={(e) => setForm({ ...form, videoLink: e.target.value })}
                  placeholder="https://youtube.com/..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Brochure PDF (optional)
                  </label>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => setBrochurePdf(e.target.files?.[0] || null)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    RERA QR / Document (optional)
                  </label>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={(e) => setReraQrCode(e.target.files?.[0] || null)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 5 */}
          {step === 5 && (
            <div className="space-y-4">
              {!isRent ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Expected Price (₹) *
                    </label>
                    <input
                      type="number"
                      value={form.expectedPrice}
                      onChange={(e) => setForm({ ...form, expectedPrice: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Price per sq.ft. (₹)
                    </label>
                    <input
                      type="number"
                      value={form.pricePerSqFt}
                      onChange={(e) => setForm({ ...form, pricePerSqFt: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Booking Amount (₹)
                    </label>
                    <input
                      type="number"
                      value={form.bookingAmount}
                      onChange={(e) => setForm({ ...form, bookingAmount: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Maintenance Monthly (₹)
                    </label>
                    <input
                      type="number"
                      value={form.maintenanceMonthly}
                      onChange={(e) => setForm({ ...form, maintenanceMonthly: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Expected Rent (₹/month) *
                    </label>
                    <input
                      type="number"
                      value={form.expectedRent}
                      onChange={(e) => setForm({ ...form, expectedRent: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Security Deposit (₹)
                    </label>
                    <input
                      type="number"
                      value={form.securityDeposit}
                      onChange={(e) => setForm({ ...form, securityDeposit: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.priceNegotiable}
                    onChange={(e) => setForm({ ...form, priceNegotiable: e.target.checked })}
                  />
                  Price Negotiable
                </label>
                {!isRent && (
                  <>
                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={form.allInclusivePrice}
                        onChange={(e) => setForm({ ...form, allInclusivePrice: e.target.checked })}
                      />
                      All Inclusive Price
                    </label>
                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={form.taxExcluded}
                        onChange={(e) => setForm({ ...form, taxExcluded: e.target.checked })}
                      />
                      Tax & Govt Charges Excluded
                    </label>
                  </>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Ownership Type</label>
                  <select
                    value={form.ownershipType}
                    onChange={(e) => setForm({ ...form, ownershipType: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                  >
                    {['Freehold', 'Leasehold', 'Co-operative society', 'Power of Attorney'].map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Brokers Allowed</label>
                  <select
                    value={form.brokersAllowed}
                    onChange={(e) => setForm({ ...form, brokersAllowed: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                  >
                    <option value="Y">Yes</option>
                    <option value="N">No</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe key features, nearby landmarks, and property highlights..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                />
              </div>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
          <button
            type="button"
            disabled={step === 1 || submitting}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </button>

          {step < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1 rounded-xl bg-[#0B2559] px-5 py-2 text-sm font-semibold text-white hover:bg-[#14377a]"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Submit Property'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
