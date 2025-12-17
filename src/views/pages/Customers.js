import { hasPermission, PERMISSIONS } from '../../context/permissions'
import { hasVisitToday } from '../../utils/visitValidation'
import { parseTimestamp } from '../../utils/dateUtils'
import Select from 'react-select'
import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
const CameraCaptureModal = React.lazy(() => import('../../components/CameraCaptureModal'));
import { generateDailyRecommendations, getDayRecommendations, getRecommendationsByDistrictAndAssignee, generateAssignmentsFromSelection } from '../../utils/dailyAssignmentRecommendation'
// Performance optimization utilities
import { ResponseCache, createDebouncedSearch } from './CustomersOptimizations'
// Background worker utilities for non-blocking operations
import { 
  executeWithConcurrencyLimit, 
  fetchWithRetry, 
  createCancellableTask,
  chunkArray,
  debounce
} from '../../utils/backgroundWorker'

// ========== MIGRATED: Import organized constants and utilities ==========
import {
  noteOptionsList,
  visitOutcomeOptions,
  visitSummaryOptionsMap,
  nextActionOptionsMap,
  PAGE_SIZE,
  onlineOrderUsers,
  PROJECT_START_DATE
} from './Customers/constants'

import {
  getBrowserLocationString,
  getDistanceMeters,
  getDistanceMetersFast,
  areCoordinatesSimilar,
  extractTrackingCoords,
  setModalScrollLock,
  parseDateString,
  formatDateForDisplay,
  tryBothDateFormats,
  getCustomerVisitStats
} from './Customers/utils'
// ========================================================================
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CSpinner,
  CAlert,
  CPagination,
  CPaginationItem,
  CModal,
  CModalHeader,
  CModalBody,
  CModalTitle,
  CModalFooter,
  CButton,
  CFormSelect,
  CFormLabel,
  CFormInput,
} from '@coreui/react'
import { FaEye, FaWhatsapp, FaPhoneAlt, FaUserEdit, FaMapMarkerAlt, FaListAlt, FaPhone } from 'react-icons/fa'
import '../../styles/modern-page.css'; // Modern styling
const CustomerInteractionsDrawer = React.lazy(() => import('./CustomerInteractionsDrawer'));
const IntelligentBundleFlow = React.lazy(() => import('../../components/IntelligentBundleFlow'));
const CustomerInfoModal = React.lazy(() => import('../../components/CustomerInfoModal'));
const CustomerInfoBadge = React.lazy(() => import('../../components/CustomerInfoBadge'));
import googleSheets from '../../views/dashboard/googleSheets'
import CreatableSelect from 'react-select/creatable';
import { useToast } from '../../context/ToastContext'
// ✓ MIGRATED: All utility functions removed - now imported from ./customers/utils
// Functions migrated:
// - getBrowserLocationString, setModalScrollLock (geo.js)
// - getDistanceMeters, getDistanceMetersFast, areCoordinatesSimilar, extractTrackingCoords (geo.js)
// - tryBothDateFormats, parseDateString (date.js)
// - getCustomerVisitStats (customer.js)
// - formatDateForDisplay (date.js)
  // ✓ MIGRATED: All visit option objects removed - now imported from ./customers/constants
  // Objects migrated:
  // - visitOutcomeOptions (visits.js)
  // - visitSummaryOptionsMap (visits.js)
  // - nextActionOptionsMap (visits.js)

