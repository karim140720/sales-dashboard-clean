// Vendor data service for processing and managing vendor information
import { getSheetData } from '../views/dashboard/googleSheets'

// Cache for vendors data
let vendorsCache = []
let vendorsLoading = false
let vendorsLoadPromise = null

// Helper function to format timestamp
const formatTimestamp = (timestamp) => {
  if (!timestamp || timestamp === '0') return 'N/A';
  return new Date(parseInt(timestamp)).toLocaleDateString();
};

// Helper function to get status badge
const getStatusBadge = (status) => {
  switch (status) {
    case 'A':
      return { color: 'success', label: 'Active' };
    case 'D':
      return { color: 'danger', label: 'Disabled' };
    case 'N':
      return { color: 'warning', label: 'New' };
    default:
      return { color: 'secondary', label: status };
  }
};

// Helper function to get plan badge
const getPlanBadge = (plan) => {
  switch (plan) {
    case 'cost':
      return { color: 'info', label: 'Cost Plan' };
    case 'selling':
      return { color: 'primary', label: 'Selling Plan' };
    default:
      return { color: 'secondary', label: plan };
  }
};

// Helper function to parse JSON fields
const parseFields = (fieldsString) => {
  try {
    if (typeof fieldsString === 'object') return fieldsString;
    return JSON.parse(fieldsString || '{}');
  } catch {
    return {};
  }
};

// Helper function to parse state IDs array
const parseStateIds = (stateIdsString) => {
  try {
    return JSON.parse(stateIdsString || '[]');
  } catch {
    return [];
  }
};

class VendorService {
  constructor() {
    this.vendors = vendorsCache;
  }

  // Load vendors from Google Sheets
  async loadVendors() {
    // If already loading, return existing promise
    if (vendorsLoading && vendorsLoadPromise) {
      return vendorsLoadPromise
    }

    // If cache has data, return it
    if (vendorsCache.length > 0) {
      return vendorsCache
    }

    // Start loading
    vendorsLoading = true
    vendorsLoadPromise = this._fetchVendors()

    try {
      const data = await vendorsLoadPromise
      vendorsCache = data
      this.vendors = data
      return data
    } catch (error) {
      console.error('Error loading vendors:', error)
      return []
    } finally {
      vendorsLoading = false
      vendorsLoadPromise = null
    }
  }

  // Internal method to fetch vendors from Google Sheets
  async _fetchVendors() {
    try {
      const sheetData = await getSheetData(null, 'Vendors')
      
      if (!sheetData || sheetData.length === 0) {
        console.warn('No vendor data found in Google Sheets')
        return []
      }

      return sheetData.map(vendor => ({
        ...vendor,
        id: vendor.company_id,
        formattedTimestamp: formatTimestamp(vendor.timestamp),
        statusBadge: getStatusBadge(vendor.status),
        planBadge: getPlanBadge(vendor.plan),
        parsedFields: parseFields(vendor.fields),
        parsedStateIds: parseStateIds(vendor.state_ids),
        hasDocuments: vendor.fields && Object.keys(parseFields(vendor.fields)).length > 0
      }))
    } catch (error) {
      console.error('Error fetching vendors from Google Sheets:', error)
      return []
    }
  }

  // Get all vendors with formatted data
  getAllVendors() {
    // If vendors not loaded yet, return empty array
    // Component should call loadVendors() first
    if (this.vendors.length === 0) {
      return []
    }
    return this.vendors
  }

  // Get vendor by ID
  getVendorById(id) {
    const vendor = this.vendors.find(v => v.company_id === id);
    if (!vendor) return null;

    return {
      ...vendor,
      id: vendor.company_id,
      formattedTimestamp: formatTimestamp(vendor.timestamp),
      statusBadge: getStatusBadge(vendor.status),
      planBadge: getPlanBadge(vendor.plan),
      parsedFields: parseFields(vendor.fields),
      parsedStateIds: parseStateIds(vendor.state_ids),
      hasDocuments: vendor.fields && Object.keys(parseFields(vendor.fields)).length > 0
    };
  }

  // Search vendors by term
  searchVendors(searchTerm) {
    const term = searchTerm.toLowerCase();
    return this.getAllVendors().filter(vendor =>
      vendor.company.toLowerCase().includes(term) ||
      vendor.email.toLowerCase().includes(term) ||
      vendor.phone.includes(term) ||
      vendor.address.toLowerCase().includes(term) ||
      vendor.city.includes(term)
    );
  }

  // Filter vendors by status
  filterVendorsByStatus(status) {
    return this.getAllVendors().filter(vendor => vendor.status === status);
  }

  // Filter vendors by plan
  filterVendorsByPlan(plan) {
    return this.getAllVendors().filter(vendor => vendor.plan === plan);
  }

  // Get vendors with documents
  getVendorsWithDocuments() {
    return this.getAllVendors().filter(vendor => vendor.hasDocuments);
  }

  // Get vendor statistics
  getVendorStats() {
    const vendors = this.getAllVendors();
    return {
      total: vendors.length,
      active: vendors.filter(v => v.status === 'A').length,
      disabled: vendors.filter(v => v.status === 'D').length,
      new: vendors.filter(v => v.status === 'N').length,
      withDocuments: vendors.filter(v => v.hasDocuments).length,
      costPlan: vendors.filter(v => v.plan === 'cost').length,
      sellingPlan: vendors.filter(v => v.plan === 'selling').length
    };
  }

  // Get unique cities
  getUniqueCities() {
    const cities = new Set(this.vendors.map(v => v.city).filter(Boolean));
    return Array.from(cities);
  }

  // Get unique states
  getUniqueStates() {
    const states = new Set(this.vendors.map(v => v.state).filter(Boolean));
    return Array.from(states);
  }

  // Clear cache and force reload
  clearCache() {
    vendorsCache = []
    this.vendors = []
    vendorsLoading = false
    vendorsLoadPromise = null
  }
}

const vendorService = new VendorService();
export default vendorService;