const CustomersModern = () => {
  // Get user from auth context (needed early for data fetching)
  const { user, usersList = [] } = useAuth()
  const { toast } = useToast()
  
  // Initialize response cache for API calls
  const responseCacheRef = React.useRef(new ResponseCache(3 * 60 * 1000)) // 3 minute cache

  // --- Table Data (must be declared before any useEffect that uses it) ---
  const [tableData, setTableData] = useState([]);

  // --- Manual Check-In Modal State ---
  const [showManualCheckInModal, setShowManualCheckInModal] = useState(false);
  // State for nearby customers in manual check-in modal
  const [nearbyCustomers, setNearbyCustomers] = useState([]);
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [nearbyError, setNearbyError] = useState(null);

  const [userLocation, setUserLocation] = React.useState('');
  const [showInteractionsDrawer, setShowInteractionsDrawer] = useState(false)
  const [drawerCustomer, setDrawerCustomer] = useState(null)
  const [checkInNote, setCheckInNote] = useState('')
  const [visitOutcome, setVisitOutcome] = useState('');
  const [visitSummary, setVisitSummary] = useState('');
  const [nextAction, setNextAction] = useState('');
  // Daily Assignment Recommendation state
  const [showRecommendationModal, setShowRecommendationModal] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [recommendationLoading, setRecommendationLoading] = useState(false);
  const [selectedRecommendationDate, setSelectedRecommendationDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedRecommendationAssignee, setSelectedRecommendationAssignee] = useState(null);
  const [selectedRecommendationDay, setSelectedRecommendationDay] = useState(1);
  // Removed duplicate confirmation modal - integrated into main recommendation modal
  // Automation settings — keep these configurable for safety
  const [autoGenerateRecommendations, setAutoGenerateRecommendations] = useState(false); // default disabled to avoid frequent blocking runs
  const [autoApplyRecommendations, setAutoApplyRecommendations] = useState(false); // CHANGED: disabled by default to require confirmation
  
  // Customer Info Modal state
  const [showCustomerInfoModal, setShowCustomerInfoModal] = useState(false);
  const [selectedCustomerForInfo, setSelectedCustomerForInfo] = useState(null);
  
  // New: District & Assignee based recommendation system
  const [districtAssigneeGroups, setDistrictAssigneeGroups] = useState(null);
  const [selectedAssignments, setSelectedAssignments] = useState([]);
  const [showDistrictModal, setShowDistrictModal] = useState(false);
  
  // Lightweight cache + refs to avoid re-renders for background recomputation
  const recommendationsRef = React.useRef(null);
  const recommendationSummaryRef = React.useRef(null); // cached summary key to detect changes
  const lastAppliedHashRef = React.useRef(null);
  const recommendationDebounceRef = React.useRef(null);
  const recommendationLastGeneratedAtRef = React.useRef(null);
  const [recommendationLastGeneratedAt, setRecommendationLastGeneratedAt] = useState(null);
  const RECOMMENDATION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

  // Initialize recommendation cache timestamp (if any)
  React.useEffect(() => {
    try {
      const cached = JSON.parse(localStorage.getItem('cachedRecommendations'));
      if (cached && cached.timestamp) {
        recommendationLastGeneratedAtRef.current = cached.timestamp;
        setRecommendationLastGeneratedAt(cached.timestamp);
      }
    } catch (err) {}
  }, []);

  // Cache for visit stats & status per customer to avoid recomputing across pages
  const statsCacheRef = React.useRef(new Map());

  // Deferred rendering state to prevent UI freeze
  const [renderedRowCount, setRenderedRowCount] = React.useState(10);
  const renderDeferRef = React.useRef(null);
  
  // Quick recommend (one-click) loading UI: percent spinner and result set
  const [quickRecLoading, setQuickRecLoading] = React.useState(false);
  const [quickRecProgress, setQuickRecProgress] = React.useState(0);
  // The editable list the rep can review before submit
  const [quickRecEditableList, setQuickRecEditableList] = React.useState([]);
  const [quickRecAssignee, setQuickRecAssignee] = React.useState(null);
  const [showNotAssignedModal, setShowNotAssignedModal] = React.useState(false);
  const [todaysTargetCustomerIds, setTodaysTargetCustomerIds] = useState(new Set());
  // Picture capture state
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [capturedPicture, setCapturedPicture] = useState(null);
  const [isPicturePending, setIsPicturePending] = useState(false);
  // Which check-in flow is active: 'manual' (new customer) or 'existing'
  const [checkInMode, setCheckInMode] = useState(null);
  // If true, after taking a photo we should continue submitting an existing check-in
  const [pendingSubmitAfterPhoto, setPendingSubmitAfterPhoto] = useState(false);
  // Removed duplicate checkInNote state declaration to fix redeclaration error
  const [noteSelectOptions, setNoteSelectOptions] = React.useState(noteOptionsList);
  const [noteSelectValue, setNoteSelectValue] = React.useState(null);
  React.useEffect(() => {
    if (checkInNote) {
      setNoteSelectValue({ value: checkInNote, label: checkInNote });
    } else {
      setNoteSelectValue(null);
    }
  }, [checkInNote]);

  // Effect: When manual check-in modal opens, get user location and find nearby customers
  // TEMP: Use fixed user location for validation. Remove after testing.  
  const [nearbyDebugInfo, setNearbyDebugInfo] = useState("");
  useEffect(() => {
    if (showManualCheckInModal) {
      setNearbyLoading(true);
      setNearbyError(null);
      setNearbyCustomers([]);
      setNearbyDebugInfo("");
      
      // Use cached location if available and recent (less than 5 minutes old)
      const cachedLocation = localStorage.getItem('cachedUserLocation');
      const cachedTime = localStorage.getItem('cachedLocationTime');
      const now = Date.now();
      const isLocationRecent = cachedTime && (now - parseInt(cachedTime)) < 300000; // 5 minutes
      
      if (cachedLocation && isLocationRecent) {
        // Using cached location for nearby search
        processNearbyCustomers(cachedLocation);
        return;
      }
      
      getBrowserLocationString()
        .then((loc) => {
          // Cache the location
          localStorage.setItem('cachedUserLocation', loc);
          localStorage.setItem('cachedLocationTime', now.toString());
          
          setManualCheckIn((prev) => ({ ...prev, location: loc }));
          processNearbyCustomers(loc);
        })
        .catch((e) => {
          console.error('Location error in nearby search:', e);
          let errorMessage = 'تعذر الحصول على موقعك الحالي.';
          if (e.code === 1) {
            errorMessage = 'تم رفض إذن الموقع. يرجى السماح بمشاركة الموقع من إعدادات المتصفح.';
          } else if (e.code === 2) {
            errorMessage = 'موقعك غير متاح. يرجى التحقق من إعدادات الموقع.';
          } else if (e.code === 3) {
            errorMessage = 'انتهت مهلة طلب الموقع. يرجى المحاولة مرة أخرى.';
          }
          setNearbyError(errorMessage);
          setNearbyLoading(false);
        });
    } else {
      setNearbyCustomers([]);
      setNearbyDebugInfo("");
    }
  }, [showManualCheckInModal, tableData]);

  // Optimized function to process nearby customers
  const processNearbyCustomers = (loc) => {
    const startTime = performance.now();
    
    // Pre-filter customers with valid locations (much faster than processing all)
    const validCustomers = (Array.isArray(tableData) ? tableData : []).filter(
      (c) => c.CustomerLocation && 
             typeof c.CustomerLocation === 'string' && 
             c.CustomerLocation.includes(',') &&
             c.CustomerLocation.trim() !== ''
    );
    
  // Processing nearby customers: ${validCustomers.length} valid locations
    
    // Parse user location once
    const [userLat, userLng] = loc.split(',').map(Number);
    
    // Spatial pre-filtering: only process customers within a rough bounding box
    const spatialFilteredCustomers = validCustomers.filter(customer => {
      try {
        const [lat, lng] = customer.CustomerLocation.split(',').map(Number);
        // Rough bounding box check (much faster than distance calculation)
        const latDiff = Math.abs(lat - userLat);
        const lngDiff = Math.abs(lng - userLng);
        // 0.05 degrees ≈ 5.5km at equator
        return latDiff < 0.05 && lngDiff < 0.05;
      } catch {
        return false;
      }
    });
    
  // Spatial pre-filtering: ${spatialFilteredCustomers.length} customers in bounding box
    
    // Use Web Workers or batch processing for large datasets
    if (spatialFilteredCustomers.length > 500) {
      // For large datasets, process in batches
      processNearbyCustomersInBatches(spatialFilteredCustomers, loc);
    } else {
      // For smaller datasets, process all at once
      processNearbyCustomersDirect(spatialFilteredCustomers, loc, startTime);
    }
  };

  const processNearbyCustomersDirect = (validCustomers, loc, startTime) => {
    // Use fast distance calculation for initial filtering
    const nearby = [];
    const maxResults = 50; // Limit results for performance
    
      // Use spatial indexing for faster nearby search
    const spatialIndex = new Map();
    const gridSize = 0.01; // About 1km grid cells

    // Index customers by grid cell
    validCustomers.forEach(customer => {
      if (!customer.CustomerLocation) return;
      const [lat, lng] = customer.CustomerLocation.split(',').map(Number);
      const gridKey = `${Math.floor(lat/gridSize)},${Math.floor(lng/gridSize)}`;
      if (!spatialIndex.has(gridKey)) {
        spatialIndex.set(gridKey, []);
      }
      spatialIndex.get(gridKey).push(customer);
    });

    // Get user's grid cell and adjacent cells
    const [userLat, userLng] = loc.split(',').map(Number);
    const userGridX = Math.floor(userLat/gridSize);
    const userGridY = Math.floor(userLng/gridSize);
    
    // Check surrounding grid cells (3x3 grid centered on user)
    for (let dx = -1; dx <= 1 && nearby.length < maxResults; dx++) {
      for (let dy = -1; dy <= 1 && nearby.length < maxResults; dy++) {
        const gridKey = `${userGridX + dx},${userGridY + dy}`;
        const cellCustomers = spatialIndex.get(gridKey) || [];
        
        for (const customer of cellCustomers) {
          const dist = getDistanceMetersFast(loc, customer.CustomerLocation);
          if (dist <= 2000) {
            nearby.push({ ...customer, _distance: dist });
          }
        }
      }
    }
    
    // Sort by distance (only sort what we need)
    nearby.sort((a, b) => a._distance - b._distance);
    if (nearby.length > maxResults) {
      nearby.length = maxResults;
    }
    
  const endTime = performance.now();
  // Nearby search completed in ${(endTime - startTime).toFixed(2)}ms
    
    setNearbyCustomers(nearby);
    setNearbyDebugInfo(`Loaded: ${tableData.length}, Valid locations: ${validCustomers.length}, Nearby (<=2km): ${nearby.length}`);
    setNearbyLoading(false);
    
    // If we have few results, expand search in background
    if (nearby.length < 10) {
      setTimeout(() => {
        const nearby5km = [];
        for (let i = 0; i < validCustomers.length && nearby5km.length < maxResults; i++) {
          const customer = validCustomers[i];
          const dist = getDistanceMetersFast(loc, customer.CustomerLocation);
          if (dist <= 5000) {
            nearby5km.push({ ...customer, _distance: dist });
          }
        }
        nearby5km.sort((a, b) => a._distance - b._distance);
        setNearbyCustomers(nearby5km);
        setNearbyDebugInfo(`Loaded: ${tableData.length}, Valid locations: ${validCustomers.length}, Nearby (<=5km): ${nearby5km.length}`);
      }, 50); // Reduced delay
    }
  };

  const processNearbyCustomersInBatches = (validCustomers, loc) => {
    const batchSize = 200; // Increased batch size for better performance
    const maxResults = 50; // Limit total results
    const batches = [];
    
    for (let i = 0; i < validCustomers.length; i += batchSize) {
      batches.push(validCustomers.slice(i, i + batchSize));
    }
    
    let allNearby = [];
    let processedBatches = 0;
    
    const processBatch = (batch) => {
      const nearby = [];
      
      // Use fast distance calculation and early termination
      for (let i = 0; i < batch.length && nearby.length < 20; i++) {
        const customer = batch[i];
        const dist = getDistanceMetersFast(loc, customer.CustomerLocation);
        if (dist <= 2000) { // Start with 2km
          nearby.push({ ...customer, _distance: dist });
        }
      }
      
      allNearby = allNearby.concat(nearby);
      processedBatches++;
      
      // Update progress
      setNearbyDebugInfo(`Processing nearby customers... ${processedBatches}/${batches.length} batches`);
      
      // Show results early if we have enough
      if (allNearby.length >= 10) {
        allNearby.sort((a, b) => a._distance - b._distance);
        setNearbyCustomers(allNearby.slice(0, maxResults));
        setNearbyDebugInfo(`Loaded: ${tableData.length}, Valid locations: ${validCustomers.length}, Nearby (<=2km): ${allNearby.length}`);
        setNearbyLoading(false);
        return;
      }
      
      if (processedBatches === batches.length) {
        // All batches processed
        allNearby.sort((a, b) => a._distance - b._distance);
        setNearbyCustomers(allNearby.slice(0, maxResults));
        setNearbyDebugInfo(`Loaded: ${tableData.length}, Valid locations: ${validCustomers.length}, Nearby (<=2km): ${allNearby.length}`);
        setNearbyLoading(false);
      } else {
        // Process next batch with minimal delay
        setTimeout(() => processBatch(batches[processedBatches]), 1);
      }
    };
    
    // Start processing first batch
    processBatch(batches[0]);
  };
    // --- Online Order Modal State ---
  const [showOnlineOrderModal, setShowOnlineOrderModal] = useState(false)
  const [orderIdList, setOrderIdList] = useState([])
  const [orderDetails, setOrderDetails] = useState(null)
  
  // --- Bundle Generation Modal State ---
  const [showBundleModal, setShowBundleModal] = useState(false)
  const [selectedCustomerForBundle, setSelectedCustomerForBundle] = useState(null)
  const [products, setProducts] = useState([])
  const [selectedOrderId, setSelectedOrderId] = useState('')
  const [selectedOrderUser, setSelectedOrderUser] = useState('')
  const [onlineOrderLoading, setOnlineOrderLoading] = useState(false)
  const [onlineOrderError, setOnlineOrderError] = useState(null)
  const [onlineOrderSuccess, setOnlineOrderSuccess] = useState(null)

  const onlineOrderUsers = [
    'd.saud@dhyafatech.com',
    's.mursi@dhyafatech.com',
    'm.shaaban@dhyafatech.com',
    'm.abdallah@dhyafatech.com',
    'a.albatea@horizonsventure.com',
  ]

  // Fetch Order IDs from Forms sheet on modal open
  useEffect(() => {
    if (showOnlineOrderModal) {
      setOnlineOrderError(null)
      setOrderIdList([])
      setOrderDetails(null)
      setSelectedOrderId('')
      setSelectedOrderUser('')
      setOnlineOrderSuccess(null)
      setOnlineOrderLoading(true)
      googleSheets.getSheetData(null, 'Forms').then((rows) => {
        const filtered = rows.filter(r => r['Order ID'])
        setOrderIdList(filtered)
        setOnlineOrderLoading(false)
      }).catch((e) => {
        setOnlineOrderError('تعذر تحميل الطلبات')
        setOnlineOrderLoading(false)
      })
    }
  }, [showOnlineOrderModal])

  // When order ID changes, update details
  useEffect(() => {
    if (selectedOrderId && orderIdList.length > 0) {
      const found = orderIdList.find(r => r['Order ID'] === selectedOrderId)
      setOrderDetails(found || null)
    } else {
      setOrderDetails(null)
    }
  }, [selectedOrderId, orderIdList])

  // --- Handler to confirm online order ---
  const handleConfirmOnlineOrder = async () => {
    if (!selectedOrderId || !selectedOrderUser) {
      setOnlineOrderError('يرجى اختيار الطلب والمستخدم');
      return;
    }
    setOnlineOrderLoading(true);
    setOnlineOrderError(null);
    setOnlineOrderSuccess(null);
    try {
      // Call Google Apps Script endpoint to add sales online
      const scriptUrl = 'https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec';
      const url = `${scriptUrl}?action=addSalesOnline&orderId=${encodeURIComponent(selectedOrderId)}&salesOnlineBy=${encodeURIComponent(selectedOrderUser)}`;
      const response = await fetch(url);
      const result = await response.json();
      if (result.success) {
        setOnlineOrderSuccess('تمت إضافة الطلب بنجاح!');
        setTimeout(() => {
          setShowOnlineOrderModal(false);
        }, 3000);
      } else {
        setOnlineOrderError(result.message || 'حدث خطأ أثناء إضافة الطلب');
      }
    } catch (e) {
      setOnlineOrderError('حدث خطأ أثناء إضافة الطلب');
    } finally {
      setOnlineOrderLoading(false);
    }
  }
  // Language state: 'ar' or 'en'
  const [lang, setLang] = React.useState(() => {
    return localStorage.getItem('lang') || 'ar';
  });

  // Helper for translation
  const t = (en, ar) => lang === 'ar' ? ar : en;

  // On language change, persist and reload
  const handleLangSwitch = (newLang) => {
    if (newLang !== lang) {
      localStorage.setItem('lang', newLang);
      setLang(newLang);
    }
  };
  // State for all visits and CRM activities (for Last Customer Interaction column)
  const [visitsByDateAll, setVisitsByDateAll] = React.useState([])
  const [crmActivitiesAll, setCrmActivitiesAll] = React.useState([])
  const [formsDataAll, setFormsDataAll] = React.useState([])
  // State for user's location tracking points
  const [userLocationTrackingPoints, setUserLocationTrackingPoints] = React.useState([])
  
  // Pre-indexed forms map for O(1) lookup instead of O(n) filtering
  const formsDataMap = React.useMemo(() => {
    const map = new Map();
    (formsDataAll || []).forEach(form => {
      const customerId = form.CustomerID || form.Customer;
      if (customerId) {
        if (!map.has(customerId)) {
          map.set(customerId, []);
        }
        map.get(customerId).push(form);
      }
    });
    return map;
  }, [formsDataAll])

  // Pre-indexed visits map for O(1) lookup instead of O(n) filtering
  const visitsDataMap = React.useMemo(() => {
    const map = new Map();
    (visitsByDateAll || []).forEach(visit => {
      const customerId = visit.CustomerID || visit['Customer ID'] || visit.customer_id;
      const customerName = visit.Customer || visit['Customer Name'] || visit.CustomerName || visit.customer;
      
      if (customerId) {
        const normalized = String(customerId).trim();
        if (!map.has(normalized)) {
          map.set(normalized, []);
        }
        map.get(normalized).push(visit);
      }
      if (customerName) {
        const normalized = String(customerName).trim().toLowerCase();
        if (!map.has(normalized)) {
          map.set(normalized, []);
        }
        map.get(normalized).push(visit);
      }
    });
    return map;
  }, [visitsByDateAll])

  // Pre-indexed CRM activities map for O(1) lookup instead of O(n) filtering
  const crmDataMap = React.useMemo(() => {
    const map = new Map();
    (crmActivitiesAll || []).forEach(crm => {
      const customerId = crm.CustomerID || crm['Customer ID'] || crm.customer_id;
      const customerName = crm.Customer || crm['Customer Name'] || crm.CustomerName || crm.customer;
      
      if (customerId) {
        const normalized = String(customerId).trim();
        if (!map.has(normalized)) {
          map.set(normalized, []);
        }
        map.get(normalized).push(crm);
      }
      if (customerName) {
        const normalized = String(customerName).trim().toLowerCase();
        if (!map.has(normalized)) {
          map.set(normalized, []);
        }
        map.get(normalized).push(crm);
      }
    });
    return map;
  }, [crmActivitiesAll])

  // Fetch all visits, CRM activities, forms, and location tracking points on mount
  // OPTIMIZED: Lazy loading - fetch critical data first, then background data
  React.useEffect(() => {
    async function fetchAllData() {
      try {
        const spreadsheetId = '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk';
        
        // PHASE 1: Fetch only customer data first (critical for page to work)
        // This loads fastest and unblocks the UI
        const cachedVisits = responseCacheRef.current.get('visits');
        const cachedCrm = responseCacheRef.current.get('crm');
        const cachedForms = responseCacheRef.current.get('forms');
        
        // Use cache if available, otherwise fetch
        let visits = cachedVisits;
        let crm = cachedCrm;
        let forms = cachedForms;
        
        if (!cachedVisits || !cachedCrm || !cachedForms) {
          const fetchPromises = [];
          
          if (!cachedVisits) {
            fetchPromises.push(
              googleSheets.getSheetData(spreadsheetId, 'Visits')
                .then(data => {
                  visits = Array.isArray(data) ? data : [];
                  responseCacheRef.current.set('visits', visits);
                  return visits;
                })
                .catch(() => [])
            );
          }
          
          if (!cachedCrm) {
            fetchPromises.push(
              googleSheets.getSheetData(spreadsheetId, 'CRM')
                .then(data => {
                  crm = Array.isArray(data) ? data : [];
                  responseCacheRef.current.set('crm', crm);
                  return crm;
                })
                .catch(() => [])
            );
          }
          
          if (!cachedForms) {
            fetchPromises.push(
              googleSheets.getSheetData(spreadsheetId, 'Forms')
                .then(data => {
                  forms = Array.isArray(data) ? data : [];
                  responseCacheRef.current.set('forms', forms);
                  return forms;
                })
                .catch(() => [])
            );
          }
          
          if (fetchPromises.length > 0) {
            await Promise.all(fetchPromises);
          }
        }
        
        // Update state with cached/fetched data immediately
        setVisitsByDateAll(visits || []);
        setCrmActivitiesAll(crm || []);
        setFormsDataAll(forms || []);
        
        // PHASE 2: Fetch location tracking data in background (low priority)
        // Do this after a small delay to avoid blocking initial render
        setTimeout(async () => {
          try {
            const cachedTracking = responseCacheRef.current.get('tracking');
            let trackingData = cachedTracking;
            
            if (!cachedTracking) {
              trackingData = await Promise.all([
                googleSheets.getSheetData(spreadsheetId, 'Location Tracking').catch(() => null),
                googleSheets.getSheetData(spreadsheetId, 'Locations').catch(() => null),
              ]).then(([tracking1, tracking2]) => tracking1 || tracking2 || []);
              
              responseCacheRef.current.set('tracking', trackingData);
            }
            
            // Process tracking data: filter by current user and extract coordinates
            if (user && Array.isArray(trackingData) && trackingData.length > 0) {
              const userEmail = (user.email || user.username || '').trim().toLowerCase()
              const userRole = (user.role || '').toLowerCase()
              
              // Filter tracking points by user (admin/supervisor see all)
              const filteredTracking = trackingData.filter(track => {
                if (userRole === 'admin' || userRole === 'supervisor' || userRole === 'manager') {
                  return true // Admins see all tracking points
                }
                const trackRep = (track.Rep || track['Rep Email'] || track['repEmail'] || '').trim().toLowerCase()
                return trackRep === userEmail
              })
              
              // Extract coordinates from tracking points
              const trackingPoints = filteredTracking
                .map(track => extractTrackingCoords(track))
                .filter(coord => coord !== null)
              
              setUserLocationTrackingPoints(trackingPoints)
            } else {
              setUserLocationTrackingPoints([])
            }
          } catch (err) {
            console.error('Error fetching tracking data:', err)
            setUserLocationTrackingPoints([])
          }
        }, 500); // Wait 500ms before fetching location data (low priority)
        
      } catch (err) {
        console.error('Error fetching data:', err)
        // Set empty arrays so page still works
        setVisitsByDateAll([]);
        setCrmActivitiesAll([]);
        setFormsDataAll([]);
        setUserLocationTrackingPoints([]);
      }
    }
    
    fetchAllData();
  }, [user]);

  // Load today's target customers from Google Sheets - extracted as useCallback for reusability
  const loadTodaysTargets = useCallback(async (skipCache = false) => {
    try {
      const spreadsheetId = '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk';
      const today = new Date();
      const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      
      // Check if Today's Target sheet exists and fetch data
      let todaysTargets = null;
      
      if (!skipCache) {
        const cachedTargets = responseCacheRef.current.get('todaysTargets');
        if (cachedTargets) {
          todaysTargets = cachedTargets;
        }
      }
      
      if (!todaysTargets) {
        try {
          // Use the correct sheet name that maps to GID 1009658752
          todaysTargets = await googleSheets.getSheetData(spreadsheetId, "Today's Target");
          responseCacheRef.current.set('todaysTargets', todaysTargets || []);
          
          // Log for debugging
          if (todaysTargets && todaysTargets.length > 0) {
            console.log(`✅ Loaded ${todaysTargets.length} rows from Today's Target sheet (GID: 1009658752)`);
            console.log('Sample row:', todaysTargets[0]);
          }
        } catch (err) {
          console.error('❌ Today\'s Target sheet not found or error reading:', err);
          console.warn('Make sure "Today\'s Target" sheet exists with GID 1009658752');
          todaysTargets = [];
        }
      }
      
      if (!Array.isArray(todaysTargets) || todaysTargets.length === 0) {
        setTodaysTargetCustomerIds(new Set());
        return;
      }
      
      // Filter for today's date and current user (if not admin)
      const userRole = (user?.role || '').toLowerCase();
      const userEmail = (user?.email || user?.username || '').trim().toLowerCase();
      
      const firstFewRows = todaysTargets.slice(0, 5).map(r => ({ 
        Date: r.Date, 
        Assignee: r.Assignee || r['Assignee'],
        'Customer ID': r['Customer ID'] || r.CustomerID,
        'Customer Name': r['Customer Name']
      }));
      
      console.log('🔍 DEBUG loadTodaysTargets:', { 
        todayStr, 
        totalRows: todaysTargets.length,
        userRole,
        userEmail,
        firstFewRows: JSON.stringify(firstFewRows, null, 2)
      });
      
      const filtered = todaysTargets.filter((row, idx) => {
        // Match by date (column A: Date)
        const rowDate = row.Date || row['Date'];
        if (!rowDate) {
          if (idx < 5) console.log(`❌ Row ${idx}: No date field`);
          return false;
        }
        
        // Parse date - try multiple formats
        let rowDateStr = '';
        if (rowDate instanceof Date) {
          rowDateStr = rowDate.toISOString().split('T')[0];
        } else if (typeof rowDate === 'string') {
          if (rowDate.includes('T')) {
            rowDateStr = rowDate.split('T')[0];
          } else if (rowDate.match(/^\d{4}-\d{2}-\d{2}/)) {
            rowDateStr = rowDate.split(' ')[0];
          } else if (rowDate.match(/^\d{2}\/\d{2}\/\d{4}/)) {
            const [d, m, y] = rowDate.split('/');
            rowDateStr = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
          }
        }
        
        const dateMatches = rowDateStr === todayStr;
        if (idx < 5) console.log(`Row ${idx}: Date="${rowDate}" -> "${rowDateStr}", matches=${dateMatches}, today="${todayStr}"`);
        
        if (!dateMatches) return false;
        
        // Check assignee (column B: Assignee) - admins see all
        if (userRole !== 'admin' && userRole !== 'supervisor') {
          const rowAssignee = (row.Assignee || row['Assignee'] || '').trim().toLowerCase();
          if (rowAssignee && rowAssignee !== userEmail && rowAssignee !== (user?.username || '').trim().toLowerCase()) {
            if (idx < 5) console.log(`Row ${idx}: Assignee mismatch - "${rowAssignee}" !== "${userEmail}"`);
            return false;
          }
        }
        
        if (idx < 5) console.log(`✅ Row ${idx} PASSED all filters`);
        return true;
      });
      
      // Extract customer IDs from filtered targets
      const customerIds = new Set();
      filtered.forEach(row => {
        const customerId = row['Customer ID'] || row.CustomerID || row['Customer Name'];
        if (customerId) {
          customerIds.add(String(customerId).trim());
        }
      });
      
      // Get all unique dates in the sheet to help debug
      const uniqueDates = [...new Set(todaysTargets
        .map(r => {
          const d = r.Date || r['Date'];
          if (!d) return null;
          if (typeof d === 'string') {
            if (d.includes('T')) return d.split('T')[0];
            if (d.match(/^\d{4}-\d{2}-\d{2}/)) return d.split(' ')[0];
            if (d.match(/^\d{2}\/\d{2}\/\d{4}/)) {
              const [day, month, year] = d.split('/');
              return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
            }
          }
          return null;
        })
        .filter(Boolean)
      )].sort().slice(-10); // Last 10 unique dates
      
      console.log('📌 Today\'s targets loaded:', { 
        date: todayStr, 
        count: customerIds.size, 
        customerIds: Array.from(customerIds).slice(0, 10),
        totalRowsInSheet: todaysTargets.length,
        filteredRows: filtered.length,
        recentDatesInSheet: uniqueDates,
        userRole,
        userEmail
      });
      setTodaysTargetCustomerIds(customerIds);
    } catch (err) {
      console.error('Error loading today\'s targets:', err);
      setTodaysTargetCustomerIds(new Set());
    }
  }, [user]);

  // Load today's targets on component mount and when user changes
  React.useEffect(() => {
    if (user) {
      loadTodaysTargets();
    }
  }, [user, loadTodaysTargets]);

  const [showVisitsModal, setShowVisitsModal] = useState(false);
  const [selectedVisitDate, setSelectedVisitDate] = useState(null); // JS Date object
  const [visitsByDate, setVisitsByDate] = useState([]);
  const [visitsLoading, setVisitsLoading] = useState(false);
  const [visitsError, setVisitsError] = useState(null);
  // Track if visits have been fetched for the selected date
  const [visitsFetched, setVisitsFetched] = useState(false);

  // Fetch visits for the selected date
  const handleFetchVisitsByDate = async () => {
    if (!selectedVisitDate || !user?.username) return;
    setVisitsLoading(true);
    setVisitsError(null);
    setVisitsByDate([]);
    setVisitsFetched(false);
    try {
      const spreadsheetId = '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk';
      const visits = await googleSheets.getSheetData(spreadsheetId, 'Visits');
      // Format selected date as yyyy-mm-dd (force UTC, avoid timezone issues)
      const yyyy = selectedVisitDate.getFullYear();
      const mm = String(selectedVisitDate.getMonth() + 1).padStart(2, '0');
      const dd = String(selectedVisitDate.getDate()).padStart(2, '0');
      // Always compare as string yyyy-mm-dd
      const dateStr = `${yyyy}-${mm}-${dd}`;
      // Helper to parse DD/MM/YYYY or DD/MM/YYYY HH:mm:ss
      function parseDMY(str) {
        if (!str) return '';
        const [datePart] = str.split(' ');
        const [d, m, y] = datePart.split('/');
        if (!d || !m || !y) return '';
        return `${y.padStart(4, '0')}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
      }
      // Filter visits by assignee and date (date part of timestamp)
      const filtered = (visits || []).filter(row => {
        const assignee = (row['Assignee'] || '').trim().toLowerCase();
        const username = (user.username || '').trim().toLowerCase();
        const userRole = (user.role || '').toLowerCase();
        const timestamp = (row['timestamp'] || '').trim();
        // Try to parse as ISO, if fails, parse as DMY
        let visitDate = '';
        if (timestamp.match(/^\d{2}\/\d{2}\/\d{4}/)) {
          visitDate = parseDMY(timestamp);
        } else if (timestamp.includes('T')) {
          visitDate = timestamp.split('T')[0];
        } else if (timestamp.match(/^\d{4}-\d{2}-\d{2}/)) {
          visitDate = timestamp.split(' ')[0];
        }
        // Admin and supervisor see all users' visits
        if (userRole === 'admin' || userRole === 'supervisor') {
          return visitDate === dateStr;
        }
        return assignee === username && visitDate === dateStr;
      });
      setVisitsByDate(filtered);
      setVisitsFetched(true);
    } catch (err) {
      setVisitsError('Error fetching visits: ' + err.message);
      setVisitsFetched(true);
    } finally {
      setVisitsLoading(false);
    }
  };

  // Reset visitsFetched when modal is closed or date is changed
  React.useEffect(() => {
    if (!showVisitsModal) setVisitsFetched(false);
  }, [showVisitsModal]);
  React.useEffect(() => {
    setVisitsFetched(false);
  }, [selectedVisitDate]);
  
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [search, setSearch] = useState('')
  const [assignModal, setAssignModal] = useState(false) // Bulk assign (district)
  const [singleAssignModal, setSingleAssignModal] = useState(false) // Single customer assign
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [selectedManager, setSelectedManager] = useState('')
  const [target, setTarget] = useState('')
  const [assignSuccess, setAssignSuccess] = useState(null)
  const [showCheckInModal, setShowCheckInModal] = useState(false)
  const [checkInCustomer, setCheckInCustomer] = useState(null)
  const [checkInLocation, setCheckInLocation] = useState('')
  const [checkInLoading, setCheckInLoading] = useState(false)
  const [checkInSuccess, setCheckInSuccess] = useState(null)
  const navigate = useNavigate()
  // Reach Customer dropdown state and logic
  const [reachDropdown, setReachDropdown] = useState({
    visible: false,
    customer: null,
    anchor: null,
    direction: 'down', // 'down' or 'up'
  })

  // Handle Reach Customer button click
  const handleReachClick = useCallback((customer, e) => {
    e.stopPropagation()
    // Improved: open upward if near bottom, downward if near top, and always upward for last row(s)
    const rect = e.currentTarget.getBoundingClientRect()
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight
    const spaceBelow = viewportHeight - rect.bottom
    const spaceAbove = rect.top
    const dropdownHeight = 200
    let direction = 'down'
    
    // If space below is limited and space above is available, open upward
    if (spaceBelow < dropdownHeight && spaceAbove > dropdownHeight) {
      direction = 'up'
    }
    
    setReachDropdown({
      visible: true,
      customer,
      anchor: e.currentTarget,
      direction,
    })
  }, [])

  useEffect(() => {
    if (!reachDropdown.visible) return
    const handleClick = (e) => {
      if (reachDropdown.anchor && !reachDropdown.anchor.contains(e.target)) {
        setReachDropdown({ visible: false, customer: null, anchor: null })
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [reachDropdown])

  // WhatsApp modal state and logic
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false)
  const [whatsAppNumber, setWhatsAppNumber] = useState('')
  const [editingNumber, setEditingNumber] = useState(false)
  const [pendingCustomer, setPendingCustomer] = useState(null)

  // Handle WhatsApp button click from dropdown
  const handleWhatsAppClick = useCallback((customer) => {
    setPendingCustomer(customer)
    setWhatsAppNumber(customer.Mobile)
    setShowWhatsAppModal(true)
    setEditingNumber(false)
    // Do NOT close the dropdown here; let the modal open and dropdown stay until modal interaction
  }, [])

  const handleSendWhatsApp = useCallback(() => {
    setShowWhatsAppModal(false)
    window.open(`https://wa.me/${whatsAppNumber}`)
  }, [whatsAppNumber])

  // Handle Innocalls call button click from dropdown
  const handleInnocallsClick = useCallback((customer) => {
    // Open Innocalls platform directly - no authentication required
    // This opens the Innocalls web interface where users can make calls
    window.open('https://platform.innocalls.com', '_blank')
  }, [])

  const [showDistanceModal, setShowDistanceModal] = useState(false)
  const [distanceValue, setDistanceValue] = useState(0)
  const [modalLocation, setModalLocation] = useState('')
  const [pendingCheckInCustomer, setPendingCheckInCustomer] = useState(null)

  useEffect(() => {
    const fetchCustomerData = async () => {
      try {
        setIsLoading(true)
        const spreadsheetId = '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk'
        
        // Check cache first for customer data
        const cachedCustomers = responseCacheRef.current.get('customers');
        const cachedProducts = responseCacheRef.current.get('products');
        
        let activeCustomers = cachedCustomers;
        let productsData = cachedProducts;
        
        // Fetch only what's not cached
        const fetchPromises = [];
        
        if (!cachedCustomers) {
          fetchPromises.push(
            googleSheets.getSheetData(spreadsheetId, 'Current Active Customers')
              .then(data => {
                activeCustomers = Array.isArray(data) ? data : [];
                responseCacheRef.current.set('customers', activeCustomers);
                return activeCustomers;
              })
              .catch(err => {
                console.error('Error fetching customers:', err);
                return [];
              })
          );
        }
        
        if (!cachedProducts) {
          fetchPromises.push(
            googleSheets.getSheetData(spreadsheetId, 'List')
              .then(data => {
                productsData = Array.isArray(data) ? data : [];
                responseCacheRef.current.set('products', productsData);
                return productsData;
              })
              .catch(err => {
                console.error('Error fetching products:', err);
                return [];
              })
          );
        }
        
        // Wait for all fetches to complete
        if (fetchPromises.length > 0) {
          await Promise.all(fetchPromises);
        }
        
        activeCustomers = activeCustomers || [];
        productsData = productsData || [];
        
        // Set products
        console.log('📦 Products loaded:', productsData?.length || 0, 'products');
        if (productsData && productsData.length > 0) {
          const transformedProducts = productsData.map((product, index) => {
            return {
              product: product.product || product['Product Name'] || product['Product'] || product.name || `Unknown Product ${index}`,
              product_code: product.product_code || product['Product Code'] || product['Product_Code'] || product.code || `CODE${index}`,
              company: product.company || product['Company Name'] || product['Company'] || product.brand || 'Unknown Company',
              price: product.price || product['Price'] || product['Rate'] || product.rate || '0'
            };
          });
          setProducts(transformedProducts);
        } else {
          // Fallback products
          const fallbackProducts = [
            { product: 'مياه معبأة آفا - 330 مل × 40 عبوة', company: 'آفا', price: '45', product_code: 'W001' },
            { product: 'مناديل رول حمام صغير الحجم 80 قطعة (12×4) كرتون', company: 'كاندوراكس', price: '120', product_code: 'T001' },
            { product: 'Shampoo 20ml - Piece 500 شامبو 20 مل - قطعة', company: 'كاندوراكس', price: '85', product_code: 'S001' },
            { product: 'كاندوراكس صابون الصحون - 30 لتر', company: 'كاندوراكس', price: '95', product_code: 'C001' },
            { product: 'اكياس نفايات 50 جالون 10 كيلو', company: 'كاندوراكس', price: '75', product_code: 'P001' }
          ];
          setProducts(fallbackProducts);
        }
        
        const allCustomers = [...activeCustomers]
        // Map logic: filter by assignment (Assignee field)
        let filtered = allCustomers;
        // Only admin, manager, supervisor can see all customers; others see only their assigned customers
        if (user) {
          const role = (user.role || '').toLowerCase();
          const userEmail = (user.email || '').trim().toLowerCase();
          if (!(role === 'admin')) {
            filtered = allCustomers.filter((row) => {
              const assignee = (row['Assignee'] || '').trim().toLowerCase();
              return assignee === userEmail;
            });
          }
        }
        const formattedData = filtered
          .filter((row) => row && row['Customer Name'])
          .map((row) => ({
            CustomerID: row['CustomerID'] || '',
            CustomerName: row['Customer Name'] || '',
            District: row['District'] || '',
            Mobile: row['Phone Number'] || '',
            // Normalize class from multiple sheet columns: Class, Class_type, ClassType, Class Type, or class
            Class: row['Class'] || row['Class_type'] || row['ClassType'] || row['Class Type'] || row['Class type'] || row.class || '',
            // Keep a separate Class_type field as well (some modules expect it)
            Class_type: row['Class_type'] || row['ClassType'] || row['Class'] || row['Class Type'] || row['Class type'] || row.class || '',
            Area: row['City'] || '',
            CustomerLocation: row['Customer Location'] || '',
            Assignee: row['Assignee'] || '',
            Target: row['Target'] || '',
            visit_date: row['visit_date'] || '',
            Customer_Info: row['Customer_Info'] || '',
          }))
        setTableData(formattedData)
        setOriginalData(formattedData) // Save original order for reset
        if (formattedData.length === 0) {
          setError(null)
        }
      } catch (error) {
        setError('Error fetching customer data')
        setTableData([])
      } finally {
        setIsLoading(false)
      }
    }
    fetchCustomerData()
  }, [user])

  const [sortConfig, setSortConfig] = useState({ key: null, direction: null })
  const [originalData, setOriginalData] = useState([])

  // Detect mobile viewport to switch between table and card layouts
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.innerWidth < 768
  })
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  // Track which mobile card is expanded (only one at a time)
  const [expandedCardId, setExpandedCardId] = useState('all-expanded')

  // Helpers for filters (declare after columnFilters state)

  const handleSort = useCallback((key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        if (prev.direction === 'asc') return { key, direction: 'desc' }
        if (prev.direction === 'desc') return { key: null, direction: null } // Reset sort
        return { key, direction: 'asc' }
      }
      return { key, direction: 'asc' }
    })
  }, [])

  const sortedData = React.useMemo(() => {
    // Mark today's target customers from recommendations
    let sortable = tableData.map(row => {
      const customerId = row.CustomerID || row.CustomerName;
      const isTodaysTarget = customerId && todaysTargetCustomerIds.has(customerId);
      
      return {
        ...row,
        isTodaysTarget: isTodaysTarget, // New badge for today's target
        isTopPriority: false, // Keep for backward compatibility but don't use
      };
    });
    
    // Debug logging
    if (sortable.length > 0 && todaysTargetCustomerIds.size > 0) {
      const targetCustomers = sortable.filter(s => s.isTodaysTarget);
      console.log('🎯 [sortedData] Found targets:', { 
        totalCustomers: sortable.length,
        totalTargets: todaysTargetCustomerIds.size,
        targetCustomersInTable: targetCustomers.length,
        targetNames: targetCustomers.map(t => t.CustomerName).slice(0, 5)
      });
    }
    
    // Sort today's target first (always priority), then by sort config
    sortable.sort((a, b) => {
      // ALWAYS sort today's targets to the top, regardless of other sorting
      if (a.isTodaysTarget && !b.isTodaysTarget) return -1;
      if (!a.isTodaysTarget && b.isTodaysTarget) return 1;
      
      // If both are targets or both are non-targets, apply secondary sort
      if (a.isTodaysTarget && b.isTodaysTarget) {
        // For targets, maintain insertion order or apply secondary sort if configured
        if (!sortConfig.key || !sortConfig.direction) return 0;
      }
      
      // Apply normal sorting for non-targets or secondary sort for targets
      if (!sortConfig.key || !sortConfig.direction) return 0;
      
      let aValue = a[sortConfig.key] || '';
      let bValue = b[sortConfig.key] || '';
      if (!isNaN(aValue) && !isNaN(bValue)) {
        aValue = Number(aValue);
        bValue = Number(bValue);
      } else {
        aValue = aValue.toString().toLowerCase();
        bValue = bValue.toString().toLowerCase();
      }
      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
    return sortable;
  }, [tableData, sortConfig, originalData, todaysTargetCustomerIds])

  const [showFilters, setShowFilters] = useState(false)
  const [columnFilters, setColumnFilters] = useState({
    CustomerName: '',
    District: '',
    Area: '',
    Assignee: '',
    Target: '',
    Distance: ''
  })

  // Helpers for filters (now safely below columnFilters declaration)
  const hasActiveFilters = React.useMemo(() => {
    const anyCol = Object.values(columnFilters).some(v => v && String(v).trim() !== '')
    return anyCol || (search && search.trim() !== '')
  }, [columnFilters, search])
  const resetAllFilters = useCallback(() => {
    setColumnFilters({ CustomerName: '', District: '', Area: '', Assignee: '', Target: '', Distance: '' })
    setSearch('')
    setCurrentPage(1)
    setSortConfig({ key: null, direction: null })
  }, [])

  const handleColumnFilterChange = useCallback((key, value) => {
    setColumnFilters((prev) => ({
      ...prev,
      [key]: value,
    }))
    setCurrentPage(1)
  }, [])

  // Debounced search handler - reduces expensive recalculations
  const debouncedSearch = useMemo(
    () => createDebouncedSearch((value) => {
      setSearch(value);
      setCurrentPage(1);
    }, 300),
    []
  );

  // Helper: get distance in meters between userLocation and customer
  const getRowDistance = useCallback((row) => {
    if (!userLocation || !row.CustomerLocation) return null;
    try {
      return getDistanceMeters(userLocation, row.CustomerLocation);
    } catch {
      return null;
    }
  }, [userLocation]);

  // Add Distance property, visit stats, customer status, and mark visited customers
  // Skip expensive calculations on initial render if dataset is large
  const [dataProcessingComplete, setDataProcessingComplete] = useState(false);
  
  React.useEffect(() => {
    // Mark data processing complete after brief delay to allow initial render
    const timer = setTimeout(() => {
      setDataProcessingComplete(true);
    }, 100);
    
    return () => clearTimeout(timer);
  }, [tableData]);

  const sortedDataWithDistance = React.useMemo(() => {
    // For large datasets, skip expensive calculations until processing is complete
    // This allows fast initial render
    if (tableData.length > 300 && !dataProcessingComplete) {
      // Fast path: skip visit stats calculations for large datasets
      return sortedData.map(row => ({
        ...row,
        Distance: null, // Skip distance calculation initially
        visitStats: {
          visitCount: 0,
          crmCount: 0,
          totalInteractions: 0,
          lastInteraction: null,
          lastVisit: null,
          daysSinceLastInteraction: null,
          hasRecentActivity: false
        },
        classType: (row.Class || row.Class_type || row.ClassType || row.class_type || 'Unclassified')
      }));
    }
    
    // Use a persistent cache (statsCacheRef) so expensive visit status calculations
    // only happen once per customer and only when needed (visible page).
    return sortedData.map(row => {
      const rowKey = row.CustomerID || row.CustomerName;

      // Attempt to reuse previously-computed stats
      const cacheEntry = statsCacheRef.current.get(rowKey) || null;
      let visitStats = cacheEntry ? cacheEntry.visitStats : null;

      // If this is a small dataset, compute eagerly for better UX
      if ((tableData.length <= 300) && (!visitStats)) {
        visitStats = visitStats || getCustomerVisitStats(row, visitsDataMap, crmDataMap);
        statsCacheRef.current.set(rowKey, { visitStats });
      }
      
      return {
        ...row,
        Distance: getRowDistance(row),
        visitStats,
        classType: (row.ClassType || row.Class_type || row.Class  || row.class_type || 'Unclassified')
      }
    })
  }, [sortedData, userLocation, visitsDataMap, crmDataMap, userLocationTrackingPoints, dataProcessingComplete, tableData.length]);

  // Filter data by column filters and search, then sort by distance
  // Optimized: Split filter and sort operations for better performance
  const filteredData = React.useMemo(() => {
    const startFilterTime = performance.now();
    
    // Fast filtering - avoid creating new objects unnecessarily
    let filtered = sortedDataWithDistance;
    
    // Apply search filter first (faster to filter than sort)
    const q = search.trim().toLowerCase();
    if (q) {
      filtered = filtered.filter((row) => 
        row.CustomerName.toLowerCase().includes(q) || (row.Mobile && row.Mobile.toLowerCase().includes(q))
      );
    }
    
    // Apply column filters (only if active)
    const activeFilterKeys = Object.entries(columnFilters)
      .filter(([_, val]) => val)
      .map(([key]) => key);
    
    if (activeFilterKeys.length > 0) {
      filtered = filtered.filter((row) => {
        for (const key of activeFilterKeys) {
          const val = columnFilters[key];
          if (!val) continue;
          
          if (key === 'Distance') {
            const maxDist = Number(val);
            if (!isNaN(maxDist) && row.Distance != null) {
              if (row.Distance > maxDist) return false;
            }
          } else if ((row[key] || '').toString().toLowerCase().indexOf(val.toLowerCase()) === -1) {
            return false;
          }
        }
        return true;
      });
    }
    
    // Mark today's targets
    filtered = filtered.map(row => {
      const customerId = row.CustomerID || row.CustomerName;
      const isTodaysTarget = customerId && todaysTargetCustomerIds.has(customerId);
      return {
        ...row,
        isTodaysTarget: isTodaysTarget,
        isTopPriority: false,
      };
    });
    
    // Sort by distance (ascending) if user location is available and no manual sort is applied
    if (userLocation && (!sortConfig.key || sortConfig.key === null)) {
      filtered.sort((a, b) => {
        // Top priority customers first
        if (a.isTodaysTarget && !b.isTodaysTarget) return -1;
        if (!a.isTodaysTarget && b.isTodaysTarget) return 1;
        // Then sort by distance (ascending - nearest first)
        const distA = a.Distance != null ? a.Distance : Infinity;
        const distB = b.Distance != null ? b.Distance : Infinity;
        return distA - distB;
      });
    }
    
    const endFilterTime = performance.now();
    if (process.env.NODE_ENV === 'development' && (endFilterTime - startFilterTime) > 100) {
      console.log(`⚠️ [Customers] Filtering took ${(endFilterTime - startFilterTime).toFixed(2)}ms for ${filtered.length} rows`);
    }
    
    return filtered;
  }, [sortedDataWithDistance, search, columnFilters, userLocation, sortConfig, todaysTargetCustomerIds])
  const totalPages = Math.ceil(filteredData.length / PAGE_SIZE)
  // Optimization: Only process visible page data, not all filtered data
  const pagedData = React.useMemo(() => {
    return filteredData.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  }, [filteredData, currentPage, PAGE_SIZE])

  // Enrich only visible page rows with visit stats and status to avoid O(N) processing
  const pagedDataWithStats = React.useMemo(() => {
    const list = pagedData.map(row => {
      const rowKey = row.CustomerID || row.CustomerName || row['Customer Name'] || '';
      let cacheEntry = statsCacheRef.current.get(rowKey) || null;

      // If not cached and either processing complete or small dataset, compute now
      if (!cacheEntry && (dataProcessingComplete || tableData.length <= 300)) {
        try {
          const visitStats = getCustomerVisitStats(row, visitsDataMap, crmDataMap);
          cacheEntry = { visitStats };
          statsCacheRef.current.set(rowKey, cacheEntry);
        } catch (err) {
          cacheEntry = { visitStats: null };
          statsCacheRef.current.set(rowKey, cacheEntry);
        }
      }

      // IMPORTANT: Preserve isTodaysTarget flag from filtered data
      const customerId = row.CustomerID || row.CustomerName;
      const isTodaysTarget = customerId && todaysTargetCustomerIds.has(customerId);

      return {
        ...row,
        visitStats: cacheEntry ? cacheEntry.visitStats : row.visitStats || null,
        classType: (row.ClassType || row.Class_type || row.Class || row.class_type || 'Unclassified'),
        isTodaysTarget: isTodaysTarget, // Ensure this is always set
      }
    });

    // Debug logging
    if (list.length > 0) {
      const targetsInPage = list.filter(l => l.isTodaysTarget);
      if (targetsInPage.length > 0) {
        console.log('✅ [pagedDataWithStats] Targets found in paged data:', { 
          totalInPage: list.length,
          targetsInPage: targetsInPage.length,
          targetNames: targetsInPage.map(t => t.CustomerName)
        });
      }
    }

    return list;
  }, [pagedData, dataProcessingComplete, tableData.length, visitsDataMap, crmDataMap, formsDataMap, todaysTargetCustomerIds]);

  // Deferred rendering effect - render rows progressively to prevent UI freeze
  React.useEffect(() => {
    if (!pagedDataWithStats || pagedDataWithStats.length === 0) {
      setRenderedRowCount(10);
      return;
    }

    // Reset to initial render count
    setRenderedRowCount(Math.min(10, pagedDataWithStats.length));

    // Clear any pending render
    if (renderDeferRef.current) {
      clearTimeout(renderDeferRef.current);
    }

    // Progressively render more rows
    let currentCount = 10;
    const increment = 20;
    const interval = 16; // ~60fps

    const renderMore = () => {
      currentCount += increment;
      if (currentCount < pagedDataWithStats.length) {
        setRenderedRowCount(currentCount);
        renderDeferRef.current = setTimeout(renderMore, interval);
      } else {
        setRenderedRowCount(pagedDataWithStats.length);
      }
    };

    // Start deferred rendering after a brief delay to show initial rows
    renderDeferRef.current = setTimeout(renderMore, 100);

    return () => {
      if (renderDeferRef.current) {
        clearTimeout(renderDeferRef.current);
      }
    };
  }, [pagedDataWithStats]);

  // Debug: Log data flow (only in development)
  React.useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log('📊 [Customers] Data flow:', {
        tableDataLength: tableData?.length || 0,
        filteredDataLength: filteredData?.length || 0,
        pagedDataLength: pagedData?.length || 0,
        currentPage,
        totalPages
      })
    }
  }, [tableData, filteredData, pagedData, currentPage, totalPages])

  const getPaginationItems = (currentPage, totalPages) => {
    const items = []
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        items.push(i)
      }
    } else {
      items.push(1)
      if (currentPage > 4) {
        items.push('ellipsis-prev')
      }
      let start = Math.max(2, currentPage - 2)
      let end = Math.min(totalPages - 1, currentPage + 2)
      for (let i = start; i <= end; i++) {
        items.push(i)
      }
      if (currentPage < totalPages - 3) {
        items.push('ellipsis-next')
      }
      items.push(totalPages)
    }
    return items
  }

  const handleViewProfile = useCallback((customer) => {
    navigate(`/customers/${encodeURIComponent(customer.CustomerID)}`)
  }, [navigate])

  // New: Assign by district
  const [assignByDistrict, setAssignByDistrict] = useState(false)
  const [selectedCity, setSelectedCity] = useState('')
  const [selectedDistricts, setSelectedDistricts] = useState([])
  // Get unique cities and districts from tableData
  const uniqueCities = Array.from(new Set(tableData.map((row) => row.Area).filter(Boolean)))
  const uniqueDistricts = selectedCity
    ? Array.from(new Set(tableData.filter(row => row.Area === selectedCity).map((row) => row.District).filter(Boolean)))
    : []

  // Row button: open single assign modal
  const handleAssignClick = useCallback((customer) => {
    setSelectedCustomer(customer)
    setSelectedManager(customer.ManagerName || '')
    setTarget(customer.Target || '')
    setSingleAssignModal(true)
    setAssignSuccess(null)
  }, [])

  // Manual Check-In modal state and logic (mimics row check-in, but manual entry)
  const [manualCheckIn, setManualCheckIn] = useState({
    name: '',
    phone: '',
    location: '',
    note: '',
    visitOutcome: '',
    visitSummary: '',
    nextAction: '',
  })
  const [manualCheckInError, setManualCheckInError] = useState(null)
  // Automatically collect location for manual check-in
  useEffect(() => {
    if (showManualCheckInModal) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const { latitude, longitude } = pos.coords
            setManualCheckIn((prev) => ({ ...prev, location: `${latitude},${longitude}` }))
          },
          () => {
            // leave location blank if denied
          },
        )
      }
    } else {
      // Reset location when modal closes
      setManualCheckIn((prev) => ({ ...prev, location: '' }))
    }
  }, [showManualCheckInModal])
  const [manualCheckInLoading, setManualCheckInLoading] = useState(false)
  const [manualCheckInSuccess, setManualCheckInSuccess] = useState(null)

  // Handle new customer manual check-in
  const handleNewCustomerCheckIn = () => {
    setShowManualCheckInModal(true);
  }

  // --- Manual Check-In Autocomplete States ---
  const [manualCheckInResult, setManualCheckInResult] = useState(null) // store values for form
  const [showCheckInSuccessModal, setShowCheckInSuccessModal] = useState(false)
  const [customerDropdownVisible, setCustomerDropdownVisible] = useState(false)
  const [customerDropdownList, setCustomerDropdownList] = useState([])
  const [customerDropdownIndex, setCustomerDropdownIndex] = useState(-1)

  // Read router location state so other parts of the app can open the manual check-in modal
  // (the bottom-nav and shared ManualCheckInModal dispatch a global event that navigates
  // to /customers with state.modalopen or state.openManualCheckin). Consume the flag here
  // and clear it so the modal does not re-open on back/refresh.
  const location = useLocation()
  useEffect(() => {
    try {
      const s = location && location.state
      if (s && (s.modalopen || s.openManualCheckin || s.openManual)) {
        setShowManualCheckInModal(true)
        // Replace current history entry to remove the modal flag(s)
        navigate(location.pathname, { replace: true, state: { ...s, modalopen: false, openManualCheckin: false, openManual: false } })
      }
    } catch (err) {
      // ignore navigation errors
    }
  }, [location, navigate])

  // Autocomplete: filter customer list as user types
  const handleManualCheckInNameChange = async (e) => {
    const value = e.target.value;
    setManualCheckIn((prev) => ({ ...prev, name: value }));
    
    if (value.trim() === '') {
      setCustomerDropdownVisible(false);
      setCustomerDropdownList([]);
      return;
    }

    // Show suggestions immediately for 2+ characters
    if (value.length >= 2) {
      const valLower = value.toLowerCase();
      // Search by name or phone number
      const matches = tableData.filter(row => 
        (row.CustomerName || '').toLowerCase().includes(valLower) ||
        (row.Mobile || '').includes(value)
      ).slice(0, 10); // Limit to 10 results for performance

      setCustomerDropdownList(matches);
      setCustomerDropdownVisible(matches.length > 0);
      setCustomerDropdownIndex(-1);
    } else {
      setCustomerDropdownList([]);
      setCustomerDropdownVisible(false);
    }

    // Get location in background without blocking
    if (!manualCheckIn.location) {
      getBrowserLocationString().then(loc => {
        setManualCheckIn((prev) => ({ ...prev, location: loc }));
      }).catch(() => {
        // Silently handle error
      });
    }
  };

  // Handle dropdown selection (mouse or keyboard)
  const handleCustomerDropdownSelect = (customer) => {
    setManualCheckIn((prev) => ({ ...prev, name: customer.CustomerName, phone: customer.Mobile, location: customer.CustomerLocation || '' }));
    setCustomerDropdownVisible(false);
    setCustomerDropdownList([]);
    setCustomerDropdownIndex(-1);
    setManualCheckInResult({ type: 'existing', customer });
  };

  // Keyboard navigation for dropdown
  const handleCustomerDropdownKeyDown = (e) => {
    if (!customerDropdownVisible || customerDropdownList.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCustomerDropdownIndex((prev) => Math.min(prev + 1, customerDropdownList.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCustomerDropdownIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      if (customerDropdownIndex >= 0 && customerDropdownIndex < customerDropdownList.length) {
        handleCustomerDropdownSelect(customerDropdownList[customerDropdownIndex]);
      }
    }
  };

  // --- Main manual check-in handler --

  const handleManualCheckIn = async () => {
    setManualCheckInError(null);
    if (!manualCheckIn.phone || manualCheckIn.phone.trim() === '') {
      setManualCheckInError('رقم الجوال مطلوب');
      return;
    }
    if (!manualCheckIn.note || manualCheckIn.note.trim() === '') {
      setManualCheckInError('الملاحظة مطلوبة');
      return;
    }
    // Prepare to take a photo and submit after capture
    setManualCheckInLoading(true);
    setManualCheckInSuccess(null);
    setCheckInMode('manual');
    setPendingSubmitAfterPhoto(true);
    setIsPicturePending(true);
    setShowCameraModal(true);

    // The actual submission will occur after the picture is captured in doSubmitManualCheckIn
    function levenshtein(a, b) {
      if (!a || !b) return Math.max((a || '').length, (b || '').length);
      const matrix = [];
      for (let i = 0; i <= b.length; i++) matrix[i] = [i];
      for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
      for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
          if (b.charAt(i - 1) === a.charAt(j - 1)) {
            matrix[i][j] = matrix[i - 1][j - 1];
          } else {
            matrix[i][j] = Math.min(
              matrix[i - 1][j - 1] + 1,
              matrix[i][j - 1] + 1,
              matrix[i - 1][j] + 1
            );
          }
        }
      }
      return matrix[b.length][a.length];
    }

    // Helper: similarity score (0 = exact, higher = less similar)
    function nameSimilarity(a, b) {
      return levenshtein((a||'').toLowerCase(), (b||'').toLowerCase());
    }

    try {
      // If user selected an existing customer from dropdown, treat as check-in for that customer
      if (manualCheckInResult && manualCheckInResult.type === 'existing' && manualCheckInResult.customer) {
        // You can add any special logic here if needed
        // For now, just proceed as normal check-in
      }
      // Fetch both Current Active Customers and Visits
      const spreadsheetId = '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk';
      const [activeCustomers, visits] = await Promise.all([
        googleSheets.getSheetData(spreadsheetId, 'Current Active Customers'),
        googleSheets.getSheetData(spreadsheetId, 'Visits'),
      ]);
      // Gather all customers and compare names
      let matches = [];
      for (const row of activeCustomers || []) {
        const city = row['City'] || row['المدينة'] || '';
        if (city !== 'الرياض') continue;
        const existingName = row['Customer Name'] || row['Customer'] || '';
        if (existingName) {
          matches.push({
            name: existingName,
            source: 'Active Customers',
            row,
            similarity: nameSimilarity(customer, existingName)
          });
        }
      }
      for (const row of visits || []) {
        const city = row['City'] || row['المدينة'] || '';
        if (city !== 'الرياض') continue;
        const existingName = row['Customer Name'] || row['Customer'] || '';
        if (existingName) {
          matches.push({
            name: existingName,
            source: 'Visits',
            row,
            similarity: nameSimilarity(customer, existingName)
          });
        }
      }
      // Improved matching: exact, substring, word-by-word, then close Levenshtein
      const inputLower = (customer || '').toLowerCase();
      const inputWords = inputLower.split(/\s+/).filter(Boolean);
      const genericWords = [
        'شقق', 'شقة', 'مفروشة', 'مفروشه', 'المفروشة', 'المفروشه',
        'فاخرة', 'الفاخرة', 'للشقق', 'المخدومة', 'المخدومه',
        'سكنية', 'سكنيه', 'للوحدات', 'للوحدات السكنية', 'للوحدات السكنيه',
        'السكنية', 'السكنيه', 'شهري', 'سنوي', 'شهري وسنوي', 'شهري و سنوي',
        'فندقية', 'الفندقية', 'فندقيه', 'الفندقيه',
        'عمارة',
        'شركة', 'مؤسسة', 'مكتب', 'منتجع', 'شاليهات',
        'بلازا', 'فيلا', 'فلل', 'سويتس', 'سويت', 'ريزيدنس',
        'للأجنحة', 'للأجنحه', 'للإيجار', 'للايجار',
        'العقارية', 'للعقارات', 'الماسية', 'الذهبي', 'الذهبيه', 'الذهبي',
        'المميزة', 'المميز', 'المشرق', 'الشرق', 'الغربية', 'الجنوب', 'الشمال', 'الشرقية', 'الغربية', 'العليا', 'السفلى',
        'رقم', 'رقم1', 'رقم2', 'رقم3', 'رقم4', 'رقم5',
        '1', '2', '3', '4', '5', '6', '7', '8', '9', '10',
        // Add more as needed from your data
      ];
      function nameWords(str) {
        return (str || '').toLowerCase().split(/\s+/).filter(Boolean);
      }
      let exactMatches = matches.filter(m => m.name.toLowerCase() === inputLower);
      let substringMatches = matches.filter(m => m.name.toLowerCase().includes(inputLower) && m.name.toLowerCase() !== inputLower);
      let wordMatches = matches.filter(m => {
        const customerWords = nameWords(m.name);
        // Only match if the word is not generic
        return inputWords.some(word => !genericWords.includes(word) && customerWords.includes(word)) && m.name.toLowerCase() !== inputLower && !m.name.toLowerCase().includes(inputLower);
      });
      let closeMatches = matches.filter(m => m.similarity <= 2 && !m.name.toLowerCase().includes(inputLower) && !wordMatches.includes(m));
      // Remove duplicates
      const seen = new Set();
      function unique(arr) {
        return arr.filter(m => {
          const key = m.name + m.source;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
      }
      exactMatches = unique(exactMatches);
      substringMatches = unique(substringMatches);
      wordMatches = unique(wordMatches);
      closeMatches = unique(closeMatches);
      // Limit to top 10 most relevant matches
      const filteredMatches = [...exactMatches, ...substringMatches, ...wordMatches, ...closeMatches].slice(0, 10);
      // If matches found and not already shown, show suggestions and do NOT submit
      // (But now, we use the dropdown for suggestions, so skip this step)

      // No matches, or user confirmed, proceed with new check-in
      const url =
  `https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec` +
  `?action=visit` +
  `&timestamp=${encodeURIComponent(timestamp)}` +
  `&Assignee=${encodeURIComponent(assignee)}` +
  `&Customer=${encodeURIComponent(customer)}` +
  `&locationstamp=${encodeURIComponent(locationstamp)}` +
  `&Customer%20Location=${encodeURIComponent(userLocation)}` +
  `&Notes=${encodeURIComponent(note)}` +
  `&Phone%20Number=${encodeURIComponent(phone)}` +
  `&VisitSuccessStatus=${encodeURIComponent(manualCheckIn.visitOutcome)}` +
  `&VisitResult=${encodeURIComponent(manualCheckIn.visitSummary)}` +
  `&NextAction=${encodeURIComponent(manualCheckIn.nextAction)}`;
      // We do not submit here; submission is handled after photo capture
      // The captured picture will be uploaded and then doSubmitManualCheckIn will post the data
    } catch (err) {
      setManualCheckInSuccess('Error: ' + err.message);
    } finally {
      // Keep loading true until photo capture completes submission
    }
  }

  // Called after picture capture to submit manual check-in
  const doSubmitManualCheckIn = async (imageData = null) => {
    // Use manualCheckIn fields and capturedPicture
    setManualCheckInLoading(true);
    try {
      // Prevent duplicate visits
      const alreadyCheckedIn = await hasVisitToday(manualCheckIn.name, googleSheets);
      if (alreadyCheckedIn) {
        setManualCheckInError('تم تسجيل زيارة لهذا العميل اليوم بالفعل.');
        setManualCheckInLoading(false);
        return;
      }

      const timestamp = new Date().toISOString();
      const assignee = user?.username || '';
      const customer = manualCheckIn.name;
      const phone = manualCheckIn.phone;

      // Get representative current location
      let locationstamp = '';
      try {
        const pos = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
        });
        locationstamp = `${pos.coords.latitude},${pos.coords.longitude}`;
      } catch (err) {
        console.warn('Manual checkin geolocation failed', err);
      }

      let customerLocation = '';
      if (manualCheckInResult && manualCheckInResult.type === 'existing' && manualCheckInResult.customer) {
        customerLocation = manualCheckInResult.customer.CustomerLocation || '';
      } else {
        customerLocation = manualCheckIn.location || '';
      }

      const note = manualCheckIn.note || 'Manual Check in';
      const url =
        `https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec` +
        `?action=visit` +
        `&timestamp=${encodeURIComponent(timestamp)}` +
        `&Assignee=${encodeURIComponent(assignee)}` +
        `&Customer=${encodeURIComponent(customer)}` +
        `&locationstamp=${encodeURIComponent(locationstamp)}` +
        `&Customer%20Location=${encodeURIComponent(customerLocation)}` +
        `&Notes=${encodeURIComponent(note)}` +
        `&Phone%20Number=${encodeURIComponent(phone)}` +
        `&VisitSuccessStatus=${encodeURIComponent(manualCheckIn.visitOutcome)}` +
        `&VisitResult=${encodeURIComponent(manualCheckIn.visitSummary)}` +
        `&NextAction=${encodeURIComponent(manualCheckIn.nextAction)}` +
        `&PhotoURL=${encodeURIComponent((imageData || capturedPicture)?.url || '')}` +
        `&photo_id=${encodeURIComponent((imageData || capturedPicture)?.fileId || '')}`; // Column K - Google Drive file ID
    
    // Debug: Log photo data being sent for manual check-in
    console.log('🔍 DEBUG: Submitting manual check-in with photo data:', {
      imageData: imageData ? { url: imageData.url, fileId: imageData.fileId } : null,
      capturedPicture: capturedPicture ? { url: capturedPicture.url, fileId: capturedPicture.fileId } : null,
      finalPhotoId: (imageData || capturedPicture)?.fileId || ''
    });

      const response = await fetch(url);
      const result = await response.json();
      if (result.success) {
        setManualCheckInSuccess('تم تسجيل الزيارة بنجاح!');
        setManualCheckInResult({ name: customer, phone, location: customerLocation, note });
        setTimeout(() => {
          setShowManualCheckInModal(false);
          setManualCheckIn({ name: '', phone: '', location: '', note: '' });
          setManualCheckInSuccess(null);
          setManualCheckInResult(null);
          setCapturedPicture(null);
          setPendingSubmitAfterPhoto(false);
        }, 3000);
      } else {
        setManualCheckInSuccess('Failed: ' + (result.message || 'Unknown error'));
      }
    } catch (err) {
      setManualCheckInSuccess('Error: ' + err.message);
    } finally {
      setManualCheckInLoading(false);
    }
  }

  // Header button: open bulk assign modal
  const handleBulkAssignClick = useCallback(() => {
    setSelectedCustomer(null)
    setSelectedManager('')
    setTarget('')
    setAssignModal(true)
    setAssignSuccess(null)
    setAssignByDistrict(true)
    setSelectedCity('')
    setSelectedDistricts([])
  }, [])

  // Bulk assign save
  const handleBulkAssignSave = async () => {
    if (selectedDistricts.length > 0 && (selectedManager || target)) {
      // Get all customers in selected districts
      const customersToAssign = tableData.filter(c => selectedDistricts.includes(c.District))
      const requests = customersToAssign.map((customer) => {
        const query = customer.CustomerID || customer.Mobile
        const url =
          `https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec` +
          `?action=assign_customer` +
          `&sheetName=Current Active Customers` +
          `&query=${encodeURIComponent(query)}` +
          `&assignee=${encodeURIComponent(selectedManager || '')}` +
          `&target=${encodeURIComponent(target || '')}` +
          `&username=${encodeURIComponent(user?.username || '')}`
        return fetch(url)
          .then((response) => response.json())
          .catch(() => ({ success: false }))
      })
      const results = await Promise.all(requests)
      const allSuccess = results.every((r) => r.success)
      setTableData((prev) =>
        prev.map((c) =>
          selectedDistricts.includes(c.District) ? { ...c, Assignee: salesRep || c.Assignee } : c,
        ),
      )
      setAssignModal(false)
      if (allSuccess) {
        setAssignSuccess('All customers in selected districts assigned!')
      } else {
        setAssignSuccess('Some assignments failed. Please check network or permissions.')
      }
    }
  }

  // Single assign save
  const handleSingleAssignSave = async () => {
    if (selectedCustomer && (selectedManager || target)) {
      const query = selectedCustomer.CustomerID || selectedCustomer.Mobile
      const url =
        `https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec` +
        `?action=assign_customer` +
        `&sheetName=Current Active Customers` +
        `&query=${encodeURIComponent(query)}` +
        `&assignee=${encodeURIComponent(selectedManager || '')}` + // Sales rep (Visit) in Assignee column
        `&target=${encodeURIComponent(target || '')}` + // Telesales (CRM) in Target column
        `&username=${encodeURIComponent(user?.username || '')}`
      try {
        const response = await fetch(url)
        const result = await response.json()
        if (result.success) {
          setAssignSuccess('Assignment updated!')
          setTableData((prev) =>
            prev.map((c) => {
              if (c.CustomerID === selectedCustomer.CustomerID) {
                return {
                  ...c,
                  Assignee: salesRep || c.Assignee,
                  Target: targetValue || c.Target,
                }
              }
              return c
            }),
          )
          setTimeout(() => setSingleAssignModal(false), 1000)
        } else {
          setAssignSuccess('Failed: ' + (result.message || 'Unknown error'))
        }
      } catch (err) {
        setAssignSuccess('Error: ' + err.message)
      }
    }
  }

  // Helper to get browser location
  const getCurrentLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'))
      } else {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const { latitude, longitude } = pos.coords
            resolve(`${latitude},${longitude}`)
          },
          (err) => reject(err),
        )
      }
    })
  }

  // Removed duplicate confirmation handlers - integrated into main modal

  // Helper function to save a single batch of customers
  // Always uses GET to avoid CORS preflight issues with Google Apps Script
  const saveBatchToSheets = async (customers, assignee, targetDate, dateStr, BASE_URL, username, t) => {
    const customersJson = JSON.stringify(customers);
    
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000);

        // Always use GET - Google Apps Script doesn't handle POST CORS preflight well
        const params = new URLSearchParams();
        params.append('action', 'save_todays_target');
        params.append('targetDate', dateStr);
        params.append('date', dateStr);
        params.append('assignee', assignee || 'All');
        params.append('customers', customersJson);
        params.append('username', username || '');
        const url = `${BASE_URL}?${params.toString()}`;
        
        const response = await fetch(url, {
          method: 'GET',
          mode: 'cors',
          headers: {
            'Accept': 'application/json',
          },
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorText = await response.text().catch(() => response.statusText);
          throw new Error(`HTTP ${response.status}: ${errorText}`);
        }

        const data = await response.json();

        if (data.success === true) {
          return { success: true, data, count: data.count };
        } else {
          return { success: false, error: data.message || 'Backend returned success: false', data };
        }
      } catch (error) {
        if (attempt === 3) {
          return { success: false, error: error.message || 'All retry attempts failed' };
        }
        await new Promise(resolve => setTimeout(resolve, 500 * Math.pow(2, attempt - 1)));
      }
    }
    return { success: false, error: 'All retry attempts failed' };
  };

  // Save today's target customers to Google Sheets
  const saveTodaysTargetToSheets = async (targetCustomers, assignee, targetDate) => {
    // Copied design from Customers.js (1939-1971) for uniform retry + POST structure
    if (!targetCustomers || !Array.isArray(targetCustomers) || targetCustomers.length === 0) {
      setAssignSuccess(
        !targetCustomers || !Array.isArray(targetCustomers)
          ? t('Invalid customer data', 'بيانات العملاء غير صحيحة')
          : t('No customers selected', 'لم يتم تحديد أي عملاء')
      );
      return { success: false };
    }
    if (!targetDate) {
      setAssignSuccess(t('Target date is required', 'تاريخ الهدف مطلوب'));
      return { success: false };
    }

    // Normalize/format customers for backend
    const formattedCustomers = targetCustomers.map(c => {
      const customerId = c.CustomerID || c['Customer ID'] || c.customerId || c.id || '';
      const customerName = c.CustomerName || c['Customer Name'] || c.customerName || c.name || c.customer || '';
      const district = c.District || c['District'] || c.district || '';
      const assigneeValue = c.Assignee || c['Assignee'] || c.assignee || assignee || '';
      const zone = c.Zone || c.zone || c.zoneKey || '';
      const recommendedType = c.recommendedType || c.Class_type || c.classType || 'visit';
      const status = (typeof c.status === 'object' && c.status?.status) ? c.status.status : (c.status || 'Active');
      return {
        customerId: String(customerId).trim(),
        customerName: String(customerName).trim(),
        district: String(district).trim(),
        assignee: String(assigneeValue).trim() || 'Unassigned',
        zone: String(zone).trim(),
        recommendedType: String(recommendedType).trim(),
        status: String(status).trim(),
      };
    }).filter(c => c.customerId || c.customerName);

    const BASE_URL = 'https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec';
    const dateStr = targetDate instanceof Date 
      ? targetDate.toISOString().split('T')[0]
      : (targetDate || new Date().toISOString().split('T')[0]);

    // Calculate safe batch size based on URL length limits
    // Google Apps Script GET URLs should stay under ~2000 chars to be safe
    // Base URL + params overhead is ~400 chars, leaving ~1600 for customer data
    const BASE_URL_LENGTH = BASE_URL.length;
    const BASE_PARAMS_LENGTH = 200; // Approximate length of base params (action, date, assignee, username)
    const SAFE_URL_LENGTH = 1900; // Stay under 2000 to be safe
    const AVAILABLE_LENGTH = SAFE_URL_LENGTH - BASE_URL_LENGTH - BASE_PARAMS_LENGTH;
    
    // Estimate: each customer takes ~150-200 chars when JSON stringified and URL encoded
    // Use conservative estimate of 200 chars per customer
    const ESTIMATED_CHARS_PER_CUSTOMER = 200;
    const CALCULATED_BATCH_SIZE = Math.floor(AVAILABLE_LENGTH / ESTIMATED_CHARS_PER_CUSTOMER);
    const BATCH_SIZE = Math.min(100, Math.max(50, CALCULATED_BATCH_SIZE)); // Between 50-100 customers per batch
    
    // Batch if URL would be too long or if we have many customers
    const testParams = new URLSearchParams({
      action: 'save_todays_target',
      targetDate: dateStr,
      date: dateStr,
      assignee: assignee || 'All',
      username: user?.username || '',
    });
    const testUrl = `${BASE_URL}?${testParams.toString()}`;
    const needsBatching = testUrl.length > SAFE_URL_LENGTH || formattedCustomers.length > BATCH_SIZE;
    
    if (needsBatching) {
      console.log(`📦 Batching ${formattedCustomers.length} customers into batches of ${BATCH_SIZE}`);
      const batches = [];
      for (let i = 0; i < formattedCustomers.length; i += BATCH_SIZE) {
        batches.push(formattedCustomers.slice(i, i + BATCH_SIZE));
      }
      
      let totalSaved = 0;
      let totalFailed = 0;
      const errors = [];
      
      // Process batches sequentially to avoid overwhelming the backend
      for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
        const batch = batches[batchIndex];
        console.log(`📤 Processing batch ${batchIndex + 1}/${batches.length} (${batch.length} customers)`);
        
        const batchResult = await saveBatchToSheets(batch, assignee, targetDate, dateStr, BASE_URL, user?.username || '', t);
        
        if (batchResult.success) {
          totalSaved += batch.length;
          setAssignSuccess(t(`Saved batch ${batchIndex + 1}/${batches.length} (${totalSaved}/${formattedCustomers.length} total)`, `تم حفظ الدفعة ${batchIndex + 1}/${batches.length} (${totalSaved}/${formattedCustomers.length} إجمالي)`));
        } else {
          totalFailed += batch.length;
          errors.push(`Batch ${batchIndex + 1}: ${batchResult.error || 'Unknown error'}`);
          console.error(`❌ Batch ${batchIndex + 1} failed:`, batchResult.error);
        }
        
        // Small delay between batches to avoid rate limiting
        if (batchIndex < batches.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
      
      if (totalSaved > 0) {
        return {
          success: true,
          data: { count: totalSaved, total: formattedCustomers.length, failed: totalFailed },
          message: `Saved ${totalSaved} of ${formattedCustomers.length} customers`,
        };
      } else {
        return {
          success: false,
          error: `All batches failed. Errors: ${errors.join('; ')}`,
        };
      }
    }

    // For smaller lists that fit in a single GET request, process normally
    // Always use GET to avoid CORS preflight issues
    const customersJson = JSON.stringify(formattedCustomers);
    
    // Use retry logic with timeout to prevent indefinite hangs
    let result;
    let lastError;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000);

        // Always use GET - Google Apps Script doesn't handle POST CORS preflight well
        const params = new URLSearchParams();
        params.append('action', 'save_todays_target');
        params.append('targetDate', dateStr);
        params.append('date', dateStr);
        params.append('assignee', assignee || 'All');
        params.append('customers', customersJson);
        params.append('username', user?.username || '');
        const url = `${BASE_URL}?${params.toString()}`;
        
        const response = await fetch(url, {
          method: 'GET',
          mode: 'cors',
          headers: {
            'Accept': 'application/json',
          },
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorText = await response.text().catch(() => response.statusText);
          throw new Error(`HTTP ${response.status}: ${errorText}`);
        }

        const data = await response.json();

        // Check backend's actual success value
        if (data.success === true) {
          result = {
            success: true,
            data,
            status: response.status,
            message: data.message,
            count: data.count
          };
          setAssignSuccess(t('Saved to Google Sheets!', 'تم الحفظ في Google Sheets!'));
          break; // Success, exit retry loop
        } else {
          // Backend returned success: false
          lastError = new Error(data.message || 'Backend returned success: false');
          result = { success: false, error: lastError.message, data };
          setAssignSuccess(t('Failed: ', 'فشل: ') + (data.message || 'Unknown error'));
          break; // Don't retry on backend errors (they won't change)
        }
      } catch (error) {
        lastError = error;
        console.warn(`Attempt ${attempt}/3 failed:`, error.message);

        if (attempt < 3) {
          const delay = 500 * Math.pow(2, attempt - 1);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    if (!result) {
      // All retries failed (network/HTTP errors)
      result = { success: false, error: lastError?.message || 'All retry attempts failed' };
      setAssignSuccess('Error: ' + (lastError?.message || 'All retry attempts failed'));
    }

    return result;
  }

  // Generate daily assignment recommendations
  const handleGenerateRecommendations = async () => {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:2212',message:'Generate button clicked in modal',data:{selectedDate:selectedRecommendationDate,selectedAssignee:selectedRecommendationAssignee},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    // Use the background generator but keep the manual UI feedback
    setRecommendationLoading(true);
    try {
      const result = await backgroundGenerateRecommendations({
        customers: tableData,
        visits: visitsByDateAll,
        crm: crmActivitiesAll,
        forms: formsDataAll,
        assignee: selectedRecommendationAssignee,
        targetDate: selectedRecommendationDate,
        forcePublish: true
      });

      if (result && result.success && result.dailyAssignments && result.dailyAssignments.length > 0) {
        setSelectedRecommendationDay(1);
        setRecommendations(result);
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:2226',message:'Generate completed successfully',data:{dailyAssignmentsCount:result.dailyAssignments.length,hasRecommendations:true},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
        // #endregion
      } else if (result) {
        setRecommendations(result);
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:2230',message:'Generate completed with no assignments',data:{hasRecommendations:false},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
        // #endregion
      } else {
        setRecommendations({ success: false, error: t('No recommendations generated', 'لم يتم إنشاء توصيات') });
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:2232',message:'Generate failed - no result',data:{hasRecommendations:false},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
        // #endregion
      }
    } catch (error) {
      console.error('Error generating recommendations (manual):', error);
      setRecommendations({ success: false, error: error.message || t('Error generating recommendations', 'خطأ في إنشاء التوصيات') });
      toast.error(t('Error generating recommendations', 'خطأ في إنشاء التوصيات'), 4000);
    } finally {
      setRecommendationLoading(false);
    }
  }

  // Background generator: non-blocking, cached, and optionally auto-applies results
  async function backgroundGenerateRecommendations({customers, visits, crm, forms, assignee, targetDate, forcePublish} = {}) {
    // Use latest values when not provided
    const input = {
      customers: customers || tableData,
      visits: visits || visitsByDateAll,
      crmActivities: crm || crmActivitiesAll,
      formsData: forms || formsDataAll,
      assignee: assignee || selectedRecommendationAssignee,
      targetDate: targetDate || selectedRecommendationDate,
    };

    // Small anti-lock step — allow render to finish
    await new Promise((resolve) => setTimeout(resolve, 0));

    // Try to read a cached recommendation result and skip generation if it's within the TTL
    const cachedKey = 'cachedRecommendations';
    const cached = (() => {
      try { return JSON.parse(localStorage.getItem(cachedKey)); } catch { return null }
    })();
    const now = Date.now();

    // If cached result exists and is younger than TTL and not forcePublish - reuse it
    if (cached && !forcePublish) {
      const ageMs = now - (cached.timestamp || 0);
      if (ageMs <= RECOMMENDATION_TTL_MS) {
        // Check if customer set or important inputs changed since cache
        try {
          // The cache includes a summary key to detect changes, and also a summary of counts.
          if (cached.result) {
            // Use cached result - don't re-calc
            recommendationsRef.current = cached.result;
            recommendationSummaryRef.current = cached.key;
            // If forced publish by caller, set recommendations to trigger UI update
            if (forcePublish) setRecommendations(cached.result);
            // Update today's target IDs as fallback
            if (cached.result && cached.result.todaysTargetCustomerIds && cached.result.todaysTargetCustomerIds.length > 0) {
              setTodaysTargetCustomerIds(new Set(cached.result.todaysTargetCustomerIds));
            }
            return cached.result;
          }
        } catch (err) {
          // Drop invalid cache
        }
      }
    }

    let result;
    try {
      // Run the recommendation generator. This is CPU bound. We intentionally run it
      // only when necessary and store results to localStorage for 7 days to avoid frequent runs.
      // Dynamically import to reduce initial bundle size and delay heavy computation until needed
      const { generateDailyRecommendations } = await import('../../utils/dailyAssignmentRecommendation');
      result = await generateDailyRecommendations({
        customers: input.customers,
        visits: input.visits,
        crmActivities: input.crmActivities,
        formsData: input.formsData,
        targetDate: input.targetDate,
        customersPerDay: { min: 8, max: 12 },
        assignee: input.assignee
      });
    } catch (err) {
      console.error('backgroundGenerateRecommendations error', err);
      return null;
    }

    // Lightweight summary key to detect meaningful changes
    const summaryKey = result && result.summary ? JSON.stringify(result.summary) : JSON.stringify(result || {});

    // publish to UI only on meaningful changes or if the caller requested forcePublish
      if (forcePublish || recommendationSummaryRef.current !== summaryKey) {
      recommendationSummaryRef.current = summaryKey;
      recommendationsRef.current = result;
      if (forcePublish) setRecommendations(result);

      // Update the visible badge/targetIds only when the result has todaysTargetCustomerIds
      if (result && result.todaysTargetCustomerIds && result.todaysTargetCustomerIds.length > 0) {
        setTodaysTargetCustomerIds(new Set(result.todaysTargetCustomerIds));
      } else {
        setTodaysTargetCustomerIds(new Set());
      }

      // Save cached result with timestamp to localStorage (protect against huge objects by truncating summary) - we store key+result+timestamp
        try {
        const ts = Date.now();
        localStorage.setItem(cachedKey, JSON.stringify({ key: summaryKey, result, timestamp: ts }));
        recommendationLastGeneratedAtRef.current = ts;
        setRecommendationLastGeneratedAt(ts);
      } catch (err) {
        console.error('Failed to save recommendation cache:', err);
      }

      // Removed duplicate confirmation modal - everything is now in the main recommendation modal



      // Persist cached recommendations to localStorage to avoid re-generation on reload
      try {
        localStorage.setItem('cachedRecommendations', JSON.stringify({ key: summaryKey, result }));
      } catch (e) {
        /* ignore storage failures */
      }
    }

    return result;
  }

  // Quick one-click recommendations flow for simplified UX
  const loadDistrictAssigneeGroups = async () => {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:2381',message:'By District button clicked',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    try {
      setRecommendationLoading(true);
            
      const groups = getRecommendationsByDistrictAndAssignee(
        tableData,
        visitsByDateAll,
        crmActivitiesAll,
        formsDataAll,
        user // Pass current user for permission filtering
      );
      
      setDistrictAssigneeGroups(groups);
      setShowDistrictModal(true);
      setSelectedAssignments([]); // Reset selections
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:2394',message:'District modal opened',data:{hasGroups:!!groups?.success,districtsCount:groups?.districts?.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
      // #endregion
    } catch (err) {
      console.error('Failed to load district/assignee groups:', err);
      alert(t('فشل تحميل المجموعات', 'Failed to load groups'));
    } finally {
      setRecommendationLoading(false);
    }
  };

  // Generate assignments from selected districts/assignees/clusters
  const confirmDistrictSelection = async () => {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:2405',message:'Confirm district selection clicked',data:{selectedAssignmentsCount:selectedAssignments.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    if (selectedAssignments.length === 0) {
      toast.warning(t('Please select at least one cluster', 'الرجاء اختيار مجموعة واحدة على الأقل'));
      return;
    }

    try {
      setRecommendationLoading(true);
      
      // Defer heavy computation to next event loop iteration
      await new Promise(resolve => setTimeout(resolve, 0));
      
      
      // Run generation as non-blocking task
      const result = await new Promise((resolve) => {
        setTimeout(() => {
          try {
            const res = generateAssignmentsFromSelection({
              customers: tableData,
              visits: visitsByDateAll,
              crmActivities: crmActivitiesAll,
              formsData: formsDataAll,
              selectedAssignments,
              targetDate: selectedRecommendationDate
            });
            resolve(res);
          } catch (err) {
            console.error('Generation error:', err);
            resolve(null);
          }
        }, 0);
      });

      if (result?.success) {
        // Prepare customers from selected clusters
        const allCustomers = result.dailyAssignments.reduce((acc, d) => acc.concat(d.customers || []), []);
        
        // Group customers by assignee
        const customersByAssignee = {};
        allCustomers.forEach(c => {
          const assignee = c.Assignee || c['Assignee'] || c.assignee || '';
          if (!customersByAssignee[assignee]) {
            customersByAssignee[assignee] = [];
          }
          customersByAssignee[assignee].push({
            customerId: c.CustomerID || c['Customer ID'] || c.customerId || '',
            customerName: c.CustomerName || c['Customer Name'] || c.customer || c.name || '',
            assignee: assignee,
            district: c.District || c['District'] || '',
            recommendedType: c.recommendedType || 'visit',
          });
        });

        // Create parallel tasks with concurrency limit to avoid UI freeze
        const submitTasks = Object.entries(customersByAssignee).map(
          ([assignee, customers]) => async () => {
            return saveTodaysTargetToSheets(customers, assignee, selectedRecommendationDate);
          }
        );

        // Execute with concurrency limit (max 3 parallel requests)
        const results = await executeWithConcurrencyLimit(submitTasks, 3);
        
        // Close modal before state updates
        setShowDistrictModal(false);
        
        // Use setTimeout to batch state updates
        await new Promise(resolve => setTimeout(resolve, 0));
        
        const allSuccess = results.every(r => r.success && r.data);
        
        if (allSuccess) {
          toast.success(t('Selections submitted to Today\'s Target successfully!', 'تم إرسال التحديدات إلى أهداف اليوم بنجاح!'), 4000);
          lastAppliedHashRef.current = null;
          setSelectedAssignments([]);
        } else {
          const failedCount = results.filter(r => !r.success || !r.data).length;
          toast.error(t(`${failedCount} submission(s) failed. Please try again.`, `فشل ${failedCount} من التقديمات. حاول مرة أخرى.`), 4000);
        }
      } else {
        toast.error(t('Failed to generate assignments', 'فشل إنشاء التعيينات'), 4000);
      }
    } catch (err) {
      console.error('Failed to generate assignments:', err);
      toast.error(t('Error generating assignments', 'خطأ في إنشاء التعيينات'), 4000);
    } finally {
      setRecommendationLoading(false);
    }
  };

  // Quick one-click recommendations flow for simplified UX
  const startQuickRecommendation = async () => {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:2496',message:'startQuickRecommendation called',data:{quickRecLoading},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion
    // Prevent duplicate triggers
    if (quickRecLoading) return;

    // set up UI progress
    setQuickRecLoading(true);
    setQuickRecProgress(0);

    // Start a timer that will slowly increase progress until generation completes
    let stopped = false;
    const intervalId = setInterval(() => {
      setQuickRecProgress(p => {
        if (p >= 95) return p; // leave room for finalization
        const next = Math.min(95, p + Math.floor(Math.random() * 10) + 3);
        return next;
      });
    }, 120);

    try {
      const result = await backgroundGenerateRecommendations({ forcePublish: true });

      // result might be null — if so we'll stop and show message
      clearInterval(intervalId);
      stopped = true;

      // simulate quick finishing
      setQuickRecProgress(100);

      // Wait a moment for UI to update before opening modal
      await new Promise(resolve => setTimeout(resolve, 300));

      if (!result || !result.dailyAssignments || result.dailyAssignments.length === 0) {
        // Nothing to show - still open modal to show message
        setRecommendations(result || { success: false, error: t('No recommendations generated', 'لم يتم إنشاء توصيات') });
        setShowRecommendationModal(true);
        setQuickRecEditableList([]);
      } else {
        // Flatten day 1 (today) customers; if no day 1, pick first available
        const day = result.dailyAssignments.find(d => d.day === 1) || result.dailyAssignments[0];
        const customers = (day && day.customers) ? day.customers.map(c => ({
          customerId: c.CustomerID || c['Customer ID'] || c.customerId || c.CustomerID || '',
          name: c.CustomerName || c['Customer Name'] || c.customer || c.name || '',
          district: c.District || c['District'] || c.area || '',
          city: c.City || c['City'] || c.Area || '',
          assignee: c.Assignee || c['Assignee'] || c.assignee || '',
        })) : [];

        setQuickRecEditableList(customers);
        // Set a default assignee if all customers share same assignee
        const uniqueAssignees = Array.from(new Set(customers.map(c => c.assignee).filter(Boolean)));
        setQuickRecAssignee(uniqueAssignees.length === 1 ? uniqueAssignees[0] : selectedRecommendationAssignee || null);

        // publish to modal for review - ensure result is set properly
        setRecommendations(result);
        setSelectedRecommendationDay(day?.day || 1);
        
        // Open modal after recommendations are set
        setShowRecommendationModal(true);
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:2553',message:'Recommendation modal opened after quick recommend',data:{hasRecommendations:!!result,dailyAssignmentsCount:result?.dailyAssignments?.length,selectedDay:day?.day},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
        // #endregion
        
        // Show success message
        toast.success(
          t(`Generated ${result.summary?.assignedCustomers || 0} recommendations across ${result.dailyAssignments.length} day(s)`, 
            `تم إنشاء ${result.summary?.assignedCustomers || 0} توصية عبر ${result.dailyAssignments.length} يوم/أيام`), 
          3000
        );
      }
    } catch (err) {
      console.error('Quick recommend failed', err);
      setRecommendations({ success: false, error: err.message || t('Failed to generate recommendations', 'فشل في إنشاء التوصيات') });
      setShowRecommendationModal(true);
      clearInterval(intervalId);
    } finally {
      if (!stopped) clearInterval(intervalId);
      // ensure progress shown then reset loader shortly after
      setTimeout(() => {
        setQuickRecLoading(false);
        setQuickRecProgress(0);
      }, 700);
    }
  }

  // Auto-generate recommendations in the background when key datasets change.
  React.useEffect(() => {
    if (!autoGenerateRecommendations) return;

    // Debounce to avoid thrashing during bulk updates
    if (recommendationDebounceRef.current) clearTimeout(recommendationDebounceRef.current);
    recommendationDebounceRef.current = setTimeout(() => {
      // Only auto-generate if cache is older than TTL to avoid frequent heavy runs
      const last = recommendationLastGeneratedAtRef.current || ((() => { try { const cached = JSON.parse(localStorage.getItem('cachedRecommendations')); return cached?.timestamp; } catch { return null } })());
      const now = Date.now();
      if (last && (now - last) < RECOMMENDATION_TTL_MS) {
        // Skip generation (cache is fresh)
        return;
      }
      backgroundGenerateRecommendations().catch(err => console.error('auto background generate failed', err));
    }, 900);

    return () => {
      if (recommendationDebounceRef.current) clearTimeout(recommendationDebounceRef.current);
    }
    // Only trigger when these data volumes or config change.
  }, [tableData?.length, visitsByDateAll?.length, crmActivitiesAll?.length, formsDataAll?.length, selectedRecommendationAssignee, selectedRecommendationDate, autoGenerateRecommendations]);

  // Handler for the new check-in flow
  // Cache location promise to avoid multiple geolocation requests
  const getLocationPromise = React.useRef(null);
  
  const getCachedLocation = async () => {
    if (!getLocationPromise.current) {
      getLocationPromise.current = getCurrentLocation()
        .then(loc => {
          setUserLocation(loc);
          return loc;
        })
        .catch(err => {
          setUserLocation(null);
          throw err;
        });
    }
    return getLocationPromise.current;
  };
  

  // When user clicks "Check-In" on a row (customer)

  const handleCheckInClick = useCallback(async (customer) => {
    setCheckInLoading(true);
    // Enforce "only today's targets allowed" rule when targets exist
    const id = String(customer.CustomerID || customer['Customer ID'] || customer.CustomerID || customer.CustomerName || '').trim();
    if (todaysTargetCustomerIds && todaysTargetCustomerIds.size > 0 && !todaysTargetCustomerIds.has(id)) {
      // Not an assigned target — show modal warning and stop
      setPendingCheckInCustomer(customer);
      setShowNotAssignedModal(true);
      setCheckInLoading(false);
      return;
    }
    try {
      const userLocation = await getCachedLocation();
      if (!userLocation || !customer.CustomerLocation) {
        // Open the check-in modal for editing/filling details first
        setCheckInMode('existing');
        setCheckInCustomer(customer);
        setCheckInLocation(userLocation || '');
        setShowCheckInModal(true);
        setCheckInLoading(false);
        return;
      }
      const distance = getDistanceMeters(userLocation, customer.CustomerLocation);
      setDistanceValue((distance / 1000).toFixed(2)); // in KM
      setModalLocation(customer.CustomerLocation);
      setPendingCheckInCustomer(customer);
      // Always open the distance confirmation dialog first when far or near.
      // The dialog will let the user confirm the location and then open the
      // check-in form modal (not the camera). The camera should only open
      // after the user fills and submits the check-in form (handleSubmitCheckIn).
      setShowDistanceModal(true);
    } catch (err) {
      setError(err.code === 1 ? 'يرجى تفعيل خدمة تحديد الموقع.' : 'تعذر الحصول على موقعك الحالي.');
    }
    setCheckInLoading(false);
  }, [getCachedLocation, getDistanceMeters]);

  

  // After confirming location (from distance modal), trigger picture capture
  const handleConfirmCheckInLocation = () => {
    // Instead of opening the camera immediately, open the check-in form modal so
    // the user can fill notes/outcomes. Camera will open after they submit the form.
    setShowDistanceModal(false);
    setCheckInMode('existing');
    setShowCheckInModal(true);
  }

  // Handler for successful picture capture
  const handlePictureCapture = async (imageData) => {
    setCapturedPicture(imageData);
    setShowCameraModal(false);

    // If we were waiting to submit after taking a photo, call the correct submitter
    if (pendingSubmitAfterPhoto) {
      setPendingSubmitAfterPhoto(false);
      setIsPicturePending(false);
      if (checkInMode === 'manual') {
        await doSubmitManualCheckIn(imageData); // Pass imageData directly
      } else {
        await doSubmitCheckIn(imageData); // Pass imageData directly
      }
      // reset mode after submission
      setCheckInMode(null);
      return;
    }

    // Otherwise this is a manual/new-customer flow — follow existing logic (legacy path)
    if (isPicturePending) {
      setIsPicturePending(false);
      try {
        setManualCheckInSuccess('تم تسجيل الزيارة بنجاح!');
        setTimeout(() => {
          setShowManualCheckInModal(false);
          setManualCheckIn({ name: '', phone: '', location: '', note: '' });
          setManualCheckInSuccess(null);
          setManualCheckInResult(null);
          setManualCheckInLoading(false);
        }, 2000);
      } catch (err) {
        setManualCheckInError('حدث خطأ أثناء تسجيل الزيارة');
        setManualCheckInLoading(false);
      }
    }
  }

  // Submit check-in with note, phone, user location, and picture
  const handleSubmitCheckIn = async () => {
    // If there's no captured picture yet, open camera and mark pending submission.
    if (!capturedPicture) {
      setPendingSubmitAfterPhoto(true);
      setIsPicturePending(true);
      setShowCameraModal(true);
      return;
    }
    // Otherwise we already have a picture — proceed with submission
    await doSubmitCheckIn();
  }

  // Core submit function used both when picture already exists and after picture capture
  const doSubmitCheckIn = async (imageData = null) => {
    setCheckInLoading(true);
    setCheckInSuccess(null);
    const timestamp = new Date().toISOString()
    const assignee = user?.username || ''
    const customer = checkInCustomer?.CustomerName || ''
    const phone = checkInCustomer?.Mobile || ''
    const customerLocation = checkInLocation || '';
    // Ensure we have the representative's current location
    let locationstamp = '';
    let geoError = null;
    if (navigator.geolocation) {
      try {
        const pos = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000 });
        });
        locationstamp = `${pos.coords.latitude},${pos.coords.longitude}`;
      } catch (err) {
        geoError = 'تعذر الحصول على موقع المندوب. يرجى السماح بمشاركة الموقع والمحاولة مرة أخرى.';
      }
    } else {
      geoError = 'المتصفح لا يدعم تحديد الموقع الجغرافي.';
    }
    if (!locationstamp) {
      setCheckInSuccess(geoError || 'تعذر الحصول على موقع المندوب.');
      setCheckInLoading(false);
      return;
    }
    const note = checkInNote || ''
    const url =
      `https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec` +
      `?action=visit` +
      `&timestamp=${encodeURIComponent(timestamp)}` +
      `&Assignee=${encodeURIComponent(assignee)}` +
      `&Customer=${encodeURIComponent(customer)}` +
      `&locationstamp=${encodeURIComponent(locationstamp)}` +
      `&Customer%20Location=${encodeURIComponent(customerLocation)}` +
      `&Notes=${encodeURIComponent(note)}` +
      `&Phone%20Number=${encodeURIComponent(phone)}` +
      `&VisitSuccessStatus=${encodeURIComponent(visitOutcome)}` +
      `&VisitResult=${encodeURIComponent(visitSummary)}` +
      `&NextAction=${encodeURIComponent(nextAction)}` +
      `&PhotoURL=${encodeURIComponent((imageData || capturedPicture)?.url || '')}` +
      `&photo_id=${encodeURIComponent((imageData || capturedPicture)?.fileId || '')}` // Column K - Google Drive file ID
    
    // Debug: Log photo data being sent
    console.log('🔍 DEBUG: Submitting check-in with photo data:', {
      imageData: imageData ? { url: imageData.url, fileId: imageData.fileId } : null,
      capturedPicture: capturedPicture ? { url: capturedPicture.url, fileId: capturedPicture.fileId } : null,
      finalPhotoId: (imageData || capturedPicture)?.fileId || ''
    });
    try {
      const response = await fetch(url)
      const result = await response.json()
      if (result.success) {
        setCheckInSuccess('تم تسجيل الزيارة بنجاح!')
        setTimeout(() => {
          setShowCheckInModal(false)
          setCheckInNote('')
          setCapturedPicture(null)
          setPendingSubmitAfterPhoto(false)
        }, 1200)
      } else {
        setCheckInSuccess('فشل: ' + (result.message || 'خطأ غير معروف'))
      }
    } catch (err) {
      setCheckInSuccess('خطأ: ' + err.message)
    } finally {
      setCheckInLoading(false)
    }
  }


  // دالة التحقق للفورم (نفس الدالة الموحدة)
  const hasFormToday = async (customerName) => {
    return hasVisitToday(customerName, googleSheets);
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="text-center">
          <span className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}></span>
          <div className="mt-3">Loading customers...</div>
        </div>
      </div>
    )
  }
  return (
    <div style={{ 
      background: 'linear-gradient(135deg, #f0f2f5 0%, #e4e7eb 100%)',
      minHeight: '100vh',
      padding: '1rem',
      paddingBottom: isMobile ? 'calc(80px + 2rem)' : '1rem',
    }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'flex-end', 
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
        flexWrap: 'wrap',
      }}>
        <button
          className={`btn btn-sm ${lang === 'ar' ? 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' : 'btn-outline-primary'}`}
          style={{ fontWeight: 600, borderRadius: 8, minWidth: 'fit-content', whiteSpace: 'nowrap', flexShrink: 0, padding: '8px 16px', background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)', color: '#ffffff' }}
          onClick={() => handleLangSwitch('ar')}
        >
          العربية
        </button>
        <button
          className={`btn btn-sm ${lang === 'en' ? 'btn-primary' : 'btn-outline-primary'}`}
          style={{ fontWeight: 600, borderRadius: 8, minWidth: 'fit-content', whiteSpace: 'nowrap', flexShrink: 0, padding: '8px 16px', background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)', color: '#ffffff' }}
          onClick={() => handleLangSwitch('en')}
        >
          English
        </button>
      </div>
      <CRow className="w-100 m-0 p-0" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <CCol xs={12} className="p-0">
          <div className="mb-4 w-100 customers-card modern-card" style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: '16px',
            boxShadow: '0 4px 16px rgba(99, 78, 155, 0.12)',
            border: '1px solid rgba(255, 255, 255, 0.5)',
            padding: '1.5rem',
          }}>
            <div className="modern-card-body">
              {/* Modern Header with Circular Icon Buttons */}
              <div className="modern-customers-header" style={{ marginBottom: 20 }}>
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-3">
                  {/* Top Action Buttons - Circular Icons */}
                  <div className="d-flex align-items-center gap-3 flex-wrap" style={{ flex: 1, minWidth: 'fit-content' }}>
                    {/* Show Filters Button - HIDE ON VERY SMALL MOBILE */}
                    {!isMobile || (isMobile && window.innerWidth > 480) ? (
                    <button
                      className="modern-action-btn"
                      onClick={() => setShowFilters((v) => !v)}
                      style={{
                        width: 64,
                        height: 64,
                        borderRadius: '50%',
                        border: '1px solid #e2e8f0',
                        background: showFilters ? 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' : '#ffffff',
                        color: showFilters ? '#ffffff' : '#6366f1',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        boxShadow: showFilters ? '0 4px 12px rgba(99, 102, 241, 0.3)' : '0 2px 6px rgba(0,0,0,0.08)',
                      }}
                      onMouseEnter={(e) => {
                        if (!showFilters) {
                          e.currentTarget.style.background = '#eef2ff';
                          e.currentTarget.style.transform = 'scale(1.05)';
                          e.currentTarget.style.boxShadow = '0 4px 12px rgba(99, 102, 241, 0.2)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!showFilters) {
                          e.currentTarget.style.background = '#ffffff';
                          e.currentTarget.style.transform = 'scale(1)';
                          e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.08)';
                        }
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="7" />
                        <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
                      </svg>
                      <span style={{ fontSize: 10, marginTop: 4, fontWeight: 600 }}>
                        {t('Filters', 'الفلاتر')}
                      </span>
                    </button>
                    ) : null}

                    {/* Previous Visits Button - HIDE ON MOBILE */}
                    {!isMobile && user && (hasPermission(user.role, PERMISSIONS.GENERATE_REPORTS) || user.role === 'sales_agent') && (
                      <button
                        className="modern-action-btn"
                        onClick={() => setShowVisitsModal(true)}
                        style={{
                          width: 64,
                          height: 64,
                          borderRadius: '50%',
                          border: '1px solid #e2e8f0',
                          background: '#ffffff',
                          color: '#6366f1',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = '#eef2ff';
                          e.currentTarget.style.transform = 'scale(1.05)';
                          e.currentTarget.style.boxShadow = '0 4px 12px rgba(99, 102, 241, 0.2)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = '#ffffff';
                          e.currentTarget.style.transform = 'scale(1)';
                          e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.08)';
                        }}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                        <span style={{ fontSize: 10, marginTop: 4, fontWeight: 600 }}>
                          {t('Previous', 'السابقة')}
                        </span>
                      </button>
                    )}

                    {/* New Customer Check-In Button - HIDDEN ON MOBILE (using FAB instead) */}
                  {!isMobile && user && (hasPermission(user.role, PERMISSIONS.GENERATE_REPORTS) || user.role === 'sales_agent') && (
                      <button
                        className="modern-action-btn"
                        onClick={() => {
                          setManualCheckInSuccess(null);
                          setManualCheckInError(null);
                          handleNewCustomerCheckIn();
                        }}
                        style={{
                          width: 64,
                          height: 64,
                          borderRadius: '50%',
                          border: 'none',
                          background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                          color: '#ffffff',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                          boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.05)';
                          e.currentTarget.style.boxShadow = '0 6px 16px rgba(99, 102, 241, 0.4)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1)';
                          e.currentTarget.style.boxShadow = '0 4px 12px rgba(99, 102, 241, 0.3)';
                        }}
                      >
                        <FaMapMarkerAlt style={{ fontSize: 22 }} />
                        <span style={{ fontSize: 10, marginTop: 4, fontWeight: 600 }}>
                          {t('New', 'جديد')}
                        </span>
                      </button>
                    )}

                    {/* District Assign Button */}
                    {user && (hasPermission(user.role, PERMISSIONS.EDIT_SALES)) && (
                      <button
                        className="modern-action-btn"
                        onClick={handleBulkAssignClick}
                        style={{
                          width: 64,
                          height: 64,
                          borderRadius: '50%',
                          border: '1px solid #e2e8f0',
                          background: '#ffffff',
                          color: '#6366f1',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = '#eef2ff';
                          e.currentTarget.style.transform = 'scale(1.05)';
                          e.currentTarget.style.boxShadow = '0 4px 12px rgba(99, 102, 241, 0.2)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = '#ffffff';
                          e.currentTarget.style.transform = 'scale(1)';
                          e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.08)';
                        }}
                      >
                        <FaUserEdit style={{ fontSize: 22 }} />
                        <span style={{ fontSize: 10, marginTop: 4, fontWeight: 600 }}>
                          {t('Assign', 'تعيين')}
                        </span>
                      </button>
                    )}

                    {/* Daily Assignment Recommendation Button */}
                    {user && (hasPermission(user.role, PERMISSIONS.EDIT_SALES) || hasPermission(user.role, PERMISSIONS.GENERATE_REPORTS)) && (
                      <button
                        className="modern-action-btn"
                        onClick={() => startQuickRecommendation()}
                        style={{
                          width: 64,
                          height: 64,
                          borderRadius: '50%',
                          border: '1px solid #e2e8f0',
                          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                          position: 'relative',
                          color: '#ffffff',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                          boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.05)';
                          e.currentTarget.style.boxShadow = '0 6px 16px rgba(16, 185, 129, 0.4)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1)';
                          e.currentTarget.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)';
                        }}
                      >
                        {todaysTargetCustomerIds && todaysTargetCustomerIds.size > 0 && (
                          <span title={`Today's targets: ${todaysTargetCustomerIds.size}`} style={{ position: 'absolute', top: -6, right: -6, minWidth: 22, height: 22, borderRadius: 12, background: '#ef4444', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, padding: 2, boxShadow: '0 2px 6px rgba(0,0,0,0.2)' }}>
                            {todaysTargetCustomerIds.size}
                          </span>
                        )}
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                        <span style={{ fontSize: 10, marginTop: 4, fontWeight: 600 }}>
                          {quickRecLoading ? (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                              <div style={{ fontSize: 11, fontWeight: 700 }}>{quickRecProgress}%</div>
                              <div style={{ width: 28, height: 28, borderRadius: '50%', border: '3px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <div style={{ width: 16, height: 16, borderRadius: '50%', background: '#ffffff' }} />
                              </div>
                            </div>
                          ) : t('Recommend', 'توصية')}
                        </span>
                      </button>
                    )}
                  </div>
                          </div>
                <CModal
                  visible={showManualCheckInModal}
                  onShow={() => setModalScrollLock(true)}
                  onClose={() => {
                    setShowManualCheckInModal(false);
                    setModalScrollLock(false);
                  }}
                  backdrop={true}
                  size="lg"
                  style={{
                    zIndex: 2000,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingTop: '3rem',
                  }}
                >
                  <CModalBody style={{ padding: '2.5rem 2.5rem 2rem 2.5rem', borderRadius: 18, background: '#f8fafc', minWidth: 400, maxWidth: '90vw' }}>
                    <h4 style={{ fontWeight: 700, marginBottom: 24, textAlign: 'center', color: '#1976d2', letterSpacing: 0.5 }}>إضافة عميل غير مسجل</h4>
                    {nearbyLoading && (
                      <div style={{ textAlign: 'center', marginBottom: 16 }}>
                        <span className="spinner-border text-primary" role="status" style={{ width: '1.5rem', height: '1.5rem' }}></span>
                        <div style={{ fontSize: 15, marginTop: 6 }}>
                          {nearbyDebugInfo.includes('Processing') ? nearbyDebugInfo : 'جاري تحديد العملاء القريبين...'}
                        </div>
                        {nearbyDebugInfo.includes('Processing') && (
                          <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
                            قد يستغرق هذا بعض الوقت للعملاء الكثر
                          </div>
                        )}
                      </div>
                    )}
                    {nearbyError && (
                      <div style={{ color: 'red', textAlign: 'center', marginBottom: 12 }}>{nearbyError}</div>
                    )}
                    {nearbyCustomers.length > 0 && !nearbyLoading && (
                      <div className="manual-checkin-table-container" style={{
                        marginBottom: 18,
                        background: '#f8fafc',
                        borderRadius: 12,
                        border: '1px solid #90caf9',
                        boxShadow: '0 2px 12px rgba(25,118,210,0.07)',
                        padding: 0,
                        maxHeight: 340,
                        overflowY: 'auto',
                        overflowX: 'auto',
                      }}>
                        <style>{`
                          @media (max-width: 600px) {
                            .manual-checkin-table-container {
                              font-size: 12px !important;
                              padding: 0 !important;
                            }
                            .manual-checkin-table-row {
                              font-size: 12px !important;
                              padding: 4px 8px !important;
                            }
                            .manual-checkin-table-header {
                              font-size: 13px !important;
                              padding: 6px 8px !important;
                            }
                          }
                        `}</style>
                        <div style={{
                          fontWeight: 700,
                          color: '#1976d2',
                          fontSize: 16,
                          padding: '12px 18px 8px 18px',
                          borderBottom: '1px solid #e3f2fd',
                          background: '#e3f2fd',
                          borderTopLeftRadius: 12,
                          borderTopRightRadius: 12,
                        }}>
                          العملاء القريبون (ضمن 2 كم)
                        </div>
                        <div style={{ display: 'flex', fontWeight: 600, fontSize: 14, color: '#1976d2', padding: '8px 18px 4px 18px', borderBottom: '1px solid #e3f2fd' }}>
                          <div className="manual-checkin-table-header" style={{ flex: 2 }}>الاسم</div>
                          <div className="manual-checkin-table-header" style={{ flex: 1, textAlign: 'center' }}>المسافة</div>
                          <div className="manual-checkin-table-header" style={{ width: 70, textAlign: 'center' }}>إجراء</div>
                        </div>
                        {nearbyCustomers.map((c, idx) => (
                          <div key={c.CustomerID || c.CustomerName || idx} className="manual-checkin-table-row" style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '7px 18px',
                            borderBottom: idx === nearbyCustomers.length - 1 ? 'none' : '1px solid #f0f4f8',
                            fontSize: 15,
                            background: idx % 2 === 0 ? '#f8fafc' : '#eaf3fb',
                          }}>
                            <div style={{ flex: 2, fontWeight: 500, textAlign:'center' , overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.CustomerName}</div>
                            <div style={{ flex: 1, textAlign: 'center', color: '#1976d2', fontWeight: 600 }}>{(c._distance/1000).toFixed(2)} كم</div>
                            <div style={{ width: 70, textAlign: 'center' }}>
                              <button className="modern-btn modern-btn-primary" size="sm"  style={{ borderRadius: 8, fontSize: 13, padding: '2px 12px', backgroundColor: '#6366f1', color: '#ffffff' }}
                                onClick={() => {
                                  setManualCheckIn({
                                    name: c.CustomerName || '',
                                    phone: c.Mobile || '',
                                    location: c.CustomerLocation || '',
                                    visitOutcome: '',
                                    visitSummary: '',
                                    nextAction: '',
                                    note: ''
                                  });
                                  setCustomerDropdownVisible(false);
                                }}
                              >اختيار</button>
                            </div>
                          </div>
                        ))}
                        <div style={{ fontStyle: 'Cairo', fontSize: 13, color: '#666', margin: '8px 0 8px 0', direction: 'rtl', textAlign: 'center' }}>
                        العملاء الموضحين أعلاه هم القريبون من موقعك الحالي. اضغط اختيار لتعبئة النموذج مباشرة، أو متابعة إضافة عميل جديد.                        
                        </div>
                      </div>
                    )}
                    <div>
                      <div className="col-12" style={{ position: 'relative' }}>
                        <CFormLabel style={{ fontWeight: 600 }}>اسم المنشأة <span style={{color: '#666', fontSize: '0.9em'}}>(يمكنك البحث عن عميل موجود أو إضافة عميل جديد)</span></CFormLabel>
                        <CFormInput
                          type="text"
                          value={manualCheckIn.name}
                          onChange={(e) => {
                            const value = e.target.value;
                            setManualCheckIn(prev => ({ ...prev, name: value }));
                            
                            // Show suggestions for existing customers if 2+ characters typed
                            if (value.length >= 2) {
                              const matches = tableData.filter(row =>
                                row.CustomerName.toLowerCase().includes(value.toLowerCase())
                              );
                              setCustomerDropdownList(matches);
                              if (matches.length > 0) {
                                setCustomerDropdownVisible(true);
                              } else {
                                setCustomerDropdownVisible(false);
                              }
                            } else {
                              setCustomerDropdownList([]);
                              setCustomerDropdownVisible(false);
                            }
                          }}
                          onFocus={() => { if (customerDropdownList.length > 0) setCustomerDropdownVisible(true); }}
                          onBlur={() => setTimeout(() => setCustomerDropdownVisible(false), 150)}
                          onKeyDown={handleCustomerDropdownKeyDown}
                          placeholder="اكتب اسم المنشأة"
                          autoFocus
                          autoComplete="off"
                          style={{ borderRadius: 10, fontSize: 17, padding: '10px 14px' }}
                        />
                        {customerDropdownVisible && customerDropdownList.length > 0 && (
                          <div style={{
                            position: 'absolute',
                            zIndex: 1000,
                            background: '#fff',
                            border: '1px solid #ccc',
                            width: '100%',
                            maxHeight: 200,
                            overflowY: 'auto',
                            direction: 'rtl',
                            borderRadius: 10,
                            boxShadow: '0 4px 16px rgba(25,118,210,0.08)',
                          }}>
                            {customerDropdownList.map((c, idx) => (
                              <div
                                key={c.CustomerID || c.CustomerName || idx}
                                style={{
                                  padding: 10,
                                  background: idx === customerDropdownIndex ? '#e3f2fd' : '#fff',
                                  cursor: 'pointer',
                                  fontSize: 16,
                                  borderBottom: '1px solid #f0f0f0',
                                }}
                                onMouseDown={() => handleCustomerDropdownSelect(c)}
                              >
                                {c.CustomerName}
                                {c.Mobile ? ` (${c.Mobile})` : ''}
                              </div>
                            ))}
                          </div>
                        )}
                        {customerDropdownVisible && customerDropdownList.length === 0 && (
                          <div style={{ position: 'absolute', zIndex: 1000, background: '#fff', border: '1px solid #ccc', width: '100%', padding: 10, color: '#888', borderRadius: 10, fontSize: 15 }}>
                            لا يوجد عملاء مطابقين. يمكنك إضافة هذا العميل.
                          </div>
                        )}
                      </div>
                      <div className="col-12">
                        <CFormLabel style={{ fontWeight: 600 }}>رقم العميل <span style={{color:'red'}}>*</span></CFormLabel>
                        <CFormInput
                          type="text"
                          value={manualCheckIn.phone}
                          onChange={(e) => {
                            setManualCheckIn({
                              ...manualCheckIn,
                              phone: e.target.value.replace(/[^\d]/g, ''),
                            });
                            if (manualCheckInError) setManualCheckInError(null);
                          }}
                          placeholder="رقم الموبايل"
                          style={{ borderRadius: 10, fontSize: 17, padding: '10px 14px' }}
                        />
                      </div>
                      <div className="col-12">
                        <CFormLabel style={{ fontWeight: 600 }}>موقعك الحالي (موقع العميل)</CFormLabel>
                        <input className="modern-input" type="text"
                          value={manualCheckIn.location || ''}
                          readOnly
                          placeholder="أدخل إحداثيات أو عنوان الموقع"
                          style={{ borderRadius: 10, fontSize: 17, padding: '10px 14px' }}
                        />
                      </div>
                      <div className="col-12">
                        <CFormLabel style={{ fontWeight: 600 }}>حالة الزيارة <span style={{color:'red'}}>*</span></CFormLabel>
                        <Select
                          options={visitOutcomeOptions}
                          value={manualCheckIn.visitOutcome ? visitOutcomeOptions.find(opt => opt.value === manualCheckIn.visitOutcome) : null}
                          onChange={selected => {
                            setManualCheckIn({ ...manualCheckIn, visitOutcome: selected ? selected.value : '', visitSummary: '', nextAction: '', note: '' });
                          }}
                          placeholder="اختر حالة الزيارة..."
                          isClearable
                          menuPortalTarget={typeof window !== 'undefined' ? document.body : null}
                          menuPosition="fixed"
                          styles={{ menuPortal: base => ({ ...base, zIndex: 20000 }), menu: base => ({ ...base, maxHeight: 250, zIndex: 9999 }) }}
                          isRtl
                        />
                      </div>
                      {manualCheckIn.visitOutcome && (
                        <div className="col-12 col-md-4">
                          <CFormLabel style={{ fontWeight: 600 }}>ملخص الزيارة <span style={{color:'red'}}>*</span></CFormLabel>
                          <Select
                            options={visitSummaryOptionsMap[manualCheckIn.visitOutcome] || []}
                            value={manualCheckIn.visitSummary ? (visitSummaryOptionsMap[manualCheckIn.visitOutcome] || []).find(opt => opt.value === manualCheckIn.visitSummary) : null}
                            onChange={selected => {
                              setManualCheckIn({ ...manualCheckIn, visitSummary: selected ? selected.value : '', nextAction: '', note: '' });
                            }}
                            placeholder="اختر ملخص الزيارة..."
                            isClearable
                            menuPortalTarget={typeof window !== 'undefined' ? document.body : null}
                            menuPosition="fixed"
                            styles={{ menuPortal: base => ({ ...base, zIndex: 20000 }), menu: base => ({ ...base, maxHeight: 250, zIndex: 9999 }) }}
                            isRtl
                          />
                        </div>
                      )}
                      {manualCheckIn.visitOutcome && manualCheckIn.visitSummary && (
                        <div className="col-12 col-md-4">
                          <CFormLabel style={{ fontWeight: 600 }}>الإجراء التالي <span style={{color:'red'}}>*</span></CFormLabel>
                          <Select
                            options={nextActionOptionsMap[manualCheckIn.visitSummary] || []}
                            value={manualCheckIn.nextAction ? (nextActionOptionsMap[manualCheckIn.visitSummary] || []).find(opt => opt.value === manualCheckIn.nextAction) : null}
                            onChange={selected => setManualCheckIn({ ...manualCheckIn, nextAction: selected ? selected.value : '', note: '' })}
                            placeholder="اختر الإجراء التالي..."
                            isClearable
                            menuPortalTarget={typeof window !== 'undefined' ? document.body : null}
                            menuPosition="fixed"
                            styles={{ menuPortal: base => ({ ...base, zIndex: 20000 }), menu: base => ({ ...base, maxHeight: 250, zIndex: 9999 }) }}
                            isRtl
                          />
                        </div>
                      )}
                      {manualCheckIn.visitOutcome && manualCheckIn.visitSummary && manualCheckIn.nextAction && (
                        <div className="col-12">
                          <CFormLabel style={{ fontWeight: 600 }}>
                            ملخص نصي (ملاحظة) <span style={{color:'red'}}>*</span>
                          </CFormLabel>
                          <CreatableSelect
                            isClearable={false}
                            placeholder="اختر أو أضف ملخص..."
                            options={noteSelectOptions}
                            value={manualCheckIn.note ? { value: manualCheckIn.note, label: manualCheckIn.note } : null}
                            onChange={selected => setManualCheckIn({ ...manualCheckIn, note: selected ? selected.value : '' })}
                            onCreateOption={inputValue => {
                              const newOption = { value: inputValue, label: inputValue };
                              setNoteSelectOptions(prev => [...prev, newOption]);
                              setManualCheckIn({ ...manualCheckIn, note: inputValue });
                            }}
                            formatCreateLabel={inputValue => `إضافة: "${inputValue}"`}
                            styles={{ menuPortal: base => ({ ...base, zIndex: 20000 }), menu: base => ({ ...base, maxHeight: 250, zIndex: 9999 }) }}
                            menuPortalTarget={typeof window !== 'undefined' ? document.body : null}
                            menuPosition="fixed"
                            noOptionsMessage={({ inputValue }) => inputValue ? 'لا يوجد نتائج، يمكنك الإضافة' : 'لا يوجد نتائج'}
                            isRtl
                          />
                        </div>
                      )}
                      {manualCheckInError && (
                        <div className="col-12">
                          <div style={{ color: 'red', marginBottom: 8 }}>{manualCheckInError}</div>
                        </div>
                      )}
                      {manualCheckInSuccess && (
                        <div className="col-12">
                          {typeof manualCheckInSuccess === 'string' ? (
                            <div className="modern-alert"
                              color={
                                manualCheckInSuccess.startsWith('تم تسجيل الزيارة بنجاح!')
                                  ? 'success'
                                  : 'danger'
                              }
                              style={{
                                borderRadius: 14,
                                fontSize: 18,
                                fontWeight: 600,
                                padding: '18px 22px',
                                boxShadow: '0 2px 12px rgba(25,118,210,0.08)',
                                textAlign: 'center',
                                letterSpacing: 0.2,
                                background: manualCheckInSuccess.startsWith('تم تسجيل الزيارة بنجاح!') ? '#e3fbe6' : '#fff1f0',
                                color: manualCheckInSuccess.startsWith('تم تسجيل الزيارة بنجاح!') ? '#1b5e20' : '#b71c1c',
                                border: 'none',
                              }}
                            >
                              {manualCheckInSuccess}
                            </div>
                          ) : null}
                        </div>
                      )}
                      <div className="col-12 d-flex justify-content-end gap-3 mt-4">
                        <button className="modern-btn modern-btn-secondary" 
                          variant="outline"
                          onClick={() => setShowManualCheckInModal(false)}
                          style={{ minWidth: 120, fontWeight: 600, borderRadius: 10 }}
                        >
                          إلغاء
                        </button>
                        <button className="modern-btn modern-btn-primary px-4"
                          style={{ minWidth: 120, fontWeight: 600, borderRadius: 10 }}
                          disabled={manualCheckInLoading || !manualCheckIn.phone}
                          onClick={handleManualCheckIn}
                        >
                          {manualCheckInLoading ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                              جاري الإرسال...
                            </>
                          ) : 'تسجيل زيارة'}
                        </button>
                      </div>
                    </div>
                  </CModalBody>
                </CModal>

                <CModal
                  visible={showCheckInModal}
                  onClose={() => {
                    setShowCheckInModal(false);
                    setVisitOutcome('');
                    setVisitSummary('');
                    setNextAction('');
                    setCheckInNote('');
                  }}
                  backdrop="static"
                  keyboard={false}
                  size="lg"
                  style={{ zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: '3rem' }}
                  onShow={() => {
                    setVisitOutcome('');
                    setVisitSummary('');
                    setNextAction('');
                    setCheckInNote('');
                  }}
                >
                  <CModalBody style={{ padding: '2rem 2rem 1.5rem 2rem', borderRadius: 18, background: '#f8fafc', minWidth: 350 }}>
                    <h5 style={{ fontWeight: 700, marginBottom: 18, textAlign: 'center', color: '#1976d2' }}>تسجيل زيارة عميل</h5>
                    {capturedPicture && (
                      <div className="text-center mb-3">
                        <div className="badge bg-success text-white p-2" style={{ fontSize: 14, fontWeight: 500 }}>
                          ✓ تم التقاط الصورة بنجاح
                        </div>
                      </div>
                    )}
                    <div className="mb-3">
                      <CFormLabel>رقم العميل</CFormLabel>
                      <input className="modern-input" type="text" value={checkInCustomer?.Mobile || ''} readOnly style={{ background: '#f1f3f6', borderRadius: 10 }} />
                    </div>
                    <div className="mb-3">
                      <CFormLabel>إحداثيات المندوب (locationstamp)</CFormLabel>
                      <input className="modern-input" type="text" value={userLocation} readOnly style={{ background: '#f1f3f6', borderRadius: 10 }} />
                    </div>
                    <div className="mb-3">
                      <CFormLabel>إحداثيات العميل (Customer Location)</CFormLabel>
                      <input className="modern-input" type="text" value={checkInLocation || ''} readOnly style={{ background: '#f1f3f6', borderRadius: 10 }} />
                    </div>
                    <div className="mb-3">
                      <CFormLabel>حالة الزيارة (Visit Outcome) <span style={{color:'red'}}>*</span></CFormLabel>
                      <Select
                        options={visitOutcomeOptions}
                        value={visitOutcome ? visitOutcomeOptions.find(opt => opt.value === visitOutcome) : null}
                        onChange={selected => {
                          setVisitOutcome(selected ? selected.value : '');
                          setVisitSummary('');
                          setNextAction('');
                          setCheckInNote('');
                        }}
                        placeholder="اختر حالة الزيارة..."
                        isClearable
                        styles={{ menu: (base) => ({ ...base, zIndex: 9999 }) }}
                        isRtl
                      />
                    </div>
                    {visitOutcome && (
                      <div className="mb-3">
                        <CFormLabel>ملخص الزيارة (Visit Summary) <span style={{color:'red'}}>*</span></CFormLabel>
                        <Select
                          options={visitSummaryOptionsMap[visitOutcome] || []}
                          value={visitSummary ? (visitSummaryOptionsMap[visitOutcome] || []).find(opt => opt.value === visitSummary) : null}
                          onChange={selected => {
                            setVisitSummary(selected ? selected.value : '');
                            setNextAction('');
                            setCheckInNote('');
                          }}
                          placeholder="اختر ملخص الزيارة..."
                          isClearable
                          menuPortalTarget={typeof window !== 'undefined' ? document.body : null}
                          menuPosition="fixed"
                          styles={{ menuPortal: base => ({ ...base, zIndex: 20000 }), menu: base => ({ ...base, maxHeight: 250, zIndex: 20000 }) }}
                          isRtl
                        />
                      </div>
                    )}
                    {visitOutcome && visitSummary && (
                      <div className="mb-3">
                        <CFormLabel>الإجراء التالي (Next Action) <span style={{color:'red'}}>*</span></CFormLabel>
                        <Select
                          options={nextActionOptionsMap[visitSummary] || []}
                          value={nextAction ? (nextActionOptionsMap[visitSummary] || []).find(opt => opt.value === nextAction) : null}
                          onChange={selected => {
                            setNextAction(selected ? selected.value : '');
                            setCheckInNote('');
                          }}
                          placeholder="اختر الإجراء التالي..."
                          isClearable
                          menuPortalTarget={typeof window !== 'undefined' ? document.body : null}
                          menuPosition="fixed"
                          styles={{ menuPortal: base => ({ ...base, zIndex: 20000 }), menu: base => ({ ...base, maxHeight: 250, zIndex: 20000 }) }}
                          isRtl
                        />
                      </div>
                    )}
                    {visitOutcome && visitSummary && nextAction && (
                      <div className="mb-3">
                        <CFormLabel>ملاحظة <span style={{color:'red'}}>*</span></CFormLabel>
                        <CreatableSelect
                          isClearable={false}
                          placeholder="اختر أو أضف ملخص... (إجباري)"
                          options={noteSelectOptions}
                          value={checkInNote ? { value: checkInNote, label: checkInNote } : null}
                          onChange={selected => setCheckInNote(selected ? selected.value : '')}
                          onCreateOption={inputValue => {
                            const newOption = { value: inputValue, label: inputValue };
                            setNoteSelectOptions(prev => [...prev, newOption]);
                            setCheckInNote(inputValue);
                          }}
                          formatCreateLabel={inputValue => `إضافة: "${inputValue}"`}
                          styles={{
                            control: (base) => ({ ...base, borderRadius: 10, minHeight: 44, fontSize: 16, direction: 'rtl' }),
                            menu: (base) => ({ ...base, direction: 'rtl', zIndex: 9999 }),
                          }}
                          noOptionsMessage={({ inputValue }) => inputValue ? 'لا يوجد نتائج، يمكنك الإضافة' : 'لا يوجد نتائج'}
                          isRtl
                        />
                      </div>
                    )}
                    {checkInSuccess && (
                      <div className="modern-alert" color={checkInSuccess.startsWith('تم') ? 'success' : 'danger'} style={{ borderRadius: 14, fontSize: 16, fontWeight: 600, textAlign: 'center' }}>{checkInSuccess}</div>
                    )}
                    <div className="d-flex justify-content-end gap-3 mt-3">
                      <button className="modern-btn modern-btn-secondary"  variant="outline" onClick={() => setShowCheckInModal(false)} style={{ minWidth: 100, borderRadius: 10 }}>إلغاء</button>
                      <button className="modern-btn modern-btn-primary px-4" style={{ minWidth: 120, borderRadius: 10, backgroundColor: '#6366f1', color: '#ffffff' }} disabled={checkInLoading || !checkInNote} onClick={handleSubmitCheckIn}>
                        {checkInLoading ? (<><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>جاري الإرسال...</>) : 'تسجيل زيارة'}
                      </button>
                    </div>
                  </CModalBody>
                </CModal>
                {/* Modern Search Bar */}
                <div style={{ 
                  width: '100%', 
                  maxWidth: '100%',
                  position: 'relative',
                  marginBottom: 16
                }}>
                  <div style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    background: '#ffffff',
                    borderRadius: 16,
                    border: '2px solid #e2e8f0',
                    padding: '12px 20px',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 2px 8px rgba(99, 102, 241, 0.08)',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#6366f1';
                    e.currentTarget.style.boxShadow = '0 4px 16px rgba(99, 102, 241, 0.15)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#e2e8f0';
                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(99, 102, 241, 0.08)';
                  }}
                  >
                    <svg 
                      xmlns="http://www.w3.org/2000/svg" 
                      width="20" 
                      height="20" 
                      fill="none" 
                      viewBox="0 0 24 24" 
                      stroke="#6366f1" 
                      style={{ marginRight: 12 }}
                    >
                      <circle cx="11" cy="11" r="7" strokeWidth="2" />
                      <path d="M20 20l-3.5-3.5" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  <input
                    type="text"
                    placeholder={t('Search by name or phone', 'ابحث بالاسم أو رقم الجوال')}
                      style={{ 
                        border: 'none',
                        outline: 'none',
                        flex: 1,
                        fontSize: 16,
                        color: '#1e293b',
                        background: 'transparent',
                      }}
                    autoFocus
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value)
                      setCurrentPage(1)
                    }}
                  />
                    {search && (
                      <button
                        onClick={() => {
                          setSearch('')
                          setCurrentPage(1)
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: 4,
                          display: 'flex',
                          alignItems: 'center',
                          color: '#6366f1',
                          transition: 'all 0.2s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = '#8b5cf6';
                          e.currentTarget.style.transform = 'scale(1.1)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = '#6366f1';
                          e.currentTarget.style.transform = 'scale(1)';
                        }}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <line x1="18" y1="6" x2="6" y2="18" strokeWidth="2" />
                          <line x1="6" y1="6" x2="18" y2="18" strokeWidth="2" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              </div>
              {isLoading && (
                <div className="d-flex justify-content-center align-items-center py-4">
                  <CSpinner color="primary" />
                </div>
              )}
              {error && <div className="modern-alert modern-alert-danger">{error}</div>}
              {!isLoading && !error && !isMobile && (
                <div className="table-responsive customers-table-responsive">
                  <CTable
                    align="middle"
                    className="mb-0 border w-100 customers-table"
                    hover
                    responsive
                  >
                    <CTableHead className="text-nowrap">
                      <CTableRow>
                        <CTableHeaderCell
                          className="text-center"
                          style={{ 
                            cursor: 'pointer', 
                            userSelect: 'none',
                            background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                            color: '#fff',
                            fontWeight: 600,
                            border: 'none',
                          }}
                          onClick={() => handleSort('CustomerName')}
                        >
                          {t('Customer Name', 'اسم العميل')}
                          <span style={{ marginLeft: 6, fontSize: 13 }}>
                            <span style={{ opacity: sortConfig.key === 'CustomerName' && sortConfig.direction === 'asc' ? 1 : 0.3 }}>▲</span>
                            <span style={{ opacity: sortConfig.key === 'CustomerName' && sortConfig.direction === 'desc' ? 1 : 0.3, marginLeft: 2 }}>▼</span>
                          </span>
                        </CTableHeaderCell>
                        <CTableHeaderCell
                          className="text-center"
                          style={{ 
                            cursor: 'pointer', 
                            userSelect: 'none',
                            background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                            color: '#fff',
                            fontWeight: 600,
                            border: 'none',
                          }}
                          onClick={() => handleSort('District')}
                        >
                          {t('District', 'الحي')}
                          <span style={{ marginLeft: 6, fontSize: 13 }}>
                            <span style={{ opacity: sortConfig.key === 'District' && sortConfig.direction === 'asc' ? 1 : 0.3 }}>▲</span>
                            <span style={{ opacity: sortConfig.key === 'District' && sortConfig.direction === 'desc' ? 1 : 0.3, marginLeft: 2 }}>▼</span>
                          </span>
                        </CTableHeaderCell>
                        <CTableHeaderCell
                          className="text-center"
                          style={{ 
                            cursor: 'pointer', 
                            userSelect: 'none',
                            background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                            color: '#fff',
                            fontWeight: 600,
                            border: 'none',
                          }}
                          onClick={() => handleSort('Area')}
                        >
                          {t('City', 'المدينة')}
                          <span style={{ marginLeft: 6, fontSize: 13 }}>
                            <span style={{ opacity: sortConfig.key === 'Area' && sortConfig.direction === 'asc' ? 1 : 0.3 }}>▲</span>
                            <span style={{ opacity: sortConfig.key === 'Area' && sortConfig.direction === 'desc' ? 1 : 0.3, marginLeft: 2 }}>▼</span>
                          </span>
                        </CTableHeaderCell>
                        <CTableHeaderCell
                          className="text-center"
                          style={{ 
                            cursor: 'pointer', 
                            userSelect: 'none',
                            background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                            color: '#fff',
                            fontWeight: 600,
                            border: 'none',
                          }}
                          onClick={() => handleSort('Assignee')}
                        >
                          {t('Visit Assignee', 'مسؤول الزيارات')}
                          <span style={{ marginLeft: 6, fontSize: 13 }}>
                            <span style={{ opacity: sortConfig.key === 'Assignee' && sortConfig.direction === 'asc' ? 1 : 0.3 }}>▲</span>
                            <span style={{ opacity: sortConfig.key === 'Assignee' && sortConfig.direction === 'desc' ? 1 : 0.3, marginLeft: 2 }}>▼</span>
                          </span>
                        </CTableHeaderCell>
                        <CTableHeaderCell
                          className="text-center"
                          style={{ 
                            cursor: 'pointer', 
                            userSelect: 'none',
                            background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                            color: '#fff',
                            fontWeight: 600,
                            border: 'none',
                          }}
                          onClick={() => handleSort('Target')}
                        >
                          {t('Call Assignee', 'مسؤول المكالمات')}
                          <span style={{ marginLeft: 6, fontSize: 13 }}>
                            <span style={{ opacity: sortConfig.key === 'Target' && sortConfig.direction === 'asc' ? 1 : 0.3 }}>▲</span>
                            <span style={{ opacity: sortConfig.key === 'Target' && sortConfig.direction === 'desc' ? 1 : 0.3, marginLeft: 2 }}>▼</span>
                          </span>
                        </CTableHeaderCell>
                        <CTableHeaderCell 
                          className="text-center"
                          style={{
                            background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                            color: '#fff',
                            fontWeight: 600,
                            border: 'none',
                          }}
                        >
                          {t('Class Type', 'نوع الفئة')}
                        </CTableHeaderCell>
                        <CTableHeaderCell 
                          className="text-center"
                          style={{
                            background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                            color: '#fff',
                            fontWeight: 600,
                            border: 'none',
                          }}
                        >
                          {t('Customer Info', 'معلومات العميل')}
                        </CTableHeaderCell>
                        <CTableHeaderCell 
                          className="text-center"
                          style={{
                            background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                            color: '#fff',
                            fontWeight: 600,
                            border: 'none',
                          }}
                        >
                          {t('Last Customer Interaction', 'آخر تفاعل مع العميل')}
                        </CTableHeaderCell>
                        <CTableHeaderCell 
                          className="text-center"
                          style={{
                            background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                            color: '#fff',
                            fontWeight: 600,
                            border: 'none',
                          }}
                        >
                          {t('Location', 'الموقع')}
                        </CTableHeaderCell>
                        <CTableHeaderCell 
                          className="text-center"
                          style={{
                            background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                            color: '#fff',
                            fontWeight: 600,
                            border: 'none',
                          }}
                        >
                          {t('Actions', 'إجراءات')}
                        </CTableHeaderCell>
                      </CTableRow>
                      {showFilters && (
                        <CTableRow>
                          <CTableHeaderCell>
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              placeholder="Filter Name"
                              value={columnFilters.CustomerName}
                              onChange={(e) => handleColumnFilterChange('CustomerName', e.target.value)}
                            />
                          </CTableHeaderCell>
                          <CTableHeaderCell>
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              placeholder="Filter District"
                              value={columnFilters.District}
                              onChange={(e) => handleColumnFilterChange('District', e.target.value)}
                            />
                          </CTableHeaderCell>
                          <CTableHeaderCell>
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              placeholder="Filter City"
                              value={columnFilters.Area}
                              onChange={(e) => handleColumnFilterChange('Area', e.target.value)}
                            />
                          </CTableHeaderCell>
                          <CTableHeaderCell>
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              placeholder="Filter Visit Assignee"
                              value={columnFilters.Assignee}
                              onChange={(e) => handleColumnFilterChange('Assignee', e.target.value)}
                            />
                          </CTableHeaderCell>
                          <CTableHeaderCell>
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              placeholder="Filter Call Assignee"
                              value={columnFilters.Target}
                              onChange={(e) => handleColumnFilterChange('Target', e.target.value)}
                            />
                          </CTableHeaderCell>
                          <CTableHeaderCell />
                          <CTableHeaderCell />
                          <CTableHeaderCell />
                        </CTableRow>
                      )}
                    </CTableHead>
                    <CTableBody>
                      {pagedDataWithStats.length > 0 ? (
                        pagedDataWithStats.slice(0, renderedRowCount).map((item, index) => {
                          // Find latest visit for this customer (by CustomerID if available, fallback to CustomerName)
                          const lastVisit = Array.isArray(visitsByDateAll)
                            ? visitsByDateAll.filter(v =>
                                (v.CustomerID && v.CustomerID === item.CustomerID) ||
                                (!v.CustomerID && v.Customer === item.CustomerName)
                              )
                              .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0]
                            : null;
                          // If no visit, check CRM activities by CustomerID (fallback to CustomerName)
                          let lastCrm = null;
                          if (!lastVisit && Array.isArray(crmActivitiesAll)) {
                            lastCrm = crmActivitiesAll
                              .filter(a =>
                                (a.CustomerID && a.CustomerID === item.CustomerID) ||
                                (!a.CustomerID && a.Customer === item.CustomerName)
                              )
                              .sort((a, b) => new Date(b.timestamp || b['Date']) - new Date(a.timestamp || a['Date']))[0];
                          }
                            return (
                            <CTableRow 
                              key={item.CustomerID || item.CustomerName || index}
                              style={{
                                backgroundColor: item.isTodaysTarget ? '#fff3cd' : 'transparent',
                                transition: 'background-color 0.2s ease',
                                boxShadow: item.isTodaysTarget ? 'inset 3px 0 0 #ffc107' : 'none',
                              }}
                            >
                              <CTableDataCell className="text-center align-middle">
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                                <span style={{ textAlign: 'center', width: '100%', fontWeight: 600, fontSize: '1em' }}>{item.CustomerName}</span>
                                {item.isTodaysTarget && (
                                <span style={{
                                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                  color: 'white',
                                  borderRadius: '12px',
                                  padding: '4px 12px',
                                  fontSize: '0.85em',
                                  fontWeight: 700,
                                  display: 'inline-block',
                                  boxShadow: '0 2px 6px rgba(16, 185, 129, 0.3)',
                                  textAlign: 'center',
                                }}>
                                  {t("Today's Target", 'هدف اليوم')}
                                </span>
                                )}
                              </div>
                              </CTableDataCell>
                              <CTableDataCell className="text-center align-middle">
                              {item.District}
                              </CTableDataCell>
                              <CTableDataCell className="text-center align-middle">
                              {item.Area}
                              </CTableDataCell>
                              <CTableDataCell className="text-center align-middle">
                              {item.Assignee ? (item.Assignee.includes('@') ? item.Assignee.split('@')[0] : item.Assignee) : ''}
                              </CTableDataCell>
                              <CTableDataCell className="text-center align-middle">
                              {item.Target ? (item.Target.includes('@') ? item.Target.split('@')[0] : item.Target) : ''}
                              </CTableDataCell>
                              <CTableDataCell className="text-center align-middle">
                              {item.classType && (
                                <span 
                                style={{
                                  background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                                  color: 'white',
                                  borderRadius: '12px',
                                  padding: '4px 12px',
                                  fontSize: '0.85em',
                                  fontWeight: 700,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                                }}
                                >
                                <span>•</span>
                                <span>{item.classType}</span>
                                </span>
                              )}
                              </CTableDataCell>
                              <CTableDataCell className="text-center align-middle">
                              <React.Suspense fallback={<div>Loading...</div>}>
                                <CustomerInfoBadge 
                                customer={item}
                                customerInfo={item.Customer_Info}
                                onClick={() => {
                                  setSelectedCustomerForInfo(item);
                                  setShowCustomerInfoModal(true);
                                }}
                                lang={lang}
                                variant="button"
                                size="md"
                                />
                              </React.Suspense>
                              </CTableDataCell>
                              <CTableDataCell className="text-center align-middle" style={{ minWidth: 180, maxWidth: 220 }}>
                              <button className="modern-btn modern-btn-primary" 
                                variant="outline"
                                size="sm"
                                style={{ fontSize: 13, padding: '8px 18px', minWidth: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, backgroundColor: '#6366f1', color: '#ffffff' }}
                                title={t('View All Interactions', 'عرض جميع التفاعلات')}
                                onClick={() => {
                                setDrawerCustomer(item);
                                setShowInteractionsDrawer(true);
                                }}
                              >
                                <span style={{ fontWeight: 600, color: '#ffffff', fontSize: 15 }}>
                                {t('Customer Interactions', 'عرض جميع التفاعلات')}
                                </span>
                              </button>
                              </CTableDataCell>
                              <CTableDataCell className="text-center align-middle">
                              {item.CustomerLocation ? (
                                <button className="modern-btn modern-btn-primary" 
                                variant="outline"
                                size="sm"
                                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#6366f1', color: '#ffffff' }}
                                title={t('Open in Google Maps', 'افتح في خرائط جوجل')}
                                onClick={() => {
                                  const [lat, lng] = item.CustomerLocation.split(',');
                                  window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, '_blank');
                                }}
                                >
                                <FaMapMarkerAlt style={{ fontSize: 18 }} />
                                </button>
                              ) : '-'}
                              </CTableDataCell>
                              <CTableDataCell className="text-center align-middle">
                              <div
                                className="d-flex justify-content-center align-items-center gap-2 flex-wrap"
                                style={{ minHeight: 40 }}
                              >
                                <div style={{ position: 'relative', display: 'inline-block' }}>
                                <button className="modern-btn modern-btn-primary" 
                                  variant="outline"
                                  size="sm"
                                  style={{
                                  minWidth: 120,
                                  fontWeight: 600,
                                  letterSpacing: 0.5,
                                  transition: 'background 0.2s, box-shadow 0.2s',
                                  boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
                                  backgroundColor: '#6366f1',
                                  color: '#ffffff',
                                  }}
                                  title={t('Reach Customer', 'التواصل مع العميل')}
                                  onClick={(e) => handleReachClick(item, e)}
                                >
                                  <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#ffffff' }}>
                                  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" aria-hidden>
                                    <path
                                    fill="#ffffff"
                                    d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
                                    />
                                  </svg>
                                  {t('Reach Customer', 'التواصل')}
                                  </span>
                                </button>
                                {reachDropdown &&
                                  reachDropdown.visible &&
                                  reachDropdown.customer === item && (
                                  <div
                                    className="reach-dropdown animated-dropdown"
                                    style={{
                                    position: 'relative',
                                    left: '50%',
                                    transform: 'translateX(-50%)',
                                    minWidth: 200,
                                    zIndex: 1050,
                                    background: 'var(--cui-body-bg)',
                                    borderRadius: 16,
                                    boxShadow: '0 8px 32px rgba(25,118,210,0.13)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'stretch',
                                    gap: 8,
                                    animation: 'reachDropdownPop 0.25s cubic-bezier(.4,0,.2,1)',
                                    ...(reachDropdown.direction === 'up'
                                      ? { bottom: 'calc(100% + 8px)' }
                                      : { top: 'calc(100% + 8px)' }),
                                    }}
                                    onMouseDown={(e) => e.stopPropagation()}
                                  >   
                                    <button className="modern-btn modern-btn-success" 
                                    variant="ghost"
                                    style={{ fontWeight: 600, fontSize: 16, borderRadius: 10 }}
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      handleWhatsAppClick(item)
                                    }}
                                    title={t('WhatsApp', 'واتساب')}
                                    >
                                    <FaWhatsapp style={{ marginRight: 12, fontSize: 20 }} />{' '}
                                    {t('WhatsApp', 'واتساب')}
                                    </button>
                                  </div>
                                  )}
                                </div>

                                <button className="modern-btn" color="info"
                                variant="ghost"
                                size="sm"
                                style={{
                                  backgroundColor: '#6366f1',
                                  color: '#ffffff', 
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                                title={t('View Profile', 'عرض الملف الشخصي')}
                                onClick={() => handleViewProfile(item)}
                                >
                                <FaEye />
                                </button>

                                {user && hasPermission(user.role, PERMISSIONS.EDIT_SALES) && (
                                <button className="modern-btn modern-btn-success" 
                                  variant="ghost"
                                  size="sm"
                                  style={{
                                  backgroundColor: '#6366f1',
                                  color: '#ffffff',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  }}
                                  title={t('Assign/Set Target', 'تعيين/تحديث هدف')}
                                  onClick={() => handleAssignClick(item)}
                                >
                                  <FaUserEdit />
                                </button>
                                )}

                                <div style={{ position: 'relative', display: 'inline-block' }}>
                                { (todaysTargetCustomerIds && todaysTargetCustomerIds.has(String(item.CustomerID || item['Customer ID'] || item.CustomerName || '').trim())) && (
                                  <span title={t("Today's target", 'هدف اليوم')} style={{ position: 'absolute', top: -8, right: -4, background: '#ef4444', color: '#fff', borderRadius: 10, padding: '2px 6px', fontSize: 10, fontWeight: 700, zIndex: 30 }}>
                                  {t('TODAY', 'اليوم')}
                                  </span>
                                )}
                                <button className="modern-btn modern-btn-secondary" 
                                variant="ghost"
                                size="sm"
                                style={{
                                  backgroundColor: '#6366f1',
                                  color: '#ffffff',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                                title={t('Check In', 'تسجيل زيارة')}
                                onClick={() => handleCheckInClick(item)}
                                >
                                <FaMapMarkerAlt style={{ fontSize: 18 }} />
                                </button>
                                </div>

                                <button className="modern-btn modern-btn-danger" 
                                variant="outline"
                                size="sm"
                                style={{ backgroundColor: '#6366f1', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                title={t('Generate Bundle', 'عرض سعر مخصص')}
                                onClick={() => {
                                  setSelectedCustomerForBundle(item);
                                  setShowBundleModal(true);
                                }}
                                >
                                <i className="bi bi-cpu" style={{ fontSize: 16 }}></i>
                                </button>
                              </div>
                              </CTableDataCell>
                            </CTableRow>
                            );
                        })
                      ) : (
                        <CTableRow>
                          <CTableDataCell colSpan={7} className="text-center text-body-secondary py-4">
                            {t('No available data', 'لا توجد بيانات متاحة')}
                          </CTableDataCell>
                        </CTableRow>
                      )}
                    </CTableBody>
                  </CTable>
                </div>
              )}

              {!isLoading && !error && isMobile && (
                <div>
                  <style>{`
                    /* === MOBILE CUSTOMER CARD BASE STYLES === */
                    .customer-card { 
                      background: #ffffff; 
                      border: 1px solid #e2e8f0; 
                      border-radius: 18px; 
                      padding: 16px; 
                      margin-bottom: 16px; 
                      box-shadow: 0 2px 8px rgba(99,102,241,0.08); 
                      transition: all 0.2s ease; 
                      display: flex;
                      flex-direction: column;
                      min-height: auto;
                    }
                    .customer-card:active { 
                      box-shadow: 0 4px 16px rgba(99,102,241,0.15); 
                      transform: translateY(-1px);
                    }
                    
                    /* === CARD HEADER - STRUCTURED LAYOUT === */
                    .customer-card-header { 
                      display: flex; 
                      align-items: flex-start; 
                      justify-content: flex-start;
                      gap: 10px; 
                      width: 100%; 
                      position: relative;
                      flex-wrap: wrap;
                    }
                    
                    /* Left column - Assignee badge and Details button */
                    .card-section-left {
                      display: flex;
                      flex-direction: column;
                      gap: 8px;
                      flex: 0 0 auto;
                      min-width: 70px;
                    }
                    
                    /* Center column - Action icons (location, check-in) */
                    .card-section-center {
                      display: flex;
                      gap: 8px;
                      flex: 0 0 auto;
                      min-width: fit-content;
                    }
                    
                    /* Right column - Customer name and status badges */
                    .card-section-right {
                      display: flex;
                      flex-direction: column;
                      gap: 8px;
                      flex: 1 1 auto;
                      min-width: 150px;
                      text-align: right;
                    }
                    
                    .customer-card-title { 
                      font-weight: 700; 
                      color: #0f172a; 
                      font-size: 16px;
                      line-height: 1.4;
                      word-break: break-word;
                      flex: 1;
                    }
                    
                    .customer-card-toggle { 
                      background: #eef6ff; 
                      color: #6366f1; 
                      border: none; 
                      border-radius: 10px; 
                      padding: 8px 12px; 
                      font-weight: 600;
                      font-size: 11px;
                      white-space: nowrap;
                      flex-shrink: 0;
                    }
                    
                    /* === CARD META SECTION - GRID LAYOUT === */
                    .customer-card-meta { 
                      display: grid; 
                      grid-template-columns: 1fr 1fr; 
                      gap: 12px; 
                      margin-top: 16px; 
                      padding: 12px 0;
                      border-top: 1px solid #e2e8f0;
                      font-size: 13px; 
                      color: #475569;
                      width: 100%;
                    }
                    
                    /* === ACTION ROW === */
                    .actions-row { 
                      display: flex; 
                      align-items: center; 
                      justify-content: flex-start; 
                      gap: 8px; 
                      margin-top: 12px; 
                      flex-wrap: wrap; 
                      padding-top: 12px; 
                      border-top: 1px solid #e2e8f0;
                      width: 100%;
                    }
                    
                    .actions-row button {
                      flex-shrink: 0;
                      min-width: 44px;
                      height: 44px;
                      border-radius: 10px;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      font-size: 18px;
                      transition: all 0.2s ease;
                      -webkit-touch-callout: none;
                      user-select: none;
                    }
                    
                    .actions-row button:active {
                      transform: scale(0.95);
                      opacity: 0.8;
                    }
                    
                    .pill { 
                      display: inline-block; 
                      padding: 6px 12px; 
                      border-radius: 999px; 
                      font-size: 11px; 
                      font-weight: 700; 
                      color: #6366f1; 
                      background: linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%); 
                      border: 1px solid #c7d2fe;
                      white-space: nowrap;
                      flex-shrink: 0;
                    }
                    
                    /* === SORT BAR - HORIZONTAL SCROLL === */
                    .sort-bar { 
                      display: flex; 
                      gap: 8px; 
                      overflow-x: auto; 
                      padding: 10px 0px 14px 0px; 
                      scrollbar-width: thin;
                      margin-bottom: 12px;
                    }
                    .sort-bar::-webkit-scrollbar { 
                      height: 4px; 
                    }
                    .sort-bar::-webkit-scrollbar-thumb { 
                      background: #cbd5e1; 
                      border-radius: 2px; 
                    }
                    
                    .sort-chip { 
                      border: 1px solid #e2e8f0; 
                      background: #ffffff; 
                      color: #334155; 
                      padding: 8px 14px; 
                      border-radius: 999px; 
                      font-weight: 600; 
                      white-space: nowrap; 
                      transition: all 0.2s ease; 
                      font-size: 12px;
                      flex-shrink: 0;
                      min-width: fit-content;
                      -webkit-touch-callout: none;
                      user-select: none;
                    }
                    .sort-chip:active { 
                      background: #f8fafc; 
                      border-color: #cbd5e1; 
                      transform: scale(0.98);
                    }
                    .sort-chip.active { 
                      background: #6366f1; 
                      color: #ffffff; 
                      border-color: #6366f1; 
                      box-shadow: 0 2px 6px rgba(99,102,241,0.3); 
                    }
                    
                    /* === MOBILE ICON BUTTONS === */
                    .mobile-icon-btn {
                      width: 40px;
                      height: 40px;
                      border-radius: 50%;
                      border: 1px solid #e2e8f0;
                      background: #ffffff;
                      color: #6366f1;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      cursor: pointer;
                      transition: all 0.2s ease;
                      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
                      font-size: 18px;
                      flex-shrink: 0;
                      -webkit-touch-callout: none;
                      user-select: none;
                    }
                    .mobile-icon-btn:active {
                      background: #eef2ff;
                      transform: scale(0.95);
                      box-shadow: 0 2px 6px rgba(99, 102, 241, 0.2);
                      border-color: #6366f1;
                    }
                    
                    /* === STATUS AND BADGE STYLING === */
                    .customer-status-badge {
                      display: inline-flex;
                      align-items: center;
                      gap: 4px;
                      border-radius: 999px;
                      padding: 6px 12px;
                      font-size: 11px;
                      font-weight: 700;
                      white-space: nowrap;
                      box-shadow: 0 2px 6px rgba(0,0,0,0.12);
                      flex-shrink: 0;
                    }
                    
                    /* === RESPONSIVE ADJUSTMENTS FOR 480px AND DOWN === */
                    @media (max-width: 480px) {
                      .customer-card { 
                        padding: 14px; 
                        margin-bottom: 14px;
                        border-radius: 16px;
                      }
                      
                      .customer-card-header {
                        gap: 8px;
                      }
                      
                      .card-section-left {
                        min-width: 60px;
                        gap: 6px;
                      }
                      
                      .card-section-center {
                        gap: 6px;
                      }
                      
                      .card-section-right {
                        min-width: 130px;
                        gap: 6px;
                      }
                      
                      .customer-card-title { 
                        font-size: 15px;
                        line-height: 1.3;
                      }
                      
                      .customer-card-toggle {
                        padding: 6px 10px;
                        font-size: 10px;
                      }
                      
                      .customer-card-meta { 
                        gap: 10px;
                        margin-top: 12px;
                        padding: 10px 0;
                      }
                      
                      .actions-row { 
                        gap: 6px;
                        margin-top: 10px;
                        padding-top: 10px;
                      }
                      
                      .actions-row button {
                        min-width: 42px;
                        height: 42px;
                        font-size: 16px;
                        border-radius: 8px;
                      }
                      
                      .sort-bar {
                        gap: 6px;
                        padding: 8px 0px 12px 0px;
                        margin-bottom: 10px;
                      }
                      
                      .sort-chip { 
                        padding: 6px 12px; 
                        font-size: 11px;
                      }
                      
                      .mobile-icon-btn {
                        width: 38px;
                        height: 38px;
                        font-size: 16px;
                      }
                    }
                    
                    /* === EXTRA SMALL DEVICES (320px - 375px) === */
                    @media (max-width: 375px) {
                      .customer-card { 
                        padding: 12px; 
                        margin-bottom: 12px;
                        border-radius: 14px;
                      }
                      
                      .customer-card-title { 
                        font-size: 14px;
                      }
                      
                      .customer-card-toggle {
                        padding: 5px 8px;
                        font-size: 9px;
                      }
                      
                      .customer-card-meta { 
                        gap: 8px;
                        margin-top: 10px;
                        padding: 8px 0;
                      }
                      
                      .actions-row button {
                        min-width: 40px;
                        height: 40px;
                        font-size: 15px;
                      }
                      
                      .sort-chip { 
                        padding: 5px 10px; 
                        font-size: 10px;
                      }
                      
                      .mobile-icon-btn {
                        width: 36px;
                        height: 36px;
                        font-size: 15px;
                      }
                    }
                  `}</style>
                  {/* Modern Filter Pills Bar */}
                  <div className="sort-bar" style={{
                    display: 'flex',
                    gap: 10,
                    overflowX: 'auto',
                    padding: '12px 4px',
                    marginBottom: 16,
                    scrollbarWidth: 'thin',
                    WebkitOverflowScrolling: 'touch',
                  }}>
                    {[
                      { key: 'CustomerName', label: t('Name','الاسم') },
                      { key: 'District', label: t('District','الحي') },
                      { key: 'Area', label: t('City','المدينة') },
                      { key: 'Assignee', label: t('Visit Assignee','مسؤول الزيارات') },
                      { key: 'Target', label: t('Call Assignee','مسؤول المكالمات') },
                      { key: 'CustomerStatus', label: t('Status','الحالة') },
                    ].map(({ key, label }) => (
                      <button
                        key={key}
                        onClick={() => handleSort(key)}
                        style={{
                          border: sortConfig.key === key ? '2px solid #6366f1' : '2px solid #e2e8f0',
                          background: sortConfig.key === key 
                            ? '#6366f1' 
                            : '#ffffff',
                          color: sortConfig.key === key ? '#ffffff' : '#64748b',
                          padding: '10px 18px',
                          borderRadius: '999px',
                          fontWeight: 600,
                          fontSize: 14,
                          whiteSpace: 'nowrap',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                          boxShadow: sortConfig.key === key 
                            ? '0 2px 8px rgba(99, 102, 241, 0.3)' 
                            : '0 1px 3px rgba(0,0,0,0.08)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          flexShrink: 0,
                          minWidth: 'fit-content',
                        }}
                        onMouseEnter={(e) => {
                          if (sortConfig.key !== key) {
                            e.currentTarget.style.borderColor = '#6366f1';
                            e.currentTarget.style.background = '#eef2ff';
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 2px 6px rgba(99, 102, 241, 0.15)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (sortConfig.key !== key) {
                            e.currentTarget.style.borderColor = '#e2e8f0';
                            e.currentTarget.style.background = '#ffffff';
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)';
                          }
                        }}
                      >
                        {label}
                        {sortConfig.key === key && sortConfig.direction && (
                          <span style={{ fontSize: 12, fontWeight: 700 }}>
                            {sortConfig.direction === 'asc' ? '▲' : '▼'}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                  {/* Mobile filters panel */}
                  {showFilters && (
                    <div className="customer-card" style={{ marginTop: -2, marginBottom: 12 }}>
                      <div className="row g-2">
                        {hasActiveFilters && (
                          <div className="col-12" style={{ display:'flex', justifyContent:'flex-end' }}>
                            <button className="sort-chip active" onClick={resetAllFilters}>{t('Reset','إعادة تعيين')}</button>
                          </div>
                        )}
                        <div className="col-12">
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder="Filter Name"
                            value={columnFilters.CustomerName}
                            onChange={(e) => handleColumnFilterChange('CustomerName', e.target.value)}
                          />
                        </div>
                        <div className="col-6">
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder="Filter District"
                            value={columnFilters.District}
                            onChange={(e) => handleColumnFilterChange('District', e.target.value)}
                          />
                        </div>
                        <div className="col-6">
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder="Filter City"
                            value={columnFilters.Area}
                            onChange={(e) => handleColumnFilterChange('Area', e.target.value)}
                          />
                        </div>
                        <div className="col-6">
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder="Filter Assignee"
                            value={columnFilters.Assignee}
                            onChange={(e) => handleColumnFilterChange('Assignee', e.target.value)}
                          />
                        </div>
                        <div className="col-6">
                          <input
                            type="number"
                            className="form-control form-control-sm"
                            placeholder={t('Max distance (m)', 'أقصى مسافة (م)')}
                            value={columnFilters.Distance}
                            onChange={(e) => handleColumnFilterChange('Distance', e.target.value)}
                          />
                        </div>
                        <div className="col-6">
                          <CFormSelect
                            size="sm"
                            value={columnFilters.CustomerStatus}
                            onChange={(e) => handleColumnFilterChange('CustomerStatus', e.target.value)}
                          >
                            <option value="">{t('All Status', 'جميع الحالات')}</option>
                            <option value="high-engagement">{t('High Engagement', 'تفاعل عالي')}</option>
                            <option value="active">{t('Active', 'نشط')}</option>
                            <option value="potential">{t('Potential', 'محتمل')}</option>
                            <option value="new">{t('New', 'جديد')}</option>
                            <option value="idle">{t('Idle', 'خامل')}</option>
                            <option value="regular">{t('Regular', 'عادي')}</option>
                          </CFormSelect>
                        </div>
                      </div>
                    </div>
                  )}
                  {pagedDataWithStats && Array.isArray(pagedDataWithStats) && pagedDataWithStats.length > 0 ? (
                    pagedDataWithStats.slice(0, renderedRowCount).map((item, index) => {
                      // Safety check: ensure item has required properties
                      if (!item || (!item.CustomerName && !item.CustomerID)) {
                        return null;
                      }
                      const lastVisit = Array.isArray(visitsByDateAll)
                        ? visitsByDateAll
                            .filter(v => (v.CustomerID && v.CustomerID === item.CustomerID) || (!v.CustomerID && v.Customer === item.CustomerName))
                            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0]
                        : null
                      let lastCrm = null
                      if (!lastVisit && Array.isArray(crmActivitiesAll)) {
                        lastCrm = crmActivitiesAll
                          .filter(a => (a.CustomerID && a.CustomerID === item.CustomerID) || (!a.CustomerID && a.Customer === item.CustomerName))
                          .sort((a, b) => new Date(b.timestamp || b['Date']) - new Date(a.timestamp || a['Date']))[0]
                      }
                      return (
                        <div 
                          key={index} 
                          className="customer-card"
                          style={{
                            background: item.isTodaysTarget ? '#fff3cd' : '#ffffff',
                            border: item.isTodaysTarget ? '2px solid #ffc107' : '1px solid #e2e8f0',
                            borderRadius: 20,
                            padding: 16,
                            marginBottom: 16,
                            boxShadow: item.isTodaysTarget 
                              ? '0 4px 12px rgba(255, 193, 7, 0.2), inset 2px 0 0 #ffc107'
                              : '0 2px 12px rgba(0,0,0,0.06)',
                            transition: 'all 0.3s ease',
                            cursor: 'pointer',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.boxShadow = item.isTodaysTarget 
                              ? '0 6px 16px rgba(255, 193, 7, 0.3), inset 2px 0 0 #ffc107'
                              : '0 4px 20px rgba(0,0,0,0.12)';
                            e.currentTarget.style.transform = 'translateY(-2px)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.boxShadow = item.isTodaysTarget 
                              ? '0 4px 12px rgba(255, 193, 7, 0.2), inset 2px 0 0 #ffc107'
                              : '0 2px 12px rgba(0,0,0,0.06)';
                            e.currentTarget.style.transform = 'translateY(0)';
                          }}
                        >
                          <div className="customer-card-header">
                            {/* Left Section: Identifier Tag + Details Button */}
                            <div className="card-section-left">
                              {item.Assignee && (
                                <span style={{
                                  display: 'inline-block',
                                  background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                                  color: '#ffffff',
                                  border: 'none',
                                  borderRadius: 9999,
                                  padding: '5px 10px',
                                  fontSize: 10,
                                  fontWeight: 700,
                                  letterSpacing: 0.2,
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                  boxShadow: '0 2px 4px rgba(99, 102, 241, 0.25)',
                                  lineHeight: 1.2,
                                  width: '100%',
                                }}
                                title={item.Assignee}
                                >
                                  {(item.Assignee || '').split('@')[0]}
                                </span>
                              )}
                              <button className="customer-card-toggle"
                                onClick={() => {
                                  const id = item.CustomerID || `${item.CustomerName}-${index}`
                                  setExpandedCardId(prev => (prev === id ? null : id))
                                }}
                                style={{ display: 'none' }}
                              >
                                {t('Details', 'التفاصيل')}
                              </button>
                            </div>

                            {/* Center Section: Location Icons */}
                            <div className="card-section-center">
                              {item.CustomerLocation && (
                                <button
                                  className="mobile-icon-btn"
                                  onClick={() => {
                                    const [lat, lng] = item.CustomerLocation.split(',')
                                    window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, '_blank')
                                  }}
                                  title="Open location"
                                >
                                  📍
                                </button>
                              )}
                              <div style={{ position: 'relative', display: 'inline-block' }}>
                                { (todaysTargetCustomerIds && todaysTargetCustomerIds.has(String(item.CustomerID || item['Customer ID'] || item.CustomerName || '').trim())) && (
                                  <span title={t("Today's target", 'هدف اليوم')} style={{ position: 'absolute', top: -8, right: -4, background: '#ef4444', color: '#fff', borderRadius: 10, padding: '2px 6px', fontSize: 10, fontWeight: 700, zIndex: 30 }}>
                                    {t('', '')}
                                  </span>
                                )}
                                <button
                                  className="mobile-icon-btn"
                                  onClick={() => handleCheckInClick(item)}
                                  title="Check in"
                                >
                                  📌
                                </button>
                              </div>
                            </div>

                            {/* Right Section: Customer Name + Status Badges */}
                            <div className="card-section-right">
                              <h4 style={{
                                margin: 0,
                                fontSize: 16,
                                fontWeight: 700,
                                color: '#0f172a',
                                lineHeight: 1.3,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                wordBreak: 'break-word',
                                width: '100%',
                              }}>
                                {item.CustomerName || '-'}
                              </h4>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: 4, alignItems: 'center', justifyContent: 'flex-end' }}>
                                {/* Customer Status Badge */}
                                {item.classType && (
                                  <span
                                    className="customer-status-badge"
                                    style={{
                                      background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                                      color: '#ffffff',
                                    }}
                                    title={`${item.classType}`}
                                  >
                                    <span>•</span>
                                    <span>{item.classType}</span>
                                  </span>
                                )}
                                {/* Today's Target Badge */}
                                {item.isTodaysTarget && (
                                  <span
                                    className="customer-status-badge"
                                    style={{
                                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                      color: '#ffffff',
                                    }}
                                    title={t("Today's Target", 'هدف اليوم')}
                                  >
                                    {t("Today's Target", 'هدف اليوم')}
                                  </span>
                                )}
                                                <React.Suspense fallback={null}>
                                                  <CustomerInfoBadge 
                                                    customer={item}
                                                    customerInfo={item.Customer_Info}
                                                    onClick={() => {
                                                      setSelectedCustomerForInfo(item);
                                                      setShowCustomerInfoModal(true);
                                                    }}
                                                    lang={lang}
                                                    variant="badge"
                                                  />
                                                </React.Suspense>
                                                </div>
                                              </div>
                                              </div>
                                              <div style={{ display: 'block' }} data-open="1">
                                              <div className="customer-card-meta" style={{
                                                display: 'grid',
                                                gridTemplateColumns: '1fr',
                                                gap: '10px',
                                                marginTop: '16px',
                                                padding: '12px 0',
                                                borderTop: '1px solid #e2e8f0',
                                                fontSize: '13px',
                                                color: '#475569',
                                              }}>
                                                {/* Combined District - City (no header names) */}
                                                <div style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                gap: '12px',
                                                width: '100%',
                                                }}>
                                                <div style={{ fontWeight: 700, color: '#1e293b', fontSize: 15 }}>
                                                  { (item.District || '-').trim() }{ (item.District && item.Area) ? ' - ' : '' }{ (item.Area || '-').trim() }
                                                </div>
                                                
                                                </div>
                                              </div>
                                              <div className="actions-row" style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'flex-start',
                                                gap: '8px',
                                                marginTop: '12px',
                                                flexWrap: 'wrap',
                                                paddingTop: '12px',
                                                borderTop: '1px solid #e2e8f0',
                                                width: '100%',
                                              }}
                                              >
                                                
                                             <button className="modern-btn modern-btn-primary" 
                                variant="ghost"
                                size="sm" 
                                style={{display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#6366f1', color: '#ffffff' }}
                                title="Call"
                                onClick={() => window.open(`tel:${item.Mobile}`, '_self')}
                              >
                                <FaPhoneAlt />
                              </button>
                              <button className="modern-btn modern-btn-success" 
                                variant="ghost"
                                size="sm"
                                style={{display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                title="WhatsApp"
                                onClick={() => handleWhatsAppClick(item)}
                              >
                                <FaWhatsapp />
                              </button>
                              {/* <button className="modern-btn" color="info"
                                variant="ghost"
                                size="sm"
                                style={{display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                title="View Profile"
                                onClick={() => handleViewProfile(item)}
                              >
                                <FaEye />
                              </button> */}
                              {user && hasPermission(user.role, PERMISSIONS.EDIT_SALES) && (
                                <button className="modern-btn modern-btn-success" 
                                  variant="ghost"
                                  size="sm"
                                  style={{display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                  title="Assign/Set Target"
                                  onClick={() => handleAssignClick(item)}
                                >
                                  <FaUserEdit />
                                </button>
                              )}
                                  <button className="modern-btn modern-btn-primary" 
                                    variant="outline"
                                    size="sm"   
                                    style={{display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#6366f1', color: '#ffffff' }}
                                    title={t('View All Interactions','عرض جميع التفاعلات')}
                                    onClick={() => { setDrawerCustomer(item); setShowInteractionsDrawer(true); }}
                                  > 
                                    <FaListAlt />
                                  </button>
                            </div>
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <div className="text-center text-body-secondary py-4">{t('No available data', 'لا توجد بيانات متاحة')}</div>
                  )}
                </div>
              )}
              <div className="d-flex align-items-center justify-content-between mt-3">
                <CPagination aria-label="Page navigation example">
                  <CPaginationItem
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(currentPage - 1)}
                  >
                    &lt;
                  </CPaginationItem>
                  {getPaginationItems(currentPage, totalPages).map((item, idx) => {
                    if (item === 'ellipsis-prev' || item === 'ellipsis-next') {
                      return (
                        <CPaginationItem key={item + idx} disabled>
                          ...
                        </CPaginationItem>
                      )
                    }
                    return (
                      <CPaginationItem
                        key={item}
                        active={currentPage === item}
                        onClick={() => setCurrentPage(item)}
                      >
                        {item}
                      </CPaginationItem>
                    )
                  })}
                  <CPaginationItem
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(currentPage + 1)}
                  >
                    &gt;
                  </CPaginationItem>
                </CPagination>
              </div>
              {!isLoading && !error && tableData.length === 0 && (
                <div className="text-center my-4" style={{ color: '#3056b3', fontWeight: 600, fontSize: '1.15rem' }}>
                  <svg width="64" height="64" fill="none" viewBox="0 0 24 24" style={{ marginBottom: 12 }}>
                    <circle cx="12" cy="12" r="10" fill="#e3e7ed" />
                    <path d="M8 10h8M8 14h5" stroke="#3056b3" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  {t('No assigned customers found.', 'لم يتم العثور على عملاء معينين لك.')}
                  <div style={{ color: '#6c757d', fontWeight: 400, fontSize: '1rem', marginTop: 4 }}>
                    {t('If you believe this is a mistake, please contact your manager or admin.', 'إذا كنت تعتقد أن هذا خطأ، يرجى التواصل مع المدير أو المشرف.')}
                  </div>
                </div>
              )}
              {/* <CModal visible={showOnlineOrderModal} onClose={() => setShowOnlineOrderModal(false)} size="lg">
                <CModalHeader onClose={() => setShowOnlineOrderModal(false)}>
                  تأكيد طلب أونلاين
                </CModalHeader>
                <div className="modern-modal-body">
                  {onlineOrderError && <div className="modern-alert modern-alert-danger">{onlineOrderError}</div>}
                  {onlineOrderSuccess && <div className="modern-alert modern-alert-success">{onlineOrderSuccess}</div>}

                  <div style={{ marginBottom: '1rem' }}>
                    <CFormLabel>اختر رقم الطلب</CFormLabel>
                    <Select
                      isDisabled={onlineOrderLoading || orderIdList.length === 0}
                      options={orderIdList.map((row) => ({
                        value: row['Order ID'],
                        label: row['Order ID'],
                      }))}
                      value={
                        selectedOrderId
                          ? { value: selectedOrderId, label: selectedOrderId }
                          : null
                      }
                      onChange={(selected) => setSelectedOrderId(selected?.value || '')}
                      placeholder="-- اختر --"
                      styles={{
                        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                      }}
                      menuPortalTarget={document.body}
                    />
                  </div>

                  {orderDetails && (
                    <div style={{ fontSize: 14, marginBottom: '1rem' }}>
                      {Object.entries(orderDetails).map(([k, v]) => (
                        <div key={k}><strong>{k}:</strong> {v}</div>
                      ))}
                    </div>
                  )}

                  <div style={{ marginBottom: '1rem' }}>
                    <CFormLabel>اختر المستخدم</CFormLabel>
                    <Select
                      isDisabled={onlineOrderLoading}
                      options={onlineOrderUsers.map((email) => ({
                        value: email,
                        label: email,
                      }))}
                      value={
                        selectedOrderUser
                          ? { value: selectedOrderUser, label: selectedOrderUser }
                          : null
                      }
                      onChange={(selected) => setSelectedOrderUser(selected?.value || '')}
                      placeholder="-- اختر --"
                      styles={{
                        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                      }}
                      menuPortalTarget={document.body}
                    />
                  </div>
                </div>
                <div className="modern-modal-footer">
                  <button className="modern-btn modern-btn-secondary"  onClick={() => setShowOnlineOrderModal(false)} disabled={onlineOrderLoading}>
                    إغلاق
                  </button>
                  <button className="modern-btn modern-btn-primary" style={{ backgroundColor: '#6366f1', color: '#ffffff' }} onClick={handleConfirmOnlineOrder} disabled={onlineOrderLoading}>
                    تأكيد الطلب أونلاين
                  </button>
                </div>
              </CModal>

              {/* Bundle Generation Modal */}
              <CModal visible={showBundleModal} onClose={() => setShowBundleModal(false)} size="xl">
                <CModalHeader onClose={() => setShowBundleModal(false)}>
                  <i className="bi bi-cpu me-2"></i>
                  {t('Generate Intelligent Bundles', 'عرض سعر مخصص للعملاء')}
                </CModalHeader>
                <div className="modern-modal-body">
                  {selectedCustomerForBundle && (
                    <div>
                      <div style={{ marginBottom: '10px', padding: '10px', background: '#f8f9fa', borderRadius: '5px' }}>
                        <strong>Debug Info:</strong>
                        <br />
                        Selected Customer: {selectedCustomerForBundle.CustomerName}
                        <br />
                        Products Count: {products.length}
                        <br />
                        Modal Visible: {showBundleModal ? 'Yes' : 'No'}
                      </div>
                      <React.Suspense fallback={<div style={{ padding: 12 }}>{t('Loading bundle tool...', 'جاري التحميل ...')}</div>}>
                        <IntelligentBundleFlow
                        products={products}
                        onApplyBundle={(bundleResult) => {
                          // Handle bundle application - show confirmation instead of closing immediately
                          console.log('Bundle applied:', bundleResult);
                          // You can add a success notification here
                          alert(`Bundle "${bundleResult.selectedProducts.join(', ')}" has been applied successfully!`);
                          // Do not close modal immediately - let user decide
                        }}
                        customerData={[selectedCustomerForBundle]}
                        onBack={() => setShowBundleModal(false)}
                        preSelectedCustomer={selectedCustomerForBundle}
                        />
                      </React.Suspense>
                    </div>
                  )}
                </div>
              </CModal>

              <CModal visible={showWhatsAppModal} onClose={() => setShowWhatsAppModal(false)}>
                <div className="modern-modal-header">
                  <strong>Send WhatsApp Message</strong>
                </div>
                <div className="modern-modal-body">
                  {editingNumber ? (
                    <>
                      <CFormLabel>Edit Phone Number</CFormLabel>
                      <CFormInput
                        type="text"
                        value={whatsAppNumber}
                        onChange={(e) => setWhatsAppNumber(e.target.value.replace(/[^\d]/g, ''))}
                        autoFocus
                      />
                    </>
                  ) : (
                    <>
                      <div>
                        Send WhatsApp رسالة واتساب to:
                        <br />
                        <strong>{whatsAppNumber}</strong>
                      </div>
                    </>
                  )}
                </div>
                <div className="modern-modal-footer">
                  {editingNumber ? (
                    <button className="modern-btn modern-btn-primary" style={{ backgroundColor: '#6366f1', color: '#ffffff' }} onClick={() => setEditingNumber(false)}>
                      Confirm Edit
                    </button>
                  ) : (
                    <>
                      <button className="modern-btn modern-btn-secondary"  onClick={() => setEditingNumber(true)}>
                        Edit Number
                      </button>
                      <button className="modern-btn modern-btn-success"  onClick={handleSendWhatsApp}>
                        Send
                      </button>
                    </>
                  )}
                  <button className="modern-btn" color="light" onClick={() => setShowWhatsAppModal(false)}>
                    Cancel
                  </button>
                </div>
              </CModal>
            </div>
          </div>
        </CCol>
      </CRow>
      <React.Suspense fallback={<div />}> 
        <CustomerInteractionsDrawer
        visible={showInteractionsDrawer}
        onClose={() => setShowInteractionsDrawer(false)}
        customer={drawerCustomer}
        crmActivitiesAll={crmActivitiesAll}
        visitsAll={visitsByDateAll}
        />
      </React.Suspense>
      <CModal visible={showVisitsModal} onClose={() => setShowVisitsModal(false)} size="lg">
        <CModalHeader className="bg-primary text-white" style={{ borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
          <span style={{ fontWeight: 700, fontSize: 20, letterSpacing: 0.5 }}>
            {t('Previous Visits', 'عرض الزيارات السابقة')}
          </span>
        </CModalHeader>
        <CModalBody style={{ background: '#f6f9fc', borderBottomLeftRadius: 16, borderBottomRightRadius: 16 }}>
          <div className="d-flex flex-column flex-md-row align-items-center gap-3 mb-4" style={{ justifyContent: 'space-between' }}>
            <div className="d-flex align-items-center gap-2">
              <CFormLabel className="mb-0" style={{ fontWeight: 600 }}>{t('Select Date', 'اختر التاريخ')}</CFormLabel>
              <input
                type="date"
                className="form-control"
                value={selectedVisitDate ? selectedVisitDate.toISOString().slice(0, 10) : ''}
                max={new Date().toISOString().slice(0, 10)}
                onChange={e => {
                  const val = e.target.value;
                  setSelectedVisitDate(val ? new Date(val) : null);
                }}
                style={{ borderRadius: 8, minWidth: 150 }}
              />
              <button className="modern-btn modern-btn-primary" style={{ marginLeft: 8, borderRadius: 8, fontWeight: 600, backgroundColor: '#6366f1', color: '#ffffff' }} onClick={handleFetchVisitsByDate} disabled={!selectedVisitDate || visitsLoading}>
                {t('Show Visits', 'عرض الزيارات')}
              </button>
            </div>
          </div>
          {visitsLoading && <div className="d-flex justify-content-center align-items-center py-4"><CSpinner color="primary" /></div>}
          {visitsError && <div className="text-danger text-center my-2">{visitsError}</div>}
          {visitsByDate.length > 0 && (
            <div style={{ maxHeight: 350, overflowY: 'auto', borderRadius: 14, boxShadow: '0 2px 12px rgba(25,118,210,0.08)', border: '1px solid #e0e0e0', background: '#fff' }}>
              <table className="table table-hover table-bordered table-sm mb-0" style={{ minWidth: 700, borderRadius: 14, overflow: 'hidden' }}>
                <thead style={{ position: 'sticky', top: 0, zIndex: 2, background: '#e3f2fd' }}>
                  <tr>
                    <th style={{ textAlign: 'center', verticalAlign: 'middle', fontWeight: 700, fontSize: 15, borderBottom: '2px solid #e0e0e0', position: 'sticky', top: 0 }}>{t('Time', 'الوقت')}</th>
                    <th style={{ textAlign: 'center', verticalAlign: 'middle', fontWeight: 700, fontSize: 15, borderBottom: '2px solid #e0e0e0', position: 'sticky', top: 0 }}>{t('Customer', 'العميل')}</th>
                    <th style={{ textAlign: 'center', verticalAlign: 'middle', fontWeight: 700, fontSize: 15, borderBottom: '2px solid #e0e0e0', position: 'sticky', top: 0 }}>{t('Notes', 'ملاحظات')}</th>
                    <th style={{ textAlign: 'center', verticalAlign: 'middle', fontWeight: 700, fontSize: 15, borderBottom: '2px solid #e0e0e0', position: 'sticky', top: 0 }}>{t('Order?', 'طلب؟')}</th>
                    <th style={{ textAlign: 'center', verticalAlign: 'middle', fontWeight: 700, fontSize: 15, borderBottom: '2px solid #e0e0e0', position: 'sticky', top: 0 }}>{t('Order Value', 'قيمة الطلب')}</th>
                    <th style={{ textAlign: 'center', verticalAlign: 'middle', fontWeight: 700, fontSize: 15, borderBottom: '2px solid #e0e0e0', position: 'sticky', top: 0 }}>{t('User', 'المستخدم')}</th>
                  </tr>
                </thead>
                <tbody>
                  {visitsByDate.map((row, idx) => (
                    <tr
                      key={idx}
                      style={{
                        background: idx % 2 === 0 ? '#f9fbfd' : '#fff',
                        transition: 'background 0.2s',
                        cursor: 'pointer',
                      }}
                      onMouseOver={e => (e.currentTarget.style.background = '#e6f0fa')}
                      onMouseOut={e => (e.currentTarget.style.background = idx % 2 === 0 ? '#f9fbfd' : '#fff')}
                    >
                      <td style={{ textAlign: 'center', verticalAlign: 'middle', fontSize: 14, padding: '7px 8px', minWidth: 120 }}>{row['timestamp']}</td>
                      <td style={{ textAlign: 'center', verticalAlign: 'middle', fontSize: 14, padding: '7px 8px', minWidth: 120 }}>{row['Customer']}</td>
                      <td style={{ textAlign: 'center', verticalAlign: 'middle', fontSize: 14, padding: '7px 8px', minWidth: 180, maxWidth: 220, whiteSpace: 'pre-line', wordBreak: 'break-word' }}>{row['Notes']}</td>
                      <td style={{ textAlign: 'center', verticalAlign: 'middle', fontSize: 14, padding: '7px 8px', minWidth: 60 }}>{row['madeOrder']}</td>
                      <td style={{ textAlign: 'center', verticalAlign: 'middle', fontSize: 14, padding: '7px 8px', minWidth: 80 }}>{row['orderGMV']}</td>
                      <td style={{ textAlign: 'center', verticalAlign: 'middle', fontSize: 14, padding: '7px 8px', minWidth: 100 }}>{row['Assignee']}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!visitsLoading && visitsByDate.length === 0 && selectedVisitDate && !visitsError && visitsFetched && (
            <div className="text-center text-body-secondary my-3" style={{ fontSize: 16 }}>{t('No visits on this day.', 'لا توجد زيارات في هذا اليوم.')}</div>
          )}
        </CModalBody>
        <CModalFooter style={{ borderBottomLeftRadius: 16, borderBottomRightRadius: 16 }}>
          <button className="modern-btn modern-btn-secondary"  style={{ borderRadius: 8, fontWeight: 600 }} onClick={() => setShowVisitsModal(false)}>{t('Close', 'إغلاق')}</button>
        </CModalFooter>
      </CModal>

      {user && hasPermission(user.role, PERMISSIONS.EDIT_SALES) && (
        <CModal
          visible={assignModal}
          onClose={() => setAssignModal(false)}
          backdrop={true}
          style={{
            zIndex: 2000,
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            paddingTop: '5rem',
          }}
        >
          <div className="modern-modal-body">
            <CRow className="g-3 mb-3">
              <CCol xs={12}>
                <CFormLabel htmlFor="citySelect">City</CFormLabel>
                <select className="modern-select" id="citySelect"
                  value={selectedCity}
                  onChange={(e) => {
                    setSelectedCity(e.target.value)
                    setSelectedDistricts([])
                  }}
                >
                  <option value="">Select city</option>
                  {uniqueCities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </CCol>
              <CCol xs={12}>
                <CFormLabel>Districts</CFormLabel>
                <div style={{ maxHeight: 200, overflowY: 'auto', border: '1px solid #eee', borderRadius: 8, padding: 8 }}>
                  {uniqueDistricts.length === 0 && <div className="text-muted">Select a City to view districts.</div>}
                  {uniqueDistricts.map((d) => (
                    <div key={d} className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id={`district-checkbox-${d}`}
                        checked={selectedDistricts.includes(d)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedDistricts((prev) => [...prev, d]);
                          } else {
                            setSelectedDistricts((prev) => prev.filter((id) => id !== d));
                          }
                        }}
                      />
                      <label className="form-check-label" htmlFor={`district-checkbox-${d}`}>{d}</label>
                    </div>
                  ))}
                </div>
              </CCol>
              <CCol xs={12}>
                <CFormLabel htmlFor="assigneeSelect">Sales Representative (Visit)</CFormLabel>
                <select className="modern-select" id="assigneeSelect"
                  value={selectedManager}
                  onChange={(e) => setSelectedManager(e.target.value)}
                >
                  <option value="">Select sales representative</option>
                  {usersList.filter(u => u.role === 'SALES').map((u) => (
                    <option key={u.username} value={u.username}>
                      {u.username}
                    </option>
                  ))}
                </select>
              </CCol>
              <CCol xs={12}>
                <CFormLabel htmlFor="targetSelect">Telesales Representative (CRM)</CFormLabel>
                <select className="modern-select" id="targetSelect"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                >
                  <option value="">Select telesales representative</option>
                  {usersList.filter(u => u.role === 'TELESALES').map((u) => (
                    <option key={u.username} value={u.username}>
                      {u.username}
                    </option>
                  ))}
                </select>
              </CCol>
            </CRow>
            {assignSuccess && (
              <div className="modern-alert modern-alert-success my-2">
                {assignSuccess}
              </div>
            )}
            <div className="d-flex justify-content-end gap-3 mt-4">
              <button className="modern-btn modern-btn-secondary" 
                variant="outline"
                onClick={() => setAssignModal(false)}
              >
                Cancel
              </button>
              <button className="modern-btn modern-btn-primary" style={{ backgroundColor: '#6366f1', color: '#ffffff' }} onClick={handleBulkAssignSave} disabled={selectedDistricts.length === 0 || !selectedManager}>
                Save
              </button>
            </div>
          </div>
        </CModal>
      )}

      {createPortal(
        <React.Suspense fallback={<div style={{ padding: 12 }}>{t('Loading camera...', 'جاري تحميل الكاميرا...')}</div>}>
          <CameraCaptureModal
            isOpen={showCameraModal}
            onClose={() => {
              setShowCameraModal(false);
              setIsPicturePending(false);
            }}
            onCapture={handlePictureCapture}
            user={user}
            customer={checkInCustomer || manualCheckIn}
          />
        </React.Suspense>,
        document.body
      )}

      {user && hasPermission(user.role, PERMISSIONS.EDIT_SALES) && (
        <CModal
          visible={singleAssignModal}
          onClose={() => setSingleAssignModal(false)}
          backdrop={true}
          style={{
            zIndex: 2000,
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            paddingTop: '5rem',
          }}
        >
          <div className="modern-modal-body">
            <CRow className="g-3 mb-3">
              <CCol xs={12}>
                <CFormLabel htmlFor="assigneeSelectSingle">Sales Representative (Visit)</CFormLabel>
                <select className="modern-select" id="assigneeSelectSingle"
                  value={selectedManager}
                  onChange={(e) => setSelectedManager(e.target.value)}
                >
                  <option value="">Select sales representative</option>
                  {usersList.filter(u => u.role === 'SALES').map((u) => (
                    <option key={u.username} value={u.username}>
                      {u.username}
                    </option>
                  ))}
                </select>
              </CCol>
              <CCol xs={12}>
                <CFormLabel htmlFor="targetInput">Telesales Representative (CRM)</CFormLabel>
                <select className="modern-select" id="targetInput"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                >
                  <option value="">Select telesales representative</option>
                  {usersList.filter(u => u.role === 'TELESALES').map((u) => (
                    <option key={u.username} value={u.username}>
                      {u.username}
                    </option>
                  ))}
                </select>
              </CCol>
            </CRow>
            {assignSuccess && (
              <div className="modern-alert modern-alert-success my-2">
                {assignSuccess}
              </div>
            )}
            <div className="d-flex justify-content-end gap-3 mt-4">
              <button className="modern-btn modern-btn-secondary" 
                variant="outline"
                onClick={() => setSingleAssignModal(false)}
              >
                Cancel
              </button>
              <button className="modern-btn modern-btn-primary" style={{ backgroundColor: '#6366f1', color: '#ffffff' }} onClick={handleSingleAssignSave}>
                Save
              </button>
            </div>
          </div>
        </CModal>
      )}
      <CModal
        visible={showCheckInModal}
        onShow={() => {
          setCheckInSuccess(null);
          setCheckInNote('');
          setVisitOutcome('');
          setVisitSummary('');
          setNextAction('');
        }}
        onClose={() => {
          setShowCheckInModal(false);
          setCheckInSuccess(null);
          setCheckInNote('');
          setVisitOutcome('');
          setVisitSummary('');
          setNextAction('');
          setCapturedPicture(null);
          setIsPicturePending(false);
        }}
        backdrop={true}
        size="lg"
        style={{
          zIndex: 2000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: '3rem',
        }}
      >
        <CModalBody style={{ padding: '2rem 2rem 1.5rem 2rem', borderRadius: 18, background: '#f8fafc', minWidth: 350 }}>
          <h5 style={{ fontWeight: 700, marginBottom: 18, textAlign: 'center', color: '#1976d2' }}>تسجيل زيارة عميل</h5>
          <div className="mb-3">
            <CFormLabel>رقم العميل</CFormLabel>
            <input className="modern-input" type="text" value={checkInCustomer?.Mobile || ''} readOnly style={{ background: '#f1f3f6', borderRadius: 10 }} />
          </div>
          <div className="mb-3">
            <CFormLabel>إحداثيات المستخدم (lat,lng)</CFormLabel>
            <input className="modern-input" type="text" value={userLocation} readOnly style={{ background: '#f1f3f6', borderRadius: 10 }} />
          </div>
          <div className="mb-3">
            <CFormLabel>إحداثيات العميل (lat,lng)</CFormLabel>
            <input className="modern-input" type="text" value={checkInLocation || ''} readOnly style={{ background: '#f1f3f6', borderRadius: 10 }} />
          </div>
          <div className="mb-3">
            <CFormLabel>حالة الزيارة (Visit Outcome) <span style={{color:'red'}}>*</span></CFormLabel>
            <Select
              options={visitOutcomeOptions}
              value={visitOutcome ? visitOutcomeOptions.find(opt => opt.value === visitOutcome) : null}
              onChange={selected => {
                setVisitOutcome(selected ? selected.value : '');
                setVisitSummary('');
                setNextAction('');
                setCheckInNote('');
              }}
              placeholder="اختر حالة الزيارة..."
              isClearable
              styles={{ menu: (base) => ({ ...base, zIndex: 9999 }) }}
              isRtl
            />
          </div>
          {visitOutcome && (
            <div className="mb-3">
              <CFormLabel>ملخص الزيارة (Visit Summary) <span style={{color:'red'}}>*</span></CFormLabel>
              <Select
                options={visitSummaryOptionsMap[visitOutcome] || []}
                value={visitSummary ? (visitSummaryOptionsMap[visitOutcome] || []).find(opt => opt.value === visitSummary) : null}
                onChange={selected => {
                  setVisitSummary(selected ? selected.value : '');
                  setNextAction('');
                  setCheckInNote('');
                }}
                placeholder="اختر ملخص الزيارة..."
                isClearable
                styles={{ menu: (base) => ({ ...base, zIndex: 9999 }) }}
                isRtl
              />
            </div>
          )}
          {visitOutcome && visitSummary && (
            <div className="mb-3">
              <CFormLabel>الإجراء التالي (Next Action) <span style={{color:'red'}}>*</span></CFormLabel>
              <Select
                options={nextActionOptionsMap[visitSummary] || []}
                value={nextAction ? (nextActionOptionsMap[visitSummary] || []).find(opt => opt.value === nextAction) : null}
                onChange={selected => {
                  setNextAction(selected ? selected.value : '');
                  setCheckInNote('');
                }}
                placeholder="اختر الإجراء التالي..."
                isClearable
                styles={{ menu: (base) => ({ ...base, zIndex: 9999 }) }}
                isRtl
              />
            </div>
          )}
          {visitOutcome && visitSummary && nextAction && (
            <div className="mb-3">
              <CFormLabel>ملاحظة <span style={{color:'red'}}>*</span></CFormLabel>
              <CreatableSelect
                isClearable={false}
                placeholder="اختر أو أضف ملخص... (إجباري)"
                options={noteSelectOptions}
                value={checkInNote ? { value: checkInNote, label: checkInNote } : null}
                onChange={selected => setCheckInNote(selected ? selected.value : '')}
                onCreateOption={inputValue => {
                  const newOption = { value: inputValue, label: inputValue };
                  setNoteSelectOptions(prev => [...prev, newOption]);
                  setCheckInNote(inputValue);
                }}
                formatCreateLabel={inputValue => `إضافة: "${inputValue}"`}
                styles={{
                  control: (base) => ({ ...base, borderRadius: 10, minHeight: 44, fontSize: 16, direction: 'rtl' }),
                  menu: (base) => ({ ...base, direction: 'rtl', zIndex: 9999 }),
                }}
                noOptionsMessage={({ inputValue }) => inputValue ? 'لا يوجد نتائج، يمكنك الإضافة' : 'لا يوجد نتائج'}
                isRtl
              />
            </div>
          )}
          {checkInSuccess && (
            <div className="modern-alert" color={checkInSuccess.startsWith('تم') ? 'success' : 'danger'} style={{ borderRadius: 14, fontSize: 16, fontWeight: 600, textAlign: 'center' }}>{checkInSuccess}</div>
          )}
          <div className="d-flex justify-content-end gap-3 mt-3">
            <button className="modern-btn modern-btn-secondary"  variant="outline" onClick={() => setShowCheckInModal(false)} style={{ minWidth: 100, borderRadius: 10 }}>إلغاء</button>
            <button className="modern-btn modern-btn-primary px-4" style={{ minWidth: 120, borderRadius: 10, backgroundColor: '#6366f1', color: '#ffffff' }}
              disabled={checkInLoading || !checkInNote || !visitOutcome || !visitSummary || !nextAction}
              onClick={handleSubmitCheckIn}
            >
              {checkInLoading ? (<><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>جاري الإرسال...</>) : 'تسجيل زيارة'}
            </button>
          </div>
        </CModalBody>
      </CModal>

      <CModal visible={showDistanceModal} onClose={() => setShowDistanceModal(false)}>
        <CModalHeader onClose={() => setShowDistanceModal(false)}>
          {t('Location Confirmation', 'تأكيد الموقع')}
        </CModalHeader>
        <CModalBody>
          {t('You are', 'أنت على بعد')} <strong>{distanceValue} KM</strong> {t('away from the customer location.', 'من موقع العميل.')}<br />
          {t('Is this the correct location for the customer?', 'هل هذا هو الموقع الصحيح للعميل؟')}<br /><br />
        </CModalBody>
        <CModalFooter>
          <button className="modern-btn modern-btn-success"  onClick={() => {
            // User confirmed location; open the check-in form modal to
            // allow filling notes/outcomes before taking a picture.
            setShowDistanceModal(false)
            setCheckInMode('existing');
            setCheckInCustomer({
              ...pendingCheckInCustomer,
              ['Customer Location']: modalLocation
            })
            setCheckInLocation(modalLocation)
            // Capture current user coords for the modal form (non-blocking)
            if (navigator.geolocation) {
              navigator.geolocation.getCurrentPosition(
                (pos) => {
                  const coords = `${pos.coords.latitude},${pos.coords.longitude}`;
                  setUserLocation(coords);
                },
                () => {
                  setUserLocation('');
                }
              );
            } else {
              setUserLocation('');
            }
            // Show the check-in modal so user can fill form first
            setShowCheckInModal(true);
          }}>
            {t('Confirm & Continue', 'تأكيد ومتابعة')}
          </button>
          <button className="modern-btn modern-btn-danger"  onClick={() => setShowDistanceModal(false)}>
            {t('Cancel', 'إلغاء')}
          </button>
        </CModalFooter>
      </CModal>

      {/* Modal shown when a rep attempts to check-in to a customer not in today's targets */}
      <CModal visible={showNotAssignedModal} onClose={() => setShowNotAssignedModal(false)}>
        <CModalHeader onClose={() => setShowNotAssignedModal(false)}>{t('Not Assigned Today', 'غير مخصصة لليوم')}</CModalHeader>
        <CModalBody>
          {t("This customer is not part of today's assigned targets. Visits must follow today's assigned list. To add a new/unlisted visit, use the New Customer (manual) check-in.", 'هذا العميل ليس جزءًا من أهداف اليوم. يجب أن تكون الزيارات وفق قائمة اليوم المخصصة. لإضافة زيارة لعميل جديد/غير مدرج استخدم التحقق اليدوي (جديد).')}
        </CModalBody>
        <CModalFooter>
          <button className="modern-btn" onClick={() => setShowNotAssignedModal(false)}>{t('OK', 'حسنًا')}</button>
        </CModalFooter>
      </CModal>

      {/* Daily Assignment Recommendation Modal */}
      <CModal
        visible={showRecommendationModal}
        onClose={() => {
          setShowRecommendationModal(false);
          setRecommendations(null);
        }}
        size="xl"
        backdrop={true}
      >
        <CModalHeader onClose={() => {
          // #region agent log
          fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:5557',message:'Recommendation modal closed via header',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'F'})}).catch(()=>{});
          // #endregion
          setShowRecommendationModal(false);
          setRecommendations(null);
        }}>
          <CModalTitle>{t('Daily Assignment Recommendations', 'توصيات التعيين اليومية')}</CModalTitle>
        </CModalHeader>
        <CModalBody style={{ maxHeight: '75vh', overflowY: 'auto', padding: '1.5rem' }}>
          {/* Configuration Section */}
          <div className="mb-3 p-3" style={{ background: '#f8f9fa', borderRadius: 8, border: '1px solid #dee2e6' }}>
            <div className="row g-3">
              <div className="col-md-4">
                <CFormLabel className="mb-1" style={{ fontSize: '0.9em', fontWeight: 500 }}>
                  {t('Target Date', 'التاريخ المستهدف')}
                </CFormLabel>
                <CFormInput
                  type="date"
                  value={selectedRecommendationDate}
                  onChange={(e) => setSelectedRecommendationDate(e.target.value)}
                  style={{ fontSize: '0.9em' }}
                />
              </div>
              <div className="col-md-4">
                <CFormLabel className="mb-1" style={{ fontSize: '0.9em', fontWeight: 500 }}>
                  {t('Assignee (Optional)', 'المسؤول (اختياري)')}
                </CFormLabel>
                <CFormSelect
                  value={selectedRecommendationAssignee || ''}
                  onChange={(e) => setSelectedRecommendationAssignee(e.target.value || null)}
                  style={{ fontSize: '0.9em' }}
                >
                  <option value="">{t('All Assignees', 'جميع المسؤولين')}</option>
                  {Array.from(new Set(tableData.map(c => c.Assignee || c['Assignee']).filter(Boolean))).map(assignee => (
                    <option key={assignee} value={assignee}>{assignee}</option>
                  ))}
                </CFormSelect>
              </div>
              <div className="col-md-4 d-flex align-items-end gap-2">
                {!recommendations || !recommendations.success || !recommendations.dailyAssignments || recommendations.dailyAssignments.length === 0 ? (
                  <>
                    <button
                      className="modern-btn modern-btn-primary"
                      onClick={handleGenerateRecommendations}
                      disabled={recommendationLoading}
                      style={{ borderRadius: 8, padding: '8px 16px', fontSize: '0.9em', flex: 1 }}
                    >
                      {recommendationLoading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          {t('Generating...', 'جاري الإنشاء...')}
                        </>
                      ) : (
                        <>
                          <i className="bi bi-lightning-charge me-1"></i>
                          {t('Generate', 'إنشاء')}
                        </>
                      )}
                    </button>
                  </>
                ) : (
                  <div style={{ flex: 1, textAlign: 'center', padding: '8px', background: '#e8f5e9', borderRadius: 8, fontSize: '0.85em', color: '#2e7d32' }}>
                    <i className="bi bi-check-circle me-1"></i>
                    {t('Recommendations Ready', 'التوصيات جاهزة')}
                  </div>
                )}
              </div>
            </div>
            {recommendationLastGeneratedAt && (
              <div className="mt-2">
                <small style={{ color: '#6c757d' }}>
                  {t('Last generated', 'آخر إنشاء')}: {new Date(recommendationLastGeneratedAt).toLocaleString()}
                </small>
              </div>
            )}
          </div>

          {/* Recommendations Display Section */}
          {recommendationLoading && !recommendations ? (
            <div className="text-center p-5">
              <div className="spinner-border text-primary mb-3" role="status">
                <span className="visually-hidden">{t('Loading...', 'جاري التحميل...')}</span>
              </div>
              <p style={{ color: '#6c757d' }}>{t('Generating recommendations...', 'جاري إنشاء التوصيات...')}</p>
            </div>
          ) : recommendations && recommendations.success && recommendations.dailyAssignments && recommendations.dailyAssignments.length > 0 ? (
            <div className="mb-3">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 style={{ fontSize: '1.1em', fontWeight: 600, margin: 0, color: '#10b981' }}>
                  ✓ {t('Generated Recommendations', 'التوصيات المُنشأة')}
                </h5>
                {recommendations.summary && (
                  <div style={{ fontSize: '0.9em', color: '#6c757d', background: '#f0fdf4', padding: '4px 12px', borderRadius: 6 }}>
                    <strong>{recommendations.summary.assignedCustomers}</strong> {t('customers', 'عميل')} | <strong>{recommendations.summary.daysCount}</strong> {t('days', 'يوم')}
                  </div>
                )}
              </div>

              {/* Day Selector */}
              <div className="mb-3">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <CFormLabel style={{ fontSize: '0.9em', fontWeight: 500, margin: 0 }}>
                    {t('View Day', 'عرض اليوم')}
                  </CFormLabel>
                  <small style={{ fontSize: '0.75em', color: '#6c757d' }}>
                    {t('(Select day to preview below)', '(اختر اليوم للمعاينة أدناه)')}
                  </small>
                </div>
                <CFormSelect
                  value={selectedRecommendationDay}
                  onChange={(e) => {
                    const newDay = parseInt(e.target.value);
                    // #region agent log
                    fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:5663',message:'Day selector changed',data:{oldDay:selectedRecommendationDay,newDay},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
                    // #endregion
                    setSelectedRecommendationDay(newDay);
                  }}
                  style={{ fontSize: '0.9em' }}
                >
                  {recommendations.dailyAssignments.map((day, idx) => (
                    <option key={idx} value={day.day}>
                      {t('Day', 'يوم')} {day.day} {day.date ? `(${new Date(day.date).toLocaleDateString()})` : ''} - {day.count} {t('customers', 'عملاء')}
                    </option>
                  ))}
                </CFormSelect>
              </div>

              {/* Selected Day Details */}
              {(() => {
                const selectedDay = recommendations.dailyAssignments.find(d => d.day === selectedRecommendationDay) || recommendations.dailyAssignments[0];
                if (!selectedDay) return null;

                return (
                  <div style={{ border: '1px solid #dee2e6', borderRadius: 8, padding: '15px', background: '#fff' }}>
                    <div className="mb-3">
                      <div className="row text-center mb-2">
                        <div className="col-4">
                          <div style={{ fontSize: '0.85em', color: '#6c757d' }}>{t('Customers', 'العملاء')}</div>
                          <div style={{ fontSize: '1.2em', fontWeight: 600 }}>{selectedDay.count}</div>
                        </div>
                        <div className="col-4">
                          <div style={{ fontSize: '0.85em', color: '#6c757d' }}>{t('Distance', 'المسافة')}</div>
                          <div style={{ fontSize: '1.2em', fontWeight: 600 }}>{(selectedDay.routeDistance / 1000).toFixed(1)} km</div>
                        </div>
                        <div className="col-4">
                          <div style={{ fontSize: '0.85em', color: '#6c757d' }}>{t('Time', 'الوقت')}</div>
                          <div style={{ fontSize: '1.2em', fontWeight: 600 }}>{Math.round(selectedDay.estimatedTime / 60)}h {Math.round(selectedDay.estimatedTime % 60)}m</div>
                        </div>
                      </div>
                    </div>

                    {/* Customer List */}
                    <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #e9ecef', borderRadius: 4, padding: '10px' }}>
                      <table className="table table-sm table-hover" style={{ margin: 0, fontSize: '0.85em' }}>
                        <thead>
                          <tr style={{ background: '#f8f9fa', position: 'sticky', top: 0 }}>
                            <th style={{ padding: '8px', fontWeight: 600 }}>#</th>
                            <th style={{ padding: '8px', fontWeight: 600 }}>{t('Customer Name', 'اسم العميل')}</th>
                            <th style={{ padding: '8px', fontWeight: 600 }}>{t('District', 'المنطقة')}</th>
                            <th style={{ padding: '8px', fontWeight: 600 }}>{t('Assignee', 'المسؤول')}</th>
                            <th style={{ padding: '8px', fontWeight: 600 }}>{t('Status', 'الحالة')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedDay.customers && selectedDay.customers.map((customer, idx) => (
                            <tr key={idx}>
                              <td style={{ padding: '8px' }}>{idx + 1}</td>
                              <td style={{ padding: '8px' }}>{customer.CustomerName || customer['Customer Name'] || customer.name || '-'}</td>
                              <td style={{ padding: '8px' }}>{customer.District || customer['District'] || customer.district || '-'}</td>
                              <td style={{ padding: '8px' }}>{customer.Assignee || customer['Assignee'] || customer.assignee || '-'}</td>
                              <td style={{ padding: '8px' }}>
                                {customer.status?.icon || ''} {customer.status?.label || customer.status?.status || '-'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : recommendations && !recommendations.success ? (
            <div className="alert alert-danger" role="alert">
              {t('Failed to generate recommendations', 'فشل في إنشاء التوصيات')}: {recommendations.error || t('Unknown error', 'خطأ غير معروف')}
            </div>
          ) : recommendations && recommendations.dailyAssignments && recommendations.dailyAssignments.length === 0 ? (
            <div className="alert alert-warning" role="alert">
              {t('No recommendations found. Try adjusting filters or generating again.', 'لم يتم العثور على توصيات. حاول تعديل الفلاتر أو الإنشاء مرة أخرى.')}
            </div>
          ) : quickRecLoading ? (
            <div className="text-center p-5">
              <div className="spinner-border text-primary mb-3" role="status" style={{ width: '3rem', height: '3rem' }}>
                <span className="visually-hidden">{t('Loading...', 'جاري التحميل...')}</span>
              </div>
              <p style={{ color: '#6c757d', fontSize: '1.1em' }}>
                {t('Generating recommendations...', 'جاري إنشاء التوصيات...')}
              </p>
              <p style={{ color: '#9ca3af', fontSize: '0.9em', marginTop: '10px' }}>
                {t('This may take a few moments', 'قد يستغرق هذا بضع لحظات')}
              </p>
            </div>
          ) : (
            <div className="text-center p-4" style={{ color: '#6c757d' }}>
              <p style={{ fontSize: '1.1em', marginBottom: '10px' }}>
                {t('Ready to generate recommendations', 'جاهز لإنشاء التوصيات')}
              </p>
              <p style={{ fontSize: '0.9em' }}>
                {t('Click "Generate" above or use the green button to create daily assignment recommendations', 
                  'انقر على "إنشاء" أعلاه أو استخدم الزر الأخضر لإنشاء توصيات التعيين اليومية')}
              </p>
            </div>
          )}
        </CModalBody>
        <CModalFooter>
          <button
            className="modern-btn modern-btn-secondary"
            onClick={() => {
              // #region agent log
              fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:5763',message:'Recommendation modal closed via Close button',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'F'})}).catch(()=>{});
              // #endregion
              setShowRecommendationModal(false);
              setRecommendations(null);
            }}
          >
            {t('Close', 'إغلاق')}
          </button>
          {recommendations && recommendations.success && recommendations.dailyAssignments && recommendations.dailyAssignments.length > 0 && (
            <div className="d-flex gap-2">
              {/* Save Selected Day Button */}
              <button
                className="modern-btn modern-btn-primary"
                onClick={async () => {
                  // #region agent log
                  fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:5812',message:'Save Selected Day button clicked',data:{selectedDay:selectedRecommendationDay},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'D'})}).catch(()=>{});
                  // #endregion
                  const selectedDay = recommendations.dailyAssignments.find(d => d.day === selectedRecommendationDay);
                  if (!selectedDay || !selectedDay.customers || selectedDay.customers.length === 0) {
                    toast.warning(t('No customers in selected day', 'لا يوجد عملاء في اليوم المحدد'), 4000);
                    return;
                  }

                  const selectedDayCustomers = selectedDay.customers.length;
                  const confirmMessage = t(
                    `Save ${selectedDayCustomers} customers from Day ${selectedRecommendationDay} to Today's Target?`,
                    `حفظ ${selectedDayCustomers} عميل من اليوم ${selectedRecommendationDay} إلى أهداف اليوم؟`
                  );
                  
                  // #region agent log
                  fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:5820',message:'Save Selected Day confirmation shown',data:{selectedDayCustomers,selectedDay:selectedRecommendationDay},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'D'})}).catch(()=>{});
                  // #endregion
                  
                  if (!window.confirm(confirmMessage)) {
                    return;
                  }

                  try {
                    setRecommendationLoading(true);
                    
                    const customers = selectedDay.customers.map(c => ({
                      customerId: c.CustomerID || c['Customer ID'] || c.customerId || '',
                      customerName: c.CustomerName || c['Customer Name'] || c.customer || c.name || '',
                      assignee: c.Assignee || c['Assignee'] || c.assignee || selectedRecommendationAssignee || '',
                      district: c.District || c['District'] || c.district || '',
                      recommendedType: c.recommendedType || 'visit',
                      status: c.status?.status || 'Active',
                    }));

                    // Group by assignee for saving
                    const customersByAssignee = {};
                    customers.forEach(c => {
                      const assignee = c.assignee || 'All';
                      if (!customersByAssignee[assignee]) {
                        customersByAssignee[assignee] = [];
                      }
                      customersByAssignee[assignee].push(c);
                    });

                    const assigneeCount = Object.keys(customersByAssignee).length;
                    toast.info(
                      t(`Saving ${selectedDayCustomers} customers for ${assigneeCount} assignee(s)...`, 
                        `جاري حفظ ${selectedDayCustomers} عميل لـ ${assigneeCount} مسؤول/مسؤولين...`), 
                      3000
                    );

                    const saveTasks = Object.entries(customersByAssignee).map(
                      ([assignee, customerList]) => async () => {
                        return saveTodaysTargetToSheets(customerList, assignee, selectedRecommendationDate);
                      }
                    );

                    const results = await executeWithConcurrencyLimit(saveTasks, 3);
                    // Fix: Check for both boolean true and object with success property
                    const allSuccess = results.every(r => {
                      if (r === true) return true;
                      if (r && typeof r === 'object' && r.success === true) return true;
                      return false;
                    });

                    if (allSuccess) {
                      // #region agent log
                      fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:5850',message:'Save Selected Day completed successfully',data:{selectedDayCustomers,assigneeCount},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'D'})}).catch(()=>{});
                      // #endregion
                      toast.success(
                        t(`Successfully saved ${selectedDayCustomers} customers from Day ${selectedRecommendationDay}!`, 
                          `تم حفظ ${selectedDayCustomers} عميل من اليوم ${selectedRecommendationDay} بنجاح!`), 
                        5000
                      );
                      setTimeout(() => {
                        setShowRecommendationModal(false);
                        setRecommendations(null);
                      }, 1500);
                    } else {
                      const failedCount = results.filter(r => {
                        if (r === true) return false;
                        if (r && typeof r === 'object' && r.success === true) return false;
                        return true;
                      }).length;
                      const errorDetails = results.map((r, idx) => !r ? Object.keys(customersByAssignee)[idx] : null).filter(Boolean).join(', ');
                      // #region agent log
                      fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:5860',message:'Save Selected Day failed',data:{failedCount,errorDetails},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'D'})}).catch(()=>{});
                      // #endregion
                      toast.error(
                        t(`${failedCount} save operation(s) failed for assignee(s): ${errorDetails}. Please try again.`, 
                          `فشل ${failedCount} من عمليات الحفظ للمسؤولين: ${errorDetails}. حاول مرة أخرى.`), 
                        7000
                      );
                    }
                  } catch (error) {
                    console.error('Error saving selected day:', error);
                    toast.error(t('Error saving recommendations', 'خطأ في حفظ التوصيات'), 4000);
                  } finally {
                    setRecommendationLoading(false);
                  }
                }}
                disabled={recommendationLoading}
                style={{ minWidth: '160px', flex: 1 }}
              >
                {recommendationLoading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    {t('Saving...', 'جاري الحفظ...')}
                  </>
                ) : (
                  <>
                    <i className="bi bi-calendar-check me-1"></i>
                    {t('Save Selected Day', 'حفظ اليوم المحدد')}
                  </>
                )}
              </button>

              {/* Save All Days Button */}
              <button
                className="modern-btn modern-btn-success"
                onClick={async () => {
                  // #region agent log
                  fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:5890',message:'Save All Days button clicked',data:{totalDays:recommendations.dailyAssignments.length},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'D'})}).catch(()=>{});
                  // #endregion
                  const totalCustomers = recommendations.dailyAssignments.reduce((sum, day) => sum + (day.customers?.length || 0), 0);
                  const totalDays = recommendations.dailyAssignments.length;
                  
                  const confirmMessage = totalDays > 1 
                    ? t(
                        `Save all ${totalCustomers} customers from ${totalDays} days to Today's Target?`,
                        `حفظ جميع ${totalCustomers} عميل من ${totalDays} أيام إلى أهداف اليوم؟`
                      )
                    : t(
                        `Save ${totalCustomers} customers to Today's Target?`,
                        `حفظ ${totalCustomers} عميل إلى أهداف اليوم؟`
                      );
                  
                  // #region agent log
                  fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:5900',message:'Save All Days confirmation shown',data:{totalCustomers,totalDays},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'D'})}).catch(()=>{});
                  // #endregion
                  
                  if (!window.confirm(confirmMessage)) {
                    // #region agent log
                    fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:5905',message:'User cancelled Save All Days',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'D'})}).catch(()=>{});
                    // #endregion
                    return;
                  }

                  try {
                    setRecommendationLoading(true);
                    
                    const allCustomers = recommendations.dailyAssignments.reduce((acc, day) => {
                      return acc.concat((day.customers || []).map(c => ({
                        customerId: c.CustomerID || c['Customer ID'] || c.customerId || '',
                        customerName: c.CustomerName || c['Customer Name'] || c.customer || c.name || '',
                        assignee: c.Assignee || c['Assignee'] || c.assignee || selectedRecommendationAssignee || '',
                        district: c.District || c['District'] || c.district || '',
                        recommendedType: c.recommendedType || 'visit',
                        status: c.status?.status || 'Active',
                      })));
                    }, []);

                    if (allCustomers.length === 0) {
                      toast.warning(t('No customers to save', 'لا يوجد عملاء للحفظ'), 4000);
                      setRecommendationLoading(false);
                      return;
                    }

                    const customersByAssignee = {};
                    allCustomers.forEach(c => {
                      const assignee = c.assignee || 'All';
                      if (!customersByAssignee[assignee]) {
                        customersByAssignee[assignee] = [];
                      }
                      customersByAssignee[assignee].push(c);
                    });

                    const assigneeCount = Object.keys(customersByAssignee).length;
                    toast.info(
                      t(`Saving ${totalCustomers} customers for ${assigneeCount} assignee(s)...`, 
                        `جاري حفظ ${totalCustomers} عميل لـ ${assigneeCount} مسؤول/مسؤولين...`), 
                      3000
                    );

                    const saveTasks = Object.entries(customersByAssignee).map(
                      ([assignee, customers]) => async () => {
                        return saveTodaysTargetToSheets(customers, assignee, selectedRecommendationDate);
                      }
                    );

                    const results = await executeWithConcurrencyLimit(saveTasks, 3);
                    // Fix: Check for both boolean true and object with success property
                    const allSuccess = results.every(r => {
                      if (r === true) return true;
                      if (r && typeof r === 'object' && r.success === true) return true;
                      return false;
                    });

                    if (allSuccess) {
                      // #region agent log
                      fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:5950',message:'Save All Days completed successfully',data:{totalCustomers,assigneeCount},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'D'})}).catch(()=>{});
                      // #endregion
                      toast.success(
                        t(`Successfully saved ${totalCustomers} customers from ${totalDays} days!`, 
                          `تم حفظ ${totalCustomers} عميل من ${totalDays} أيام بنجاح!`), 
                        5000
                      );
                      setTimeout(() => {
                        setShowRecommendationModal(false);
                        setRecommendations(null);
                      }, 1500);
                    } else {
                      const failedCount = results.filter(r => {
                        if (r === true) return false;
                        if (r && typeof r === 'object' && r.success === true) return false;
                        return true;
                      }).length;
                      const errorDetails = results.map((r, idx) => !r ? Object.keys(customersByAssignee)[idx] : null).filter(Boolean).join(', ');
                      // #region agent log
                      fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:5965',message:'Save All Days failed',data:{failedCount,errorDetails},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'D'})}).catch(()=>{});
                      // #endregion
                      toast.error(
                        t(`${failedCount} save operation(s) failed for assignee(s): ${errorDetails}. Please try again.`, 
                          `فشل ${failedCount} من عمليات الحفظ للمسؤولين: ${errorDetails}. حاول مرة أخرى.`), 
                        7000
                      );
                    }
                  } catch (error) {
                    console.error('Error saving all recommendations:', error);
                    toast.error(t('Error saving recommendations', 'خطأ في حفظ التوصيات'), 4000);
                  } finally {
                    setRecommendationLoading(false);
                  }
                }}
                disabled={recommendationLoading}
                style={{ minWidth: '160px', flex: 1 }}
              >
                {recommendationLoading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    {t('Saving...', 'جاري الحفظ...')}
                  </>
                ) : (
                  <>
                    <i className="bi bi-save-all me-1"></i>
                    {t('Save All Days', 'حفظ جميع الأيام')}
                  </>
                )}
              </button>
            </div>
          )}
        </CModalFooter>
      </CModal>

      {/* Floating Action Button for New Customer Check-In (Mobile) */}
      {isMobile && user && (hasPermission(user.role, PERMISSIONS.GENERATE_REPORTS) || user.role === 'sales_agent') && (
        <div style={{
          position: 'fixed',
          bottom: 80,
          right: lang === 'ar' ? 'auto' : 20,
          left: lang === 'ar' ? 20 : 'auto',
          zIndex: 999,
          animation: 'slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards',
        }}>
          <style>{`
            @keyframes slideUp {
              from {
                opacity: 0;
                transform: translateY(50px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
            @keyframes pulse {
              0%, 100% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.7); }
              50% { box-shadow: 0 0 0 10px rgba(99, 102, 241, 0); }
            }
            .mobile-fab {
              width: 60px;
              height: 60px;
              border-radius: 50%;
              background: linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%);
              color: #ffffff;
              border: none;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              cursor: pointer;
              box-shadow: 0 6px 20px rgba(99, 102, 241, 0.4);
              transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
              font-size: 28px;
              -webkit-touch-callout: none;
              user-select: none;
            }
            .mobile-fab:active {
              transform: scale(0.92);
              box-shadow: 0 4px 12px rgba(99, 102, 241, 0.5);
            }
            .mobile-fab-label {
              font-size: 10px;
              font-weight: 700;
              margin-top: 2px;
              text-align: center;
              line-height: 1;
              letter-spacing: 0.2px;
            }
          `}</style>
          <button
            className="mobile-fab"
            onClick={() => {
              setManualCheckInSuccess(null);
              setManualCheckInError(null);
              handleNewCustomerCheckIn();
            }}
            title={t('New Customer Check-In', 'تسجيل عميل جديد')}
          >
            <svg
              width="32"
              height="32"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{ display: 'block' }}
              aria-hidden="true"
              focusable="false"
            >
              <circle cx="16" cy="16" r="15" fill="url(#plus-gradient)" />
              <defs>
                <linearGradient id="plus-gradient" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#7C3AED" />
                  <stop offset="1" stopColor="#6366F1" />
                </linearGradient>
              </defs>
              <g filter="url(#plus-shadow)">
                <rect x="14.25" y="8" width="3.5" height="16" rx="1.75" fill="#fff"/>
                <rect x="8" y="14.25" width="16" height="3.5" rx="1.75" fill="#fff"/>
              </g>
              <filter id="plus-shadow" x="0" y="0" width="32" height="32" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#5b21b6" floodOpacity="0.16"/>
              </filter>
            </svg>
            <span className="mobile-fab-label">{t('Check In', 'عميل جديد')}</span>
          </button>
        </div>
      )}

      {/* District & Assignee Selection Modal */}
      <CModal visible={showDistrictModal} onClose={() => {
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/ae4906a9-e39e-428e-90f0-bff310acf406',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Customers.js:5966',message:'District modal closed',data:{selectedAssignmentsCount:selectedAssignments.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
        // #endregion
        setShowDistrictModal(false);
      }} size="lg">
        <div className="modern-modal-header">
          <strong>{t('Select Districts & Assignees', 'اختر المناطق والموظفين')}</strong>
        </div>
        <div className="modern-modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
          {districtAssigneeGroups?.success ? (
            <div style={{ display: 'grid', gap: '20px' }}>
              {districtAssigneeGroups.districts?.map((districtGroup) => (
                <div key={districtGroup.district} style={{
                  border: '1px solid #e0e0e0',
                  borderRadius: '8px',
                  padding: '15px',
                  backgroundColor: '#fafafa'
                }}>
                  <div style={{ 
                    fontSize: '1.1em', 
                    fontWeight: 'bold', 
                    marginBottom: '12px',
                    color: '#6366f1',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span>📍 {districtGroup.district}</span>
                    <span style={{ fontSize: '0.85em', color: '#999' }}>
                      {districtGroup.totalCustomers} عميل
                    </span>
                  </div>
                  
                  {districtGroup.assignees?.map((assigneeGroup) => (
                    <div key={`${districtGroup.district}-${assigneeGroup.name}`} style={{
                      marginLeft: '15px',
                      marginTop: '12px',
                      paddingLeft: '12px',
                      borderLeft: '3px solid #e0e0e0'
                    }}>
                      <div style={{ 
                        fontSize: '0.95em', 
                        fontWeight: '600',
                        marginBottom: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}>
                        <span>👤</span>
                        <span>{assigneeGroup.name}</span>
                        <span style={{ color: '#999', fontSize: '0.85em' }}>
                          ({assigneeGroup.totalCustomers})
                        </span>
                      </div>
                      
                      <div style={{ display: 'grid', gap: '8px' }}>
                        {assigneeGroup.clusters?.map((cluster) => (
                          <div
                            key={cluster.id}
                            onClick={() => {
                              const isSelected = selectedAssignments.find(sa => sa.clusterId === cluster.id);
                              if (isSelected) {
                                setSelectedAssignments(selectedAssignments.filter(sa => sa.clusterId !== cluster.id));
                              } else {
                                setSelectedAssignments([
                                  ...selectedAssignments,
                                  {
                                    district: districtGroup.district,
                                    assignee: assigneeGroup.name,
                                    clusterId: cluster.id
                                  }
                                ]);
                              }
                            }}
                            style={{
                              padding: '10px 12px',
                              borderRadius: '6px',
                              border: '2px solid ' + (selectedAssignments.find(sa => sa.clusterId === cluster.id) ? '#6366f1' : '#e0e0e0'),
                              backgroundColor: selectedAssignments.find(sa => sa.clusterId === cluster.id) ? 'rgba(99, 102, 241, 0.1)' : '#fff',
                              cursor: 'pointer',
                              transition: 'all 0.2s',
                              fontSize: '0.85em'
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div>
                                <span style={{ fontWeight: '600' }}>Group {cluster.index}</span>
                                <span style={{ color: '#999', marginLeft: '8px' }}>
                                  {cluster.count} عملاء
                                </span>
                              </div>
                              <div style={{ textAlign: 'right', fontSize: '0.8em', color: '#666' }}>
                                <div>📍 {cluster.zones?.length || 0} zones</div>
                                <div>🚗 {(cluster.distance / 1000).toFixed(1)} km</div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#999' }}>
              <p>{t('No districts found', 'لم يتم العثور على مناطق')}</p>
            </div>
          )}
        </div>
        <div className="modern-modal-footer">
          <button 
            className="modern-btn modern-btn-secondary" 
            onClick={() => setShowDistrictModal(false)}
          >
            {t('Cancel', 'إلغاء')}
          </button>
          <button 
            className="modern-btn modern-btn-primary"
            onClick={confirmDistrictSelection}
            disabled={selectedAssignments.length === 0 || recommendationLoading}
          >
            {recommendationLoading ? t('Processing...', 'جاري المعالجة...') : t('Confirm Selection', 'تأكيد الاختيار')}
          </button>
        </div>
      </CModal>

      {/* Removed duplicate confirmation modal - everything integrated into main recommendation modal */}

      {/* Customer Info Modal */}
      <React.Suspense fallback={null}>
        {/* Debug: Log what is passed to CustomerInfoModal */}
        {(() => {
          if (showCustomerInfoModal) {
            // eslint-disable-next-line no-console
            console.log('[Customers.js] Full customer object:', selectedCustomerForInfo);
            // eslint-disable-next-line no-console
            console.log('[Customers.js] Customer_Info value:', selectedCustomerForInfo?.Customer_Info);
            // eslint-disable-next-line no-console
            console.log('[Customers.js] Customer_Info type:', typeof selectedCustomerForInfo?.Customer_Info);
            // eslint-disable-next-line no-console
            console.log('[Customers.js] Customer_Info length:', selectedCustomerForInfo?.Customer_Info?.length);
          }
          return null;
        })()}
        <CustomerInfoModal
          visible={showCustomerInfoModal}
          onClose={() => {
            setShowCustomerInfoModal(false);
            setSelectedCustomerForInfo(null);
          }}
          customer={selectedCustomerForInfo}
          customerInfo={selectedCustomerForInfo?.Customer_Info}
          lang={lang}
        />
      </React.Suspense>
    </div>
  )
}
export default CustomersModern


