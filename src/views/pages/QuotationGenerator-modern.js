import React, { useEffect, useState } from 'react';
// ...existing code...
import { logAudit } from '../../utils/audit';
import html2pdf from 'html2pdf.js';
import googleSheets from '../dashboard/googleSheets';
import BundleRecommendations from '../../components/BundleRecommendations';
import IntelligentBundleFlow from '../../components/IntelligentBundleFlow';
import { useMultipleUrlNavigation } from '../../hooks/useUrlNavigation';
import {
  CCard,
  CCardBody,
  CCardHeader,
  CRow,
  CCol,
  CFormInput,
  CButton,
  CAlert,
  CBadge,
  CCloseButton
} from '@coreui/react';
import logo from '../pages/image.png';
import { useAuth } from '../../context/AuthContext'; // adjust path if needed
import '../../styles/modern-page.css'; // Modern styling

const ALLOWED_ROLES = ['admin', 'supervisor', 'manager', 'sales_agent'];
// , 'supervisor', 'manager', 'sales_agent'

const QuotationGeneratorModern = () => {
  const { user } = useAuth();

  // --- Language state and helper ---
  const [lang, setLang] = React.useState(() => localStorage.getItem('lang') || 'ar');
  const t = (en, ar) => lang === 'ar' ? ar : en;
  const handleLangSwitch = (newLang) => {
    if (newLang !== lang) {
      localStorage.setItem('lang', newLang);
      setLang(newLang);
    }
  };

  if (!user || !ALLOWED_ROLES.includes(user.role)) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: '#d32f2f', fontWeight: 700 }}>
        {t('You do not have permission to access this page.', 'ليس لديك صلاحية الوصول لهذه الصفحة.')}
      </div>
    );
  }

  const [companies, setCompanies] = useState([]);
  const [products, setProducts] = useState([]);
  const [companyLogos, setCompanyLogos] = useState({});
  const [customerData, setCustomerData] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [loadingPDF, setLoadingPDF] = useState(false);
  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [searchCompany, setSearchCompany] = useState('');
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [quantities, setQuantities] = useState({});
  
  // Use URL-based navigation for step and flowType
  const { step: stepStr, setStep: setStepStr, flow, setFlow } = useMultipleUrlNavigation([
    { name: 'step', defaultValue: 0 },
    { name: 'flow', defaultValue: null }
  ]);
  
  // Convert step to number since comparisons expect numbers
  const step = parseInt(stepStr, 10) || 0;
  const setStep = (newStep) => setStepStr(newStep);
  
  // Map flow to flowType for backward compatibility
  const flowType = flow;
  const setFlowType = (newFlow) => setFlow(newFlow);
  const [showAlert, setShowAlert] = useState(false);
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [salesName, setSalesName] = useState('');
  const [salesPhone, setSalesPhone] = useState('');
  const [includeGrandTotal, setIncludeGrandTotal] = useState(true);
  // Extra discount state
  const [enableExtraDiscount, setEnableExtraDiscount] = useState(false);
  const [extraDiscountPercent, setExtraDiscountPercent] = useState(0);
  // Bundle recommendations state
  const [showBundleRecommendations, setShowBundleRecommendations] = useState(false);
  const [bundleSuccessMessage, setBundleSuccessMessage] = useState('');
  // Fixed value order generator state

  useEffect(() => {
    setLoadingData(true);
    googleSheets.getSheetData(null, 'List').then((data) => {
      const companiesSet = new Set();
      const productsArr = [];
      const companyLogosFromSheet = {};
      
      data.forEach((row) => {
        if (row.company) companiesSet.add(row.company);
        if (row.product) productsArr.push(row);
        
        // Collect company logo data from sheet columns
        if (row.company_id_logo && row.company_name_logo && row['Company Logo']) {
          companyLogosFromSheet[row.company_name_logo] = row['Company Logo'];
        }
      });
      
      setCompanies(Array.from(companiesSet));
      setProducts(productsArr);
      
      // Merge sheet logos with hardcoded ones (sheet takes priority)
      const mergedLogos = { ...defaultCompanyLogos, ...companyLogosFromSheet };
      setCompanyLogos(mergedLogos);
      setLoadingData(false);
    });

    // Fetch customer data from 'Current Active Customers' sheet (same as Customers.js)
    googleSheets.getSheetData(null, 'Current Active Customers').then((data) => {
      console.log('Raw customer data:', data); // Debug log
      if (data && data.length > 0) {
        // Map the data using the correct column names from Current Active Customers sheet
        const mappedCustomerData = data
          .filter((row) => row && row['Customer Name'] && row['Class'])
          .map(row => ({
            CustomerName: row['Customer Name'] || '',
            CustomerID: row['CustomerID'] || '',
            Class: row['Class'] || '',
            District: row['District'] || '',
            Phone_Number: row['Phone Number'] || '',
            City: row['City'] || '',
            Customer_Location: row['Customer Location'] || '',
            Assignee: row['Assignee'] || '',
            Target: row['Target'] || '',
            Not_Nazeel: row['Not Nazeel'] || '',
            BuildingType: row['BuildingType'] || '',
            CompanyAddress: row['CompanyAddress'] || '',
            Customer_Type: row['Customer Type'] || '',
            // For intelligent bundles, we'll use default values since occupancy data is not in this sheet
            AVG_Occupency: 50, // Default 50% occupancy
            AVG_Apart_Count: 50, // Default 50 apartments
            AVG_Rate: 200, // Default 200 SAR rate
          }))
          .filter(customer => customer.CustomerName && customer.Class);
        
        console.log('Mapped customer data:', mappedCustomerData); // Debug log
        setCustomerData(mappedCustomerData);
      } else {
        console.log('No customer data found or empty array');
        setCustomerData([]);
      }
    }).catch((error) => {
      console.error('Error fetching customer data:', error);
      setCustomerData([]);
    });
  }, []);

  // Company logos mapping (fallback)
  const defaultCompanyLogos = {
   'نطاق الجودة - Quality Zone'	: 'https://dhyafatech-uat.nazeel.net/images/logos/10/Vertical-Logo-19-768x767.png',
    'HFCDA': 'https://marketplace.dhyafatech.com/images/logos/8/hfcda_1.jpeg',
    'Saudi Paper': 'https://marketplace.dhyafatech.com/images/logos/8/saudi_paper_1.jpeg',
    'Ava Waters': 'https://marketplace.dhyafatech.com/images/logos/8/ava_waters_1.jpeg',
    'PBIC': 'https://marketplace.dhyafatech.com/images/logos/8/pbic_1.jpeg',
    'شركة الأصول العربية للتعبئة و التغليف': 'https://marketplace.dhyafatech.com/images/logos/10/logo-whats.jpeg',
    'Imran - عمران': 'https://marketplace.dhyafatech.com/images/logos/10/download.jpg',
    'Anttej-أنتج للمنتجات الورقية': 'https://marketplace.dhyafatech.com/images/logos/10/Logo.png',
    'Bed Boss': 'https://marketplace.dhyafatech.com/images/logos/10/image.png',
    'Keanu - كيانو': 'https://marketplace.dhyafatech.com/images/logos/10/keanu.jpg',
    'Dhyafatech': 'https://marketplace.dhyafatech.com/images/logos/10/dhyafatech-logo_648q-fo.png',
  };

  // Step 1: Company selection with search
  const filteredCompanies = companies.filter((c) =>
    c.toLowerCase().includes(searchCompany.toLowerCase())
  );

  // Step 2: Product selection with tag-style chips and inline quantity
  const handleProductAdd = (product) => {
    if (!selectedProducts.includes(product.product)) {
      setSelectedProducts([...selectedProducts, product.product]);
      setQuantities({ ...quantities, [product.product]: 1 });
    }
  };

  // Select All products for selected companies
  const handleSelectAllProducts = () => {
    const allProducts = products.filter(p => selectedCompanies.includes(p.company));
    const allProductNames = allProducts.map(p => p.product);
    const allSelected = allProductNames.every(p => selectedProducts.includes(p));
    if (allSelected) {
      // Deselect all
      setSelectedProducts(selectedProducts.filter(p => !allProductNames.includes(p)));
    } else {
      // Select all
      setSelectedProducts(Array.from(new Set([...selectedProducts, ...allProductNames])));
      const newQuantities = { ...quantities };
      allProducts.forEach(p => {
        if (!newQuantities[p.product]) newQuantities[p.product] = 1;
      });
      setQuantities(newQuantities);
    }
  };
  const handleProductRemove = (productName) => {
    setSelectedProducts(selectedProducts.filter((p) => p !== productName));
    const newQuantities = { ...quantities };
    delete newQuantities[productName];
    setQuantities(newQuantities);
  };
  const handleQuantityChange = (productName, value) => {
    setQuantities({ ...quantities, [productName]: value });
  };

  // Handle bundle application
  const handleApplyBundle = (bundleResult) => {
    setSelectedProducts(bundleResult.selectedProducts);
    setQuantities(bundleResult.quantities);
    setShowAlert(false);
    
    // Pre-fill some default values for better UX
    if (!buyerName) setBuyerName('Customer Name');
    if (!salesName) setSalesName('Sales Representative');
    
    // Show success message
    setBundleSuccessMessage(t('Bundle applied successfully!', 'تم تطبيق الحزمة بنجاح!'));
    setTimeout(() => setBundleSuccessMessage(''), 3000);
  };


  // Step 3: Review & Generate
  const selectedProductDetails = products.filter((p) => selectedProducts.includes(p.product));
  const total = selectedProductDetails.reduce(
    (sum, p) => sum + (parseFloat(p.price || 0) * (parseInt(quantities[p.product]) || 0)),
    0
  );

  const handleNext = () => {
    // Only validate for regular flow
    if (flowType === 'regular') {
      if (step === 1 && (!selectedCompanies || selectedCompanies.length === 0)) {
        setShowAlert(true);
        return;
      }
      if (step === 2 && selectedProducts.length === 0) {
        setShowAlert(true);
        return;
      }
    }
    // For bundle flow, only validate if products are selected
    if (flowType === 'bundle' && step === 1 && selectedProducts.length === 0) {
      setShowAlert(true);
      return;
    }
    setShowAlert(false);
    setStep(step + 1);
  };
  const handleBack = () => {
    if (step === 1) {
      // If in step 1 of any flow, go back to flow selection (step 0)
      setStep(0);
      setFlowType(null);
    } else {
      setStep(step - 1);
    }
  };


  const handlePrint = () => {
    // For regular flow, check companies and products
    if (flowType === 'regular' && (!selectedCompanies || selectedCompanies.length === 0 || selectedProducts.length === 0)) {
      setShowAlert(true);
      return;
    }
    // For bundle and GMV flows, only check products
    if ((flowType === 'bundle' || flowType === 'gmv') && selectedProducts.length === 0) {
      setShowAlert(true);
      return;
    }
    // Check required fields for all flows
    if (!buyerName.trim() || !buyerPhone.trim() || !salesName.trim() || !salesPhone.trim()) {
      setShowAlert(true);
      return;
    }
    setShowAlert(false);
    window.print();
  };


  // Helper: Upload PDF to Google Apps Script
  async function uploadQuotationPDF({ pdfBlob, user, userEmail, customer, phone, filename }) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async function() {
        const base64 = reader.result.split(',')[1];
        const form = new FormData();
        form.append('action', 'uploadQuotationPDF');
        form.append('user', user);
        form.append('userEmail', userEmail);
        form.append('customer', customer);
        form.append('phone', phone);
        form.append('filename', filename);
        form.append('fileBase64', base64);
        try {
          const response = await fetch('https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec', {
            method: 'POST',
            mode: 'cors',
            headers: {
              'Accept': 'application/json',
            },
            body: form
          });
          const result = await response.json();
          resolve(result);
        } catch (err) {
          reject(err);
        }
      };
      reader.readAsDataURL(pdfBlob);
    });
  }

  const handleDownloadPDF = () => {
  // Download PDF with no prices or totals
    // For regular flow, check companies and products
    if (flowType === 'regular' && (!selectedCompanies.length || !selectedProducts.length)) {
      setShowAlert(true);
      return;
    }
    // For bundle flow, only check products
    if (flowType === 'bundle' && !selectedProducts.length) {
      setShowAlert(true);
      return;
    }
    // Check required fields for all flows
    if (!buyerName.trim() || !buyerPhone.trim() || !salesName.trim() || !salesPhone.trim()) {
      setShowAlert(true);
      return;
    }
    setShowAlert(false);
    setLoadingPDF(true);

  setTimeout(() => {
      const preview = document.getElementById('quotation-preview');
      if (!preview) { 
        console.error('❌ Preview element not found!');
        setLoadingPDF(false); 
        return; 
      }
      
      // DEBUG: Check what's actually in the preview element
      console.log('🔍 DEBUGGING PREVIEW CONTENT:');
      console.log('Preview element found:', !!preview);
      console.log('Preview innerHTML length:', preview.innerHTML.length);
      console.log('Preview text content length:', preview.textContent.length);
      console.log('Preview has visible content:', preview.offsetHeight > 0 && preview.offsetWidth > 0);
      console.log('Preview dimensions:', {
        width: preview.offsetWidth,
        height: preview.offsetHeight,
        scrollHeight: preview.scrollHeight
      });
      
      // Check for specific content elements
      const hasTable = preview.querySelector('table');
      const hasHeader = preview.querySelector('.quotation-header, h2, h3');
      const hasProducts = preview.querySelectorAll('tr').length;
      console.log('Content check:', {
        hasTable: !!hasTable,
        hasHeader: !!hasHeader,
        tableRows: hasProducts,
        tableCells: preview.querySelectorAll('td').length
      });
      
      // Log a sample of the actual HTML content
      console.log('Sample HTML content (first 500 chars):', preview.innerHTML.substring(0, 500));
      console.log('Sample text content (first 200 chars):', preview.textContent.substring(0, 200));
      
      // DEBUG: Check selected products data
      console.log('🔍 DEBUGGING SELECTED PRODUCTS DATA:');
      console.log('Selected products count:', selectedProducts.length);
      console.log('Selected products:', selectedProducts);
      console.log('Selected product details count:', selectedProductDetails.length);
      console.log('Selected product details:', selectedProductDetails);
      console.log('Quantities:', quantities);
      
      // DEBUG: Check if content is visible
      const computedStyle = window.getComputedStyle(preview);
      console.log('🔍 DEBUGGING VISIBILITY:');
      console.log('Display:', computedStyle.display);
      console.log('Visibility:', computedStyle.visibility);
      console.log('Opacity:', computedStyle.opacity);
      console.log('Position:', computedStyle.position);
      console.log('Z-index:', computedStyle.zIndex);
      
      // Check if any child elements are hidden
      const hiddenElements = preview.querySelectorAll('[style*="display: none"], [style*="visibility: hidden"]');
      console.log('Hidden child elements:', hiddenElements.length);
      if (hiddenElements.length > 0) {
        console.log('Hidden elements:', Array.from(hiddenElements).map(el => el.tagName + ' ' + el.className));
      }

      // Hide elements not needed in PDF
      const actions = preview.querySelectorAll('.no-pdf, .no-pdf *');
      const prevDisplays = [];
      actions.forEach(el => {
        prevDisplays.push(el.style.display);
        el.style.display = 'none';
      });

      const inputs = preview.querySelectorAll('input.print-hide');
      const spans = preview.querySelectorAll('span.print-value');
      inputs.forEach(input => input.style.display = 'none');
      spans.forEach(span => span.style.display = 'block');


      // Set preview and table to fixed width for PDF (1100px)
      const oldPreviewWidth = preview.style.width;
      const oldPreviewMinWidth = preview.style.minWidth;
      const oldPreviewMaxWidth = preview.style.maxWidth;
      preview.style.width = '1100px';
      preview.style.minWidth = '1100px';
      preview.style.maxWidth = '1100px';

      const table = preview.querySelector('table');
      let oldTableLayout = null;
      if (table) {
        oldTableLayout = table.style.tableLayout;
        table.style.tableLayout = 'fixed';
        // Set explicit widths for columns
        const ths = table.querySelectorAll('th');
        if (ths.length === 8) {
          ths[0].style.width = '50px';
          ths[1].style.width = '320px';
          ths[2].style.width = '80px';
          ths[3].style.width = '110px';
          ths[4].style.width = '110px';
          ths[5].style.width = '110px';
          ths[6].style.width = '85px';
          ths[7].style.width = '110px';
        }
      }

      // Remove overflow for PDF
      const tableWrapper = preview.querySelector('.table-responsive');
      let oldOverflow = null;
      if (tableWrapper) {
        oldOverflow = tableWrapper.style.overflowX;
        tableWrapper.style.overflowX = 'visible';
      }

      // Use standard A4 size for PDF and let html2pdf paginate
      const padding = 0;
      const contentWidth = 1100;
      // No custom contentHeight, let html2pdf/jsPDF handle page breaks

      // PDF filename: customer name + date
      const dateStr = new Date().toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-EG').replace(/\//g, '-');
      const safeName = buyerName.trim().replace(/[^\w\d\u0600-\u06FF\s-]/g, '').replace(/\s+/g, '_');
      const filename = `${safeName || 'quotation'}_${dateStr}.pdf`;



      const opt = {
        margin: [padding, padding, padding, padding],
        filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          scrollY: 0,
          windowWidth: contentWidth
        },
        jsPDF: {
          unit: 'px',
          format: [contentWidth, 1500], // 1500px tall per page (about A4 at 96dpi)
          orientation: 'portrait'
        },
        pagebreak: { mode: 'auto' }
      };

      console.log('🔍 DEBUGGING HTML2PDF CONFIG:');
      console.log('Options:', JSON.stringify(opt, null, 2));
      console.log('Preview element before html2pdf:', {
        innerHTML: preview.innerHTML.length,
        textContent: preview.textContent.length,
        offsetWidth: preview.offsetWidth,
        offsetHeight: preview.offsetHeight
      });
      
      html2pdf().set(opt).from(preview).outputPdf('blob').then(async (pdfBlob) => {
        console.log('PDF blob size:', pdfBlob.size, 'bytes');
        console.log('PDF blob type:', pdfBlob.type);
        
        if (pdfBlob.size === 0) {
          console.error('❌ Generated PDF is empty!');
          setLoadingPDF(false);
          return;
        }
        
        // Additional blob validation
        if (pdfBlob.type !== 'application/pdf') {
          console.warn('⚠️ PDF blob type is not application/pdf:', pdfBlob.type);
        }
        
        // Upload to Google Drive & log audit
        let pdfDriveUrl = '';
        try {
          const result = await uploadQuotationPDF({
            pdfBlob,
            user: user?.name || user?.email || '',
            userEmail: user?.email || '',
            customer: buyerName,
            phone: buyerPhone,
            filename
          });
          pdfDriveUrl = result.pdfUrl || '';
        } catch (err) {
          // Optionally handle upload error
        }
        // --- AUDIT LOGGING ---
        try {
          // Compose details for UI and sheet
          const vendors = selectedCompanies.join(', ');
          const details = `Customer: Total: ${total} | Vendors: ${vendors}`;
          // Log locally for UI
          logAudit({
            username: user?.email || user?.name || 'Unknown',
            action: 'Generated Quotation',
            details
          });
          // Also send to Google Apps Script for audit sheet
          fetch('https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec' +
            '?action=addQuotationAudit'
            + '&date=' + encodeURIComponent(new Date().toISOString())
            + '&user=' + encodeURIComponent(user?.name || user?.email || '')
            + '&userEmail=' + encodeURIComponent(user?.email || '')
            + '&actionName=Generated%20Quotation'
            + '&customer=' + encodeURIComponent(buyerName)
            + '&phone=' + encodeURIComponent(buyerPhone)
            + '&pdfName=' + encodeURIComponent(filename)
            + '&pdfUrl=' + encodeURIComponent(pdfDriveUrl)
              + '&details=' + encodeURIComponent(details),
            { 
              method: 'GET',
              mode: 'cors',
              headers: {
                'Accept': 'application/json',
              }
            }
          );
        } catch (e) {
          // Optionally handle logging error
        }
        // Download the PDF for the user using the already generated blob
        console.log('Saving PDF file:', filename);
        console.log('Using blob for download - size:', pdfBlob.size, 'type:', pdfBlob.type);
        try {
          // Create a download link using the blob
          const url = URL.createObjectURL(pdfBlob);
          console.log('Created blob URL:', url);
          
          const link = document.createElement('a');
          link.href = url;
          link.download = filename;
          link.style.display = 'none';
          
          // Add to DOM, click, and remove
          document.body.appendChild(link);
          console.log('Triggering download...');
          link.click();
          document.body.removeChild(link);
          
          // Clean up the blob URL
          URL.revokeObjectURL(url);
          console.log('Blob URL revoked');
          
          console.log('PDF saved successfully');
        } catch (downloadError) {
          console.error('❌ Error downloading PDF:', downloadError);
          // Fallback to alternative download method
          console.log('Attempting alternative download method...');
          try {
            // Alternative method using FileReader and data URL
            const reader = new FileReader();
            reader.onload = function() {
              const dataUrl = reader.result;
              const link = document.createElement('a');
              link.href = dataUrl;
              link.download = filename;
              link.style.display = 'none';
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              console.log('PDF saved successfully (alternative method)');
            };
            reader.readAsDataURL(pdfBlob);
          } catch (alternativeError) {
            console.error('❌ Alternative download failed:', alternativeError);
            // Final fallback to html2pdf save method
            console.log('Attempting final fallback with html2pdf...');
            html2pdf().set(opt).from(preview).save(filename).then(() => {
              console.log('PDF saved successfully (final fallback)');
            }).catch((fallbackError) => {
              console.error('❌ All download methods failed:', fallbackError);
            });
          }
        }
        
        // Restore preview/table widths and layout
        preview.style.width = oldPreviewWidth || '';
        preview.style.minWidth = oldPreviewMinWidth || '';
        preview.style.maxWidth = oldPreviewMaxWidth || '';
        if (table) {
          table.style.tableLayout = oldTableLayout || '';
          const ths = table.querySelectorAll('th');
          ths.forEach(th => th.style.width = '');
        }
        if (tableWrapper) tableWrapper.style.overflowX = oldOverflow;
        actions.forEach((el, i) => el.style.display = prevDisplays[i]);
        inputs.forEach(input => input.style.display = '');
        spans.forEach(span => span.style.display = '');
        setLoadingPDF(false);
      });
    }, 500); // Increased timeout to ensure content is fully rendered
  };
  const handleDownloadPDFNoPrices = () => {
      // Hide the Sales Specialist section
    // For regular flow, check companies and products
    if (flowType === 'regular' && (!selectedCompanies.length || !selectedProducts.length)) {
      setShowAlert(true);
      return;
    }
    // For bundle flow, only check products
    if (flowType === 'bundle' && !selectedProducts.length) {
      setShowAlert(true);
      return;
    }
    // Check required fields for all flows
    if (!buyerName.trim() || !buyerPhone.trim() || !salesName.trim() || !salesPhone.trim()) {
      setShowAlert(true);
      return;
    }
    setShowAlert(false);
    setLoadingPDF(true);

    setTimeout(() => {
      const preview = document.getElementById('quotation-preview');
      if (!preview) { 
        console.error('❌ Preview element not found (no prices)!');
        setLoadingPDF(false); 
        return; 
      }
      
      // DEBUG: Check what's actually in the preview element
      console.log('🔍 DEBUGGING PREVIEW CONTENT (NO PRICES):');
      console.log('Preview element found:', !!preview);
      console.log('Preview innerHTML length:', preview.innerHTML.length);
      console.log('Preview text content length:', preview.textContent.length);
      console.log('Preview has visible content:', preview.offsetHeight > 0 && preview.offsetWidth > 0);
      console.log('Preview dimensions:', {
        width: preview.offsetWidth,
        height: preview.offsetHeight,
        scrollHeight: preview.scrollHeight
      });
      
      // Check for specific content elements
      const hasTable = preview.querySelector('table');
      const hasHeader = preview.querySelector('.quotation-header, h2, h3');
      const hasProducts = preview.querySelectorAll('tr').length;
      console.log('Content check:', {
        hasTable: !!hasTable,
        hasHeader: !!hasHeader,
        tableRows: hasProducts,
        tableCells: preview.querySelectorAll('td').length
      });
      
      // Log a sample of the actual HTML content
      console.log('Sample HTML content (first 500 chars):', preview.innerHTML.substring(0, 500));
      console.log('Sample text content (first 200 chars):', preview.textContent.substring(0, 200));

      // --- Hide .no-pdf elements (buttons, etc), not info-card or info-cards-row ---
      const actions = preview.querySelectorAll('.no-pdf, .no-pdf *');
      const prevDisplays = [];
      actions.forEach(el => {
        prevDisplays.push(el.style.display);
        el.style.display = 'none';
      });
      // Only swap input/print-value inside .info-card (seller/buyer)
      const infoCards = preview.querySelectorAll('.info-card');
      const infoInputs = [];
      const infoSpans = [];
      infoCards.forEach(card => {
        card.querySelectorAll('input').forEach(input => {
          infoInputs.push(input);
          input.style.display = 'none';
        });
        card.querySelectorAll('span.print-value').forEach(span => {
          infoSpans.push(span);
          span.style.display = 'block';
        });
      });

      // --- Hide price, discount, and total columns/rows ---
      const ths = preview.querySelectorAll('th');
      // Indices: 3=Original Price, 4=Price After Discount, 5=Discount %, 7=Total
      const hideIndices = [3,4,5,7];
      const prevThDisplay = [];
      ths.forEach((th, idx) => {
        if (hideIndices.includes(idx)) {
          prevThDisplay[idx] = th.style.display;
          th.style.display = 'none';
        }
      });
      // Hide table body cells
      const trs = preview.querySelectorAll('tbody tr');
      trs.forEach(tr => {
        const tds = tr.querySelectorAll('td');
        hideIndices.forEach(i => {
          if (tds[i]) {
            tds[i].style.display = 'none';
          }
        });
      });
      // Hide totals section
      const totalsBox = preview.querySelector('.totals-box');
      let prevTotalsBoxDisplay = null;
      if (totalsBox) {
        prevTotalsBoxDisplay = totalsBox.style.display;
        totalsBox.style.display = 'none';
      }
      const salesSection = preview.querySelector('.signature-section');
      let prevSalesSectionDisplay = null;
      if (salesSection) {
        prevSalesSectionDisplay = salesSection.style.display;
        salesSection.style.display = 'none';
      }
      // Hide VAT warning if present
      const vatWarn = Array.from(preview.querySelectorAll('div')).find(div => div.textContent && div.textContent.includes('VAT'));
      let prevVatWarnDisplay = null;
      if (vatWarn) {
        prevVatWarnDisplay = vatWarn.style.display;
        vatWarn.style.display = 'none';
      }
      // Remove 'Quotation is valid...' text
      const validText = Array.from(preview.querySelectorAll('div')).find(div => div.textContent && div.textContent.includes('Quotation is valid'));
      let prevValidTextDisplay = null;
      if (validText) {
        prevValidTextDisplay = validText.style.display;
        validText.style.display = 'none';
      }

      // Set preview and table to fixed width for PDF (1100px)
      const oldPreviewWidth = preview.style.width;
      const oldPreviewMinWidth = preview.style.minWidth;
      const oldPreviewMaxWidth = preview.style.maxWidth;
      preview.style.width = '1100px';
      preview.style.minWidth = '1100px';
      preview.style.maxWidth = '1100px';

      const table = preview.querySelector('table');
      let oldTableLayout = null;
      if (table) {
        oldTableLayout = table.style.tableLayout;
        table.style.tableLayout = 'fixed';
      }
      const tableWrapper = preview.querySelector('.table-responsive');
      let oldOverflow = null;
      if (tableWrapper) {
        oldOverflow = tableWrapper.style.overflowX;
        tableWrapper.style.overflowX = 'visible';
      }

      // PDF filename: customer name + date + no-prices
      const dateStr = new Date().toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-EG').replace(/\//g, '-');
      const safeName = buyerName.trim().replace(/[^\w\d\u0600-\u06FF\s-]/g, '').replace(/\s+/g, '_');
      const filename = `${safeName || 'quotation'}_${dateStr}.pdf`;

      const opt = {
        margin: [0, 0, 0, 0],
        filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          scrollY: 0,
          windowWidth: 1100
        },
        jsPDF: {
          unit: 'px',
          format: [1100, 1500],
          orientation: 'portrait'
        },
        pagebreak: { mode: 'auto' }
      };

      // Generate PDF blob first, then download
      html2pdf().set(opt).from(preview).outputPdf('blob').then((pdfBlob) => {
        console.log('PDF blob size:', pdfBlob.size, 'bytes');
        console.log('PDF blob type:', pdfBlob.type);
        
        if (pdfBlob.size === 0) {
          console.error('❌ Generated PDF is empty!');
          setLoadingPDF(false);
          return;
        }
        
        // Download the PDF using the blob
        console.log('Saving PDF file (no prices):', filename);
        try {
          // Create a download link using the blob
          const url = URL.createObjectURL(pdfBlob);
          const link = document.createElement('a');
          link.href = url;
          link.download = filename;
          link.style.display = 'none';
          
          // Add to DOM, click, and remove
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          
          // Clean up the blob URL
          URL.revokeObjectURL(url);
          
          console.log('PDF saved successfully (no prices)');
        } catch (downloadError) {
          console.error('❌ Error downloading PDF (no prices):', downloadError);
          // Fallback to alternative download method
          try {
            const reader = new FileReader();
            reader.onload = function() {
              const dataUrl = reader.result;
              const link = document.createElement('a');
              link.href = dataUrl;
              link.download = filename;
              link.style.display = 'none';
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              console.log('PDF saved successfully (alternative method)');
            };
            reader.readAsDataURL(pdfBlob);
          } catch (alternativeError) {
            console.error('❌ Alternative download failed:', alternativeError);
            // Final fallback to html2pdf save method
            html2pdf().set(opt).from(preview).save(filename).then(() => {
              console.log('PDF saved successfully (final fallback)');
            }).catch((fallbackError) => {
              console.error('❌ All download methods failed:', fallbackError);
            });
          }
        }
        
        // Restore hidden columns/rows and .no-pdf elements
        ths.forEach((th, idx) => {
          if (hideIndices.includes(idx)) {
            th.style.display = prevThDisplay[idx] || '';
          }
        });
        trs.forEach(tr => {
          const tds = tr.querySelectorAll('td');
          hideIndices.forEach(i => {
            if (tds[i]) tds[i].style.display = '';
          });
        });
        if (totalsBox) totalsBox.style.display = prevTotalsBoxDisplay || '';
        if (vatWarn) vatWarn.style.display = prevVatWarnDisplay || '';
        if (validText) validText.style.display = prevValidTextDisplay || '';
        preview.style.width = oldPreviewWidth || '';
        preview.style.minWidth = oldPreviewMinWidth || '';
        preview.style.maxWidth = oldPreviewMaxWidth || '';
        if (table) table.style.tableLayout = oldTableLayout || '';
        if (tableWrapper) tableWrapper.style.overflowX = oldOverflow;
        // Restore Sales Specialist section
        if (salesSection) salesSection.style.display = prevSalesSectionDisplay || '';
        // Restore .no-pdf elements and print-value/input swap only in .info-card
        actions.forEach((el, i) => el.style.display = prevDisplays[i]);
        infoInputs.forEach(input => input.style.display = '');
        infoSpans.forEach(span => span.style.display = '');
        setLoadingPDF(false);
      }).catch((error) => {
        console.error('❌ Error generating PDF blob (no prices):', error);
        setLoadingPDF(false);
      });
    }, 500); // Increased timeout to ensure content is fully rendered
  };

return (
  <>
    {/* Global PDF loading spinner overlay */}
    {loadingPDF && (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        background: 'rgba(255,255,255,0.7)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'opacity 0.2s',
      }}>
        <div className="spinner-border text-primary" role="status" style={{ width: 64, height: 64 }}>
          <span className="visually-hidden">Loading...</span>
        </div>
        <div style={{ marginTop: 18, color: '#634e9b', fontWeight: 700, fontSize: 20 }}>{t('Preparing PDF...', 'جاري تجهيز ملف PDF...')}</div>
      </div>
    )}
    {/* Language Switcher */}
    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
      <button
        className={`btn btn-sm ${lang === 'ar' ? 'btn-primary' : 'btn-outline-primary'}`}
        style={{ marginLeft: 8, fontWeight: 600, borderRadius: 8 }}
        onClick={() => handleLangSwitch('ar')}
      >
        العربية
      </button>
      <button
        className={`btn btn-sm ${lang === 'en' ? 'btn-primary' : 'btn-outline-primary'}`}
        style={{ fontWeight: 600, borderRadius: 8 }}
        onClick={() => handleLangSwitch('en')}
      >
        English
      </button>
    </div>
<style>{`
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&family=Tajawal:wght@400;700;900&display=swap');

/* ----------- 1. تنسيقات عامة ----------- */
#quotation-preview {
  font-family: 'Cairo', 'Tajawal', Arial, sans-serif;
  border-radius: 24px;
  color: #634e9b;
  margin: 0 auto;
}

#quotation-preview .info-cards-row {
  display: flex;
  flex-direction: row;
  gap: 32px;
  justify-content: center;
  align-items: stretch;
  margin-bottom: 40px;
}

#quotation-preview .info-card {
  background: #fff;
  border-radius: 16px;
  padding: 28px;
  box-shadow: 0 2px 12px rgba(60,72,88,0.06);
  border: 1px solid #e3e6ea;
  display: flex;
  flex-direction: column;
  justify-content: center;
  flex: 1 1 0;
}

#quotation-preview .info-title {
  font-weight: 900;
  color: #634e9b;
  margin-bottom: 10px;
  font-size: 20px;
}

#quotation-preview .info-main {
  font-weight: 700;
  font-size: 17px;
}

#quotation-preview .info-secondary {
  color: #444;
  font-size: 15px;
}

#quotation-preview .info-contact {
  color: #634e9b;
  font-weight: 700;
  font-size: 15px;
}

#quotation-preview .info-meta {
  font-size: 13px;
  color: #888;
}

/* جدول المنتجات */
#quotation-preview table {
  width: 100%;
  min-width: 700px;
  max-width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(60,72,88,0.06);
  margin-bottom: 32px;
  font-size: 16px;
  table-layout: fixed;
}

#quotation-preview th,
#quotation-preview td {
  padding: 16px 10px;
  vertical-align: middle;
  white-space: normal;
}

/* محاذاة الأعمدة */
#quotation-preview th {
  text-align: center;
  font-weight: 900;
}
#quotation-preview td:nth-child(1) { text-align: right; } /* اسم المنتج */
#quotation-preview td:nth-child(n+2) { text-align: center; }

/* صفوف الجدول */
#quotation-preview thead tr {
  background: #f4f6fa;
  color: #222;
}
#quotation-preview tbody tr:nth-child(even) {
  background: #f7f9fb;
}

/* صندوق الإجمالي */
#quotation-preview .totals-box {
  max-width: 420px;
  background: #f4f6fa;
  color: #222;
  border-radius: 16px;
  padding: 28px;
  box-shadow: 0 2px 12px rgba(60,72,88,0.06);
  border: 1px solid #e3e6ea;
}
#quotation-preview .totals-box span {
  font-size: 17px;
}
#quotation-preview .final-total {
  font-weight: 900;
  font-size: 30px;
  color: #634e9b;
}
#quotation-preview .final-label {
  font-weight: 900;
  font-size: 22px;
}
@media screen {
  .print-value {
    display: none;
  }
/* ----------- 2. وضع الشاشة (Responsive) ----------- */
@media (max-width: 600px) {
  #quotation-preview {
    padding: 10px;
  }
      #quotation-preview .d-flex.justify-content-between.align-items-center.mb-5 {
    flex-direction: column !important;
    gap: 12px !important;
    text-align: center !important;
  }
  #quotation-preview .d-flex.justify-content-between.align-items-center.mb-5 > div.text-end {
    min-width: 0 !important;
    width: 100% !important;
    text-align: left !important;
  }
  #quotation-preview .info-cards-row {
    flex-direction: column;
    gap: 20px;
    align-items: stretch;
  }
  #quotation-preview .info-card {
    min-width: 0;
    max-width: 100%;
    width: 100%;
  }
  #quotation-preview table {
    font-size: 14px;
  }
  #quotation-preview th,
  #quotation-preview td {
    padding: 8px 4px;
    font-size: 14px;
    text-align: center;
  }
  #quotation-preview td:nth-child(1) { text-align: right; }
  .table-responsive {
    width: 100%;
    overflow-x: auto;
    ${'${loadingPDF ? "overflow-x: hidden !important;" : ""}'}
  }
  #quotation-preview .totals-box {
    max-width: 100%;
    padding: 16px;
  }
}

/* ----------- 3. وضع الطباعة / PDF ----------- */
@media print {
  /* Removed flex-direction override for .info-cards-row to match on-screen preview */
  .no-pdf, .no-pdf * { display: none; }
  body, html {
    background: #fff !important;
  }
  .page-break-row {
    page-break-before: always;
    break-before: always;
    border: none !important;
    background: transparent !important;
    height: 0 !important;
    min-height: 0 !important;
    max-height: 0 !important;
    visibility: hidden !important;
  }
  #quotation-preview {
    box-shadow: none !important;
    border-radius: 0 !important;
    width: 1100px !important;
    min-width: 1100px !important;
    max-width: 1100px !important;
    margin: 0 auto !important;
    padding: 0 !important;
  }
  #quotation-preview .info-card, #quotation-preview .totals-box {
    box-shadow: none !important;
    border-radius: 0 !important;
    border: 1px solid #e3e6ea !important;
  }
  #quotation-preview table {
    table-layout: fixed;
    width: 100%;
    box-shadow: none !important;
    border-radius: 0 !important;
  }
  #quotation-preview .info-main {
    display: inline !important;
  }
  #quotation-preview th,
  #quotation-preview td {
    padding: 12px 6px;
    font-size: 15px;
  }
  #quotation-preview th:nth-child(1), #quotation-preview td:nth-child(1) { width: 22%; }
  #quotation-preview th:nth-child(2), #quotation-preview td:nth-child(2) { width: 10%; }
  #quotation-preview th:nth-child(3), #quotation-preview td:nth-child(3) { width: 13%; }
  #quotation-preview th:nth-child(4), #quotation-preview td:nth-child(4) { width: 13%; }
  #quotation-preview th:nth-child(5), #quotation-preview td:nth-child(5) { width: 13%; }
  #quotation-preview th:nth-child(6), #quotation-preview td:nth-child(6) { width: 8%; }
  #quotation-preview th:nth-child(7), #quotation-preview td:nth-child(7) { width: 13%; }
}
`}</style>
        <CRow className="justify-content-center mt-4">
        <CCol md={12} style={{ maxWidth: 1200, margin: '0 auto' }}>
            <div className="shadow-lg border-0 modern-card">
            <div className="modern-card"Body style={{ maxWidth: 1200, width: '100%', margin: '0 auto' }}>
              {showAlert && (
                <div className="modern-alert modern-alert-danger" dismissible onClose={() => setShowAlert(false)}>
                  {t('Please complete the required fields.', 'يرجى إكمال الحقول المطلوبة.')}
                </div>
              )}
              {bundleSuccessMessage && (
                <div className="modern-alert modern-alert-success" dismissible onClose={() => setBundleSuccessMessage('')}>
                  <i className="bi bi-check-circle me-2"></i>
                  {bundleSuccessMessage}
                </div>
              )}
              
              {/* Step 0: Flow Selection */}
              {step === 0 && !flowType && (
                <div>
                  <div className="text-center mb-5">
                    <h3 className="mb-3">
                      <i className="bi bi-diagram-3 text-primary me-2"></i>
                      {t('Choose Your Quotation Method', 'اختر طريقة إنشاء العرض')}
                    </h3>
                    <p className="text-muted fs-5">
                      {t('Select how you would like to create your quotation', 'اختر الطريقة التي تريد بها إنشاء عرضك')}
                    </p>
                  </div>
                  
                  <div className="row g-4">
                    {/* Regular Flow */}
                    <div className="col-md-4">
                      <div className="h-100 text-center border-primary shadow-sm hover-card modern-card" 
                             style={{ cursor: 'pointer', transition: 'all 0.3s ease' }}
                             onClick={() => {
                               setFlowType('regular');
                               setStep(1);
                             }}>
                        <div className="modern-card-body p-4">
                          <div className="mb-3">
                            <i className="bi bi-building text-primary" style={{ fontSize: '3rem' }}></i>
                          </div>
                          <h5 className="mb-3">{t('Regular Selection', 'الاختيار العادي')}</h5>
                          <p className="text-muted mb-4">
                            {t('Select vendors and products manually for full control', 'اختر الموردين والمنتجات يدوياً للتحكم الكامل')}
                          </p>
                          <button className="modern-btn modern-btn-primary w-100"  size="lg">
                            {t('Start Regular Flow', 'بدء الاختيار العادي')}
                          </button>
                        </div>
                      </div>
                    </div>
                    
                    {/* Standard Bundle Flow */}
                    <div className="col-md-4">
                      <div className="h-100 text-center border-success shadow-sm hover-card modern-card" 
                             style={{ cursor: 'pointer', transition: 'all 0.3s ease' }}
                             onClick={() => {
                               setFlowType('bundle');
                               setStep(1);
                             }}>
                        <div className="modern-card-body p-4">
                          <div className="mb-3">
                            <i className="bi bi-lightning-charge text-success" style={{ fontSize: '3rem' }}></i>
                          </div>
                          <h5 className="mb-3">{t('Standard Bundles', 'الحزم العادية')}</h5>
                          <p className="text-muted mb-4">
                            {t('Choose from pre-defined product bundles', 'اختر من الحزم المحددة مسبقاً')}
                          </p>
                          <button className="modern-btn modern-btn-success w-100"  size="lg">
                            {t('Start Standard Bundles', 'بدء الحزم العادية')}
                          </button>
                        </div>
                      </div>
                    </div>
                    
                    {/* Intelligent Bundle Flow */}
                    <div className="col-md-4">
                      <div className="h-100 text-center border-danger shadow-sm hover-card modern-card" 
                             style={{ cursor: 'pointer', transition: 'all 0.3s ease' }}
                             onClick={() => {
                               setFlowType('intelligent');
                               setStep(1);
                             }}>
                          <div className="modern-card-body p-4">
                          <div className="mb-3">
                            <i className="bi bi-cpu text-danger" style={{ fontSize: '3rem' }}></i>
                          </div>
                          <h5 className="mb-3">{t('Intelligent Bundles', 'الحزم الذكية')}</h5>
                          <p className="text-muted mb-4">
                            {t('AI-powered bundles based on customer data and usage patterns', 'حزم مدعومة بالذكاء الاصطناعي بناءً على بيانات العميل')}
                          </p>
                          <button className="modern-btn modern-btn-danger w-100"  size="lg">
                            <i className="bi bi-magic me-1"></i>
                            {t('Start Intelligent Flow', 'بدء الحزم الذكية')}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Step 1: Flow-specific content */}
              {step === 1 && flowType === 'regular' && (
                <div>
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="mb-0">
                      <i className="bi bi-building text-primary me-2"></i>
                      {t('Regular Selection Flow', 'تدفق الاختيار العادي')}
                    </h4>
                    <button className="modern-btn" color="outline-secondary" 
                      size="sm" 
                      onClick={() => {
                        setFlowType(null);
                        setStep(0);
                      }}
                      style={{ fontWeight: 600, borderRadius: 8 }}
                    >
                      <i className="bi bi-arrow-left me-1"></i>
                      {t('Back to Flow Selection', 'العودة لاختيار التدفق')}
                    </button>
                  </div>
                  <label className="form-label fw-semibold" style={{ fontSize: 18 }}>{t('Select Vendors', 'اختر الموردين')}</label>
                  {loadingData ? (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 120 }}>
                      <div className="spinner-border text-primary" role="status" style={{ width: 48, height: 48 }}>
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="row g-3" style={{ marginBottom: 0, marginTop: 8 }}>
                        {filteredCompanies.length === 0 && (
                          <div className="text-muted" style={{ padding: 16 }}>{t('No companies found.', 'لم يتم العثور على شركات.')}</div>
                        )}
                        {filteredCompanies.map((c, idx) => {
                          const logoUrl = companyLogos[c] || null;
                          return (
                            <div key={idx} className="col-12 col-sm-6 col-md-4 col-lg-3">
                              <div
                                className={`vendor-card square-card shadow-sm p-3 mb-2 rounded ${selectedCompanies.includes(c) ? 'border border-primary bg-primary bg-opacity-10 selected' : 'border border-light bg-white'}`}
                                style={{ cursor: 'pointer', minHeight: 140, minWidth: 140, height: 140, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'stretch', transition: 'all 0.2s', borderWidth: 2, fontWeight: 700, fontSize: 17, color: '#634e9b', textAlign: 'center', letterSpacing: 0.2, padding: 0 }}
                                onClick={() => {
                                  if (selectedCompanies.includes(c)) {
                                    setSelectedCompanies(selectedCompanies.filter(x => x !== c));
                                  } else {
                                    setSelectedCompanies([...selectedCompanies, c]);
                                  }
                                }}
                              >
                                <div style={{ flex: '0 0 70%', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '70%' }}>
                                  {logoUrl ? (
                                    <img
                                      src={logoUrl}
                                      alt={c + ' logo'}
                                      style={{ maxWidth: '80%', maxHeight: '90%', width: 'auto', height: '80%', objectFit: 'contain', borderRadius: 10, background: '#f4f4f4', border: '1px solid #eee' }}
                                      onError={e => { 
                                        e.target.onerror = null; 
                                        e.target.style.display = 'none';
                                        e.target.nextElementSibling.style.display = 'flex';
                                      }}
                                    />
                                  ) : null}
                                  <div 
                                    style={{ 
                                      maxWidth: '80%', 
                                      maxHeight: '90%', 
                                      width: 'auto', 
                                      height: '80%', 
                                      borderRadius: 10, 
                                      background: '#f4f4f4', 
                                      border: '1px solid #eee',
                                      display: logoUrl ? 'none' : 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      flexDirection: 'column',
                                      color: '#999',
                                      fontSize: '12px',
                                      textAlign: 'center'
                                    }}
                                  >
                                    <i className="bi bi-building" style={{ fontSize: '24px', marginBottom: '4px' }}></i>
                                    <span>No Logo</span>
                                  </div>
                                </div>
                                <div style={{ flex: '0 0 30%', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '30%', background: 'none' }}>
                                  <span style={{ fontSize: 15, fontWeight: 700, wordBreak: 'break-word', margin: 0, width: '100%' }}>{c}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="d-flex justify-content-between mt-4">
                        <button className="modern-btn modern-btn-secondary"  variant="outline" onClick={handleBack} style={{ minWidth: 120, fontWeight: 700, fontSize: 17, borderRadius: 10 }}>
                          {t('Back', 'السابق')}
                        </button>
                        <button className="modern-btn modern-btn-primary"  onClick={handleNext} disabled={selectedCompanies.length === 0} style={{ minWidth: 120, fontWeight: 700, fontSize: 17, borderRadius: 10 }}>
                          {t('Next', 'التالي')}
                        </button>
                      </div>
                      <style>{`
                        .vendor-card.selected, .vendor-card:active {
                          box-shadow: 0 4px 16px rgba(99,78,155,0.13);
                          border-color: #634e9b !important;
                          background: #f3f0fa !important;
                        }
                        .vendor-card:hover {
                          box-shadow: 0 4px 16px rgba(99,78,155,0.10);
                          border-color: #634e9b !important;
                        }
                        .square-card {
                          aspect-ratio: 1 / 1;
                          min-width: 120px;
                          max-width: 180px;
                          margin: 0 auto;
                          padding: 0 !important;
                        }
                        @media (max-width: 600px) {
                          .vendor-card.square-card { min-height: 90px; height: 90px; font-size: 13px; padding: 0 !important; }
                          .vendor-card.square-card img { max-width: 90% !important; max-height: 90% !important; }
                        }
                      `}</style>
                    </>
                  )}
                </div>
              )}
              
              {/* Intelligent Bundle Flow - Step 1 */}
              {step === 1 && flowType === 'intelligent' && (
                <div>
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="mb-0">
                      <i className="bi bi-cpu text-danger me-2"></i>
                      {t('Intelligent Bundle Flow', 'تدفق الحزم الذكية')}
                    </h4>
                    <button className="modern-btn" color="outline-secondary" 
                      size="sm" 
                      onClick={() => {
                        setFlowType(null);
                        setStep(0);
                      }}
                      style={{ fontWeight: 600, borderRadius: 8 }}
                    >
                      <i className="bi bi-arrow-left me-1"></i>
                      {t('Back to Flow Selection', 'العودة لاختيار التدفق')}
                    </button>
                  </div>
                  
                  <IntelligentBundleFlow
                    products={products}
                    onApplyBundle={handleApplyBundle}
                    customerData={customerData}
                    onBack={() => {
                      setFlowType(null);
                      setStep(0);
                    }}
                  />
                </div>
              )}

              {/* Bundle Flow Step 1 */}
              {step === 1 && flowType === 'bundle' && (
                <div>
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="mb-0">
                      <i className="bi bi-lightning-charge text-success me-2"></i>
                      {t('Smart Bundle Recommendations', 'توصيات الحزم الذكية')}
                    </h4>
                    <button className="modern-btn" color="outline-secondary" 
                      size="sm" 
                      onClick={() => {
                        setFlowType(null);
                        setStep(0);
                      }}
                      style={{ fontWeight: 600, borderRadius: 8 }}
                    >
                      <i className="bi bi-arrow-left me-1"></i>
                      {t('Back to Flow Selection', 'العودة لاختيار التدفق')}
                    </button>
                  </div>
                  
                  <BundleRecommendations
                    selectedCompanies={[]}
                    selectedProducts={[]}
                    products={products}
                    onApplyBundle={handleApplyBundle}
                    customerData={customerData}
                    lang={lang}
                  />
                  
                  <div className="text-center mt-4">
                    <button className="modern-btn modern-btn-success"  
                      size="lg" 
                      onClick={() => setStep(2)}
                      style={{ fontWeight: 600, borderRadius: 8, minWidth: 200 }}
                      disabled={selectedProducts.length === 0}
                    >
                      <i className="bi bi-arrow-right me-2"></i>
                      {t('Continue to Quotation Preview', 'المتابعة إلى معاينة العرض')}
                    </button>
                  </div>
                </div>
              )}
              
              {/* GMV Flow Step 1 */}
              
              {step === 2 && flowType === 'regular' && (
                <div>
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="mb-0">
                      <i className="bi bi-building text-primary me-2"></i>
                      {t('Regular Selection Flow - Step 2', 'تدفق الاختيار العادي - الخطوة 2')}
                    </h4>
                    <button className="modern-btn" color="outline-secondary" 
                      size="sm" 
                      onClick={() => setStep(1)}
                      style={{ fontWeight: 600, borderRadius: 8 }}
                    >
                      <i className="bi bi-arrow-left me-1"></i>
                      {t('Back to Vendors', 'العودة للموردين')}
                    </button>
                  </div>
                  <label className="form-label fw-semibold" style={{ fontSize: 18 }}>{t('Select Products', 'اختر المنتجات')}</label>
                  <div className="d-flex align-items-center mb-3" style={{ background: "#e3f2fd", borderRadius: 12, padding: 12, marginBottom: 18 }}>
                    <input
                      type="checkbox"
                      id="include-grand-total"
                      checked={includeGrandTotal}
                      onChange={e => setIncludeGrandTotal(e.target.checked)}
                      style={{
                        width: 22,
                        height: 22,
                        accentColor: "#634e9b",
                        marginRight: 12,
                        boxShadow: "0 2px 8px rgba(25,118,210,0.10)"
                      }}
                    />
                    <label htmlFor="include-grand-total" style={{ fontWeight: 700, fontSize: 17, color: "#634e9b", cursor: "pointer", marginBottom: 0 }}>
                      {t('Include Grand Total Section in Quotation', 'إظهار قسم الإجمالي النهائي في عرض السعر')}
                    </label>
                  </div>
                  {/* Search bar for products */}
                  <div className="mb-3" style={{ maxWidth: 400 }}>
                    <CFormInput
                      type="text"
                      placeholder={t('Search products...', 'ابحث عن منتج...')}
                      value={searchCompany}
                      onChange={e => setSearchCompany(e.target.value)}
                      style={{ borderRadius: 10, fontWeight: 500, fontSize: 16, border: '1px solid #d1d5db', background: '#f8f9fa' }}
                    />
                  </div>
                  <div className="d-flex justify-content-between align-items-center mb-3" style={{ position: 'sticky', top: 0, zIndex: 2, background: '#fff', padding: '10px 0' }}>
                    <div className="d-flex gap-2">
                      <button className="modern-btn" color="outline-success" 
                        size="sm" 
                        onClick={() => setShowBundleRecommendations(!showBundleRecommendations)}
                        disabled={selectedCompanies.length === 0}
                        style={{ fontWeight: 600, borderRadius: 8, minWidth: 140 }}
                      >
                        <i className="bi bi-lightning-charge me-1"></i>
                        {showBundleRecommendations ? t('Hide Bundles', 'إخفاء الحزم') : t('Smart Bundles', 'الحزم الذكية')}
                      </button>
                    </div>
                    <button className="modern-btn modern-btn-primary"  size="sm" onClick={handleSelectAllProducts} disabled={selectedCompanies.length === 0} style={{ fontWeight: 600, borderRadius: 8, minWidth: 100 }}>
                      {(() => {
                        const allProducts = products.filter(p => selectedCompanies.includes(p.company));
                        const allProductNames = allProducts.map(p => p.product);
                        const allSelected = allProductNames.length > 0 && allProductNames.every(p => selectedProducts.includes(p));
                        return allSelected ? t('Deselect All', 'إلغاء تحديد الكل') : t('Select All', 'تحديد الكل');
                      })()}
                    </button>
                  </div>
                  
                  {/* Bundle Recommendations */}
                  {showBundleRecommendations && (
                    <div className="mb-4">
                      <BundleRecommendations
                        selectedCompanies={selectedCompanies}
                        selectedProducts={selectedProducts}
                        products={products}
                        onApplyBundle={handleApplyBundle}
                        customerData={customerData}
                        lang={lang}
                      />
                    </div>
                  )}
                  
                  
                  <div className="row g-3" style={{ maxHeight: 340, overflowY: 'auto', marginBottom: 0 }}>
                    {products.filter(p => selectedCompanies.includes(p.company) && (p.product.toLowerCase().includes(searchCompany.toLowerCase()) || p.product_code?.toLowerCase().includes(searchCompany.toLowerCase()))).length === 0 && (
                      <div className="text-muted" style={{ padding: 16 }}>{t('No products for selected companies.', 'لا توجد منتجات للشركات المحددة.')}</div>
                    )}
                    {products
                      .filter(p => selectedCompanies.includes(p.company) && (p.product.toLowerCase().includes(searchCompany.toLowerCase()) || p.product_code?.toLowerCase().includes(searchCompany.toLowerCase())))
                      .map((p, idx) => {
                        const imgUrl = p.img && p.img.trim() ? p.img : '';
                        return (
                          <div key={idx} className="col-12 col-sm-6 col-md-4 col-lg-3">
                            <div
                              className={`product-card shadow-sm p-3 mb-2 rounded ${selectedProducts.includes(p.product) ? 'border border-info bg-info bg-opacity-10 selected' : 'border border-light bg-white'}`}
                              style={{ cursor: 'pointer', minHeight: 110, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', transition: 'all 0.2s', borderWidth: 2, fontWeight: 600, fontSize: 16, color: '#222', textAlign: 'center', letterSpacing: 0.2 }}
                              onClick={() => {
                                if (selectedProducts.includes(p.product)) {
                                  handleProductRemove(p.product);
                                } else {
                                  handleProductAdd(p);
                                }
                              }}
                            >
                              <img
                                src={imgUrl}
                                alt={p.product}
                                style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8, marginBottom: 6, background: '#f4f4f4', border: '1px solid #eee' }}
                                onError={e => { 
                                  e.target.onerror = null; 
                                  e.target.style.display = 'none';
                                  e.target.nextElementSibling.style.display = 'flex';
                                }}
                              />
                              <div 
                                style={{ 
                                  width: 80, 
                                  height: 80, 
                                  borderRadius: 8, 
                                  marginBottom: 6, 
                                  background: '#f4f4f4', 
                                  border: '1px solid #eee',
                                  display: 'none',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexDirection: 'column',
                                  color: '#999',
                                  fontSize: '12px',
                                  textAlign: 'center'
                                }}
                              >
                                <i className="bi bi-image" style={{ fontSize: '24px', marginBottom: '4px' }}></i>
                                <span>No Image</span>
                              </div>
                              <div style={{ color: '#634e9b', fontWeight: 700, marginBottom: 4 }}>{p.product_code}</div>
                              <div style={{ marginBottom: 4 }}>{p.product}</div>
                              {selectedCompanies.length > 1 && (
                                <div style={{ color: '#888', fontWeight: 400, fontSize: 13, marginBottom: 4 }}>({p.company})</div>
                              )}
                              {selectedProducts.includes(p.product) && (
                                <div className="d-flex align-items-center mt-2" style={{ gap: 8, justifyContent: 'center' }} onClick={e => e.stopPropagation()}>
                                  <CFormInput
                                    type="number"
                                    min={1}
                                    value={quantities[p.product] || 1}
                                    onChange={e => handleQuantityChange(p.product, e.target.value)}
                                    style={{ width: 60, background: '#fff', border: '1px solid #634e9b', fontWeight: 600, borderRadius: 8, fontSize: 15, textAlign: 'center' }}
                                  />
                                  <span style={{ color: '#388e3c', fontWeight: 600, fontSize: 15 }}>{p.price} {t('SAR', 'ر.س')}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                  <div className="d-flex justify-content-between mt-4">
                    <button className="modern-btn modern-btn-primary"  variant="outline" onClick={handleBack} style={{ minWidth: 120, fontWeight: 700, fontSize: 17, borderRadius: 10 }}>
                      {t('Back', 'السابق')}
                    </button>
                    <button className="modern-btn modern-btn-primary"  style={{ border: 'none', minWidth: 120, fontWeight: 700, fontSize: 17, borderRadius: 10 }} onClick={handleNext} disabled={selectedProducts.length === 0}>
                      {t('Next', 'التالي')}
                    </button>
                  </div>
                  <style>{`
                  .product-card.selected, .product-card:active {
                    box-shadow: 0 4px 16px rgba(25,118,210,0.13);
                    border-color: #17a2b8 !important;
                    background: #eaf7fa !important;
                  }
                  .product-card:hover {
                    box-shadow: 0 4px 16px rgba(25,118,210,0.10);
                    border-color: #17a2b8 !important;
                  }
                  @media (max-width: 600px) {
                    .product-card { min-height: 60px; font-size: 15px; padding: 10px !important; }
                  }
                  `}</style>
                </div>
              )}
              
              {/* Bundle Flow Step 2 - Quotation Preview */}
              {step === 2 && flowType === 'bundle' && (
                <div>
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="mb-0">
                      <i className="bi bi-lightning-charge text-success me-2"></i>
                      {t('Bundle Flow - Quotation Preview', 'تدفق الحزم - معاينة العرض')}
                    </h4>
                    <button className="modern-btn" color="outline-secondary"
                      size="sm"
                      onClick={handleBack}
                      style={{ fontWeight: 600, borderRadius: 8 }}
                    >
                      <i className="bi bi-arrow-left me-1"></i>
                      {t('Back to Flow Selection', 'العودة لاختيار الطريقة')}
                    </button>
                  </div>
                  
                  {/* Quotation Preview Content - Exact copy of step 3 */}
                  <div dir={lang === 'ar' ? 'rtl' : 'ltr'} style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
                    {/* Discount Validation Section */}
                    {(() => {
                      // Group products by company
                      const companyProducts = {};
                      selectedProductDetails.forEach(p => {
                        if (!companyProducts[p.company]) companyProducts[p.company] = [];
                        companyProducts[p.company].push(p);
                      });
                      const warnings = [];
                      Object.entries(companyProducts).forEach(([company, prods]) => {
                        // Get all discounts for this company's products
                        const discounts = prods.map(p => {
                          const listPrice = parseFloat(p.list_price || 0);
                          const price = parseFloat(p.price || 0);
                          return listPrice > 0 ? ((listPrice - price) / listPrice) * 100 : 0;
                        });
                        prods.forEach((p, idx) => {
                          // Exclude this product from avg calculation
                          const otherDiscounts = discounts.filter((_, i) => i !== idx);
                          // Only consider up to 2 highest discounts from other products
                          const sorted = [...otherDiscounts].sort((a, b) => b - a);
                          let avg = 0;
                          if (sorted.length === 1) avg = sorted[0];
                          else if (sorted.length > 1) avg = (sorted[0] + sorted[1]) / 2;
                          // If there are no other products, skip warning
                          if (otherDiscounts.length === 0) return;
                          if (discounts[idx] - avg > 1) {
                            warnings.push({
                              company,
                              product: p.product,
                              discount: discounts[idx],
                              avg: avg
                            });
                          }
                        });
                      });
                      if (warnings.length > 0) {
                        return (
                          <div style={{ background: '#fff3cd', color: '#856404', border: '1px solid #ffeeba', borderRadius: 8, padding: 12, marginBottom: 18, fontWeight: 600 }}>
                            {t('Warning: Some products have a discount higher than the company average.','تنبيه: بعض المنتجات بها خصم أعلى من متوسط خصومات الشركة.')}
                            <ul style={{ margin: '8px 0 0 0', padding: '0 0 0 18px', fontWeight: 400, color: '#856404' }}>
                              {warnings.map((w, i) => (
                                <li key={i}>
                                  {t('Product','المنتج')}: <b>{w.product}</b> {t('from','من')} <b>{w.company}</b> — {t('Discount','الخصم')}: {w.discount.toFixed(2)}% {t('vs avg','مقابل المتوسط')}: {w.avg.toFixed(2)}%
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      }
                      return null;
                    })()}

                    {/* Quotation Content */}
                    <div id="quotation-preview" className="quotation-content" style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', marginBottom: '20px' }}>
                      {/* Header */}
                      <div className="quotation-header" style={{ textAlign: 'center', marginBottom: '32px', borderBottom: '2px solid #634e9b', paddingBottom: '16px' }}>
                        <h2 style={{ color: '#634e9b', margin: '0 0 8px 0', fontSize: '28px', fontWeight: 'bold' }}>
                          {t('Quotation', 'عرض سعر')}
                        </h2>
                        <p style={{ color: '#666', margin: '0', fontSize: '16px' }}>
                          {t('Date', 'التاريخ')}: {new Date().toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US')}
                        </p>
                      </div>
                      
                      {/* Buyer Information */}
                      <div className="buyer-info" style={{ marginBottom: '24px', padding: '16px', background: '#f8f9fa', borderRadius: '8px' }}>
                        <h4 style={{ color: '#634e9b', marginBottom: '12px', fontSize: '18px' }}>{t('Buyer Information', 'معلومات المشتري')}</h4>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                          <div>
                            <strong>{t('Name', 'الاسم')}:</strong> 
                            <input
                              type="text"
                              placeholder={t('Buyer Name', 'اسم المشتري')}
                              value={buyerName}
                              onChange={e => setBuyerName(e.target.value)}
                              style={{ fontWeight: 700, fontSize: 16, border: '1px solid #e0e0e0', borderRadius: 6, padding: '8px 12px', minWidth: 180, marginLeft: 10 }}
                              required
                              className="no-pdf"
                            />
                            <span className="print-value info-main" style={{ color: '#634e9b', minWidth: 180, marginLeft: 10 }}>{buyerName}</span>
                          </div>
                          <div>
                            <strong>{t('Phone', 'الهاتف')}:</strong> 
                            <input
                              type="text"
                              placeholder={t('Phone Number', 'رقم الهاتف')}
                              value={buyerPhone}
                              onChange={e => setBuyerPhone(e.target.value)}
                              style={{ fontWeight: 700, fontSize: 16, border: '1px solid #e0e0e0', borderRadius: 6, padding: '8px 12px', minWidth: 180, marginLeft: 10 }}
                              required
                              className="no-pdf"
                            />
                            <span className="print-value info-main" style={{ color: '#634e9b', minWidth: 180, marginLeft: 10 }}>{buyerPhone}</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Products Table */}
                      <div className="products-section" style={{ marginBottom: '24px' }}>
                        <h4 style={{ color: '#634e9b', marginBottom: '16px', fontSize: '18px' }}>{t('Products', 'المنتجات')}</h4>
                        <div style={{ overflowX: 'auto' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #ddd' }}>
                            <thead>
                              <tr style={{ background: '#634e9b', color: 'white' }}>
                                <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #ddd' }}>{t('Product', 'المنتج')}</th>
                                <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #ddd' }}>{t('Company', 'الشركة')}</th>
                                <th style={{ padding: '12px', textAlign: 'center', border: '1px solid #ddd' }}>{t('Quantity', 'الكمية')}</th>
                                <th style={{ padding: '12px', textAlign: 'right', border: '1px solid #ddd' }}>{t('Unit Price', 'سعر الوحدة')}</th>
                                <th style={{ padding: '12px', textAlign: 'right', border: '1px solid #ddd' }}>{t('Total', 'الإجمالي')}</th>
                              </tr>
                            </thead>
                            <tbody>
                              {selectedProductDetails.map((p, idx) => {
                                const qty = quantities[p.id] || 1;
                                const price = parseFloat(p.price || 0);
                                const listPrice = parseFloat(p.list_price || 0);
                                const discountPercent = listPrice > 0 ? Number((((listPrice - price) / listPrice) * 100).toFixed(2)) : 0;
                                const subtotal = price * qty;
                                const imgUrl = p.img && p.img.trim() ? p.img : '';
                                return (
                                  <tr key={idx} style={{ borderBottom: '1px solid #eee' }}>
                                    <td style={{ padding: '12px', border: '1px solid #ddd', verticalAlign: 'top' }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        {imgUrl ? (
                                          <img
                                            src={imgUrl}
                                            alt={p.product}
                                            style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6, marginRight: 8, background: '#f4f4f4', border: '1px solid #eee', display: 'inline-block' }}
                                            onError={e => { e.target.onerror = null; e.target.src = ''; }}
                                          />
                                        ) : (
                                          <div
                                            style={{
                                              width: 40,
                                              height: 40,
                                              borderRadius: 6,
                                              marginRight: 8,
                                              background: '#f4f4f4',
                                              border: '1px solid #eee',
                                              display: 'flex',
                                              alignItems: 'center',
                                              justifyContent: 'center',
                                              flexDirection: 'column',
                                              color: '#999',
                                              fontSize: '10px',
                                              textAlign: 'center'
                                            }}
                                          >
                                            <i className="bi bi-image" style={{ fontSize: '16px', marginBottom: '2px' }}></i>
                                            <span>No Image</span>
                                          </div>
                                        )}
                                        <span>{p.product}</span>
                                      </div>
                                    </td>
                                    <td style={{ padding: '12px', border: '1px solid #ddd' }}>{p.company}</td>
                                    <td style={{ padding: '12px', textAlign: 'center', border: '1px solid #ddd' }}>{qty}</td>
                                    <td style={{ padding: '12px', textAlign: 'right', border: '1px solid #ddd' }}>
                                      {price.toLocaleString()} {t('SAR', 'ر.س')}
                                      {discountPercent > 0 && (
                                        <div style={{ fontSize: '12px', color: '#28a745' }}>
                                          {t('Discount', 'خصم')}: {discountPercent}%
                                        </div>
                                      )}
                                    </td>
                                    <td style={{ padding: '12px', textAlign: 'right', border: '1px solid #ddd', fontWeight: 'bold' }}>
                                      {subtotal.toLocaleString()} {t('SAR', 'ر.س')}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                      
                      {/* Totals */}
                      <div className="totals-section" style={{ marginTop: '24px', padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
                        {(() => {
                          const subtotal = selectedProductDetails.reduce((sum, p) => {
                            const qty = quantities[p.id] || 1;
                            const price = parseFloat(p.price || 0);
                            return sum + (price * qty);
                          }, 0);
                          
                          const totalDiscount = selectedProductDetails.reduce((sum, p) => {
                            const qty = quantities[p.id] || 1;
                            const listPrice = parseFloat(p.list_price || 0);
                            const price = parseFloat(p.price || 0);
                            const discount = listPrice > 0 ? (listPrice - price) * qty : 0;
                            return sum + discount;
                          }, 0);
                          
                          const totalAfterDiscount = subtotal;
                          const vat = totalAfterDiscount * 0.15;
                          const extraDiscountValue = enableExtraDiscount ? (totalAfterDiscount * extraDiscountPercent / 100) : 0;
                          const finalTotal = totalAfterDiscount + vat - extraDiscountValue;
                          
                          return (
                            <div className="totals-box" style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                                <span>{t('Subtotal', 'المجموع الفرعي')}</span>
                                <span style={{ fontWeight: 700 }}>{subtotal.toLocaleString()} {t('SAR', 'ر.س')}</span>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                                <span>{t('Discount', 'إجمالي الخصم')}</span>
                                <span style={{ fontWeight: 700 }}>{totalDiscount > 0 ? totalDiscount.toLocaleString() + ' ' + t('SAR', 'ر.س') : '-'}</span>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                                <span>{t('Total After Discount', 'الإجمالي بعد الخصم')}</span>
                                <span style={{ fontWeight: 700 }}>{totalAfterDiscount.toLocaleString()} {t('SAR', 'ر.س')}</span>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                                <span>{t('VAT (15%)', 'ضريبة القيمة المضافة (15%)')}</span>
                                <span style={{ fontWeight: 700 }}>{vat.toLocaleString()} {t('SAR', 'ر.س')}</span>
                              </div>
                              {/* Extra Discount Activation */}                         
                              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 10, gap: 10 }}>
                                <input
                                  type="checkbox"
                                  id="enable-extra-discount"
                                  checked={enableExtraDiscount}
                                  onChange={e => setEnableExtraDiscount(e.target.checked)}
                                  style={{ width: 18, height: 18, accentColor: '#634e9b', marginRight: 8 }}
                                  className="no-pdf"
                                />
                                <label
                                  htmlFor="enable-extra-discount"
                                  style={{ fontWeight: 700, fontSize: 15, color: '#634e9b', cursor: 'pointer', marginBottom: 0 }}
                                  className="no-pdf"
                                >
                                  {t('Apply Extra Discount (%)', 'تطبيق خصم إضافي (%)')}
                                </label>
                                {enableExtraDiscount && (
                                  <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={extraDiscountPercent}
                                    onChange={e => setExtraDiscountPercent(Number(e.target.value))}
                                    style={{ width: 60, marginLeft: 8, border: '1px solid #634e9b', borderRadius: 8, fontWeight: 700, fontSize: 15, textAlign: 'center' }}
                                    placeholder={t('Discount %', 'نسبة الخصم')}
                                    className="no-pdf"
                                  />
                                )}
                                {enableExtraDiscount && extraDiscountPercent > 0 && (
                                  <span className="no-pdf" style={{ color: '#d32f2f', fontWeight: 600, marginLeft: 8 }}>
                                    -{extraDiscountValue.toLocaleString()} {t('SAR', 'ر.س')}
                                  </span>
                                )}
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, paddingTop: 10, borderTop: '2px solid #634e9b' }}>
                                <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#634e9b' }}>{t('Grand Total', 'المجموع الكلي')}</span>
                                <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#634e9b' }}>{finalTotal.toLocaleString()} {t('SAR', 'ر.س')}</span>
                              </div>
                              <div style={{ color: '#634e9b', fontWeight: 700, marginBottom: 8, marginLeft: 10 }}>
                                {t('Quotation is valid for 7 days from the creation date', 'العرض ساري لمدة 7 أيام من تاريخ الإنشاء')}
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                      
                      {/* Signature Section */}
                      <div className="signature-section" style={{ marginTop: 40, marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div style={{ fontWeight: 700, fontSize: 18, color: '#634e9b', marginLeft: 10 }}>{t('Sales Specialist', 'مندوب المبيعات')}</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
                          <input
                            type="text"
                            placeholder={t('Name', 'الاسم')}
                            value={salesName}
                            onChange={e => setSalesName(e.target.value)}
                            style={{ fontWeight: 700, fontSize: 16, border: '1px solid #e0e0e0', borderRadius: 6, padding: '8px 12px', minWidth: 180, marginLeft: 10 }}
                            required
                            className="no-pdf"
                          />
                          <span className="print-value info-main" style={{ color: '#634e9b', minWidth: 180, marginLeft: 10 }}>{salesName}</span>
                          <input
                            type="text"
                            placeholder={t('Phone Number', 'رقم الهاتف')}
                            value={salesPhone}
                            onChange={e => setSalesPhone(e.target.value)}
                            style={{ fontWeight: 700, fontSize: 16, border: '1px solid #e0e0e0', borderRadius: 6, padding: '8px 12px', minWidth: 180, marginLeft: 10 }}
                            required
                            className="no-pdf"
                          />
                          <span className="print-value info-main" style={{ color: '#634e9b', minWidth: 180, marginLeft: 10 }}>{salesPhone}</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions - hide in print/pdf */}
                    <div className="d-flex justify-content-between mt-4 no-print no-pdf">
                      <button className="modern-btn modern-btn-primary"  variant="outline" onClick={() => setStep(1)}>
                        {t('Back to Bundles', 'العودة للحزم')}
                      </button>
                      <div>
                        <button className="modern-btn modern-btn-primary"  size="lg" onClick={handleDownloadPDF} disabled={loadingPDF}>
                          <i className="bi bi-file-earmark-pdf" style={{ marginLeft: 6 }}></i>
                          {t('Detaild PDF', 'Detailed PDF')}
                        </button>
                        <button className="modern-btn modern-btn-secondary"  size="lg" style={{ marginLeft: 10 }} onClick={handleDownloadPDFNoPrices} disabled={loadingPDF}>
                          <i className="bi bi-file-earmark-pdf" style={{ marginLeft: 6 }}></i>
                          {t('Download as Order Items Only', 'تنزيل المنتجات فقط')}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              
              {step === 3 && flowType === 'regular' && (
                <div dir={lang === 'ar' ? 'rtl' : 'ltr'} style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
                  {/* Discount Validation Section */}
                  {(() => {
                    // Group products by company
                    const companyProducts = {};
                    selectedProductDetails.forEach(p => {
                      if (!companyProducts[p.company]) companyProducts[p.company] = [];
                      companyProducts[p.company].push(p);
                    });
                    const warnings = [];
                    Object.entries(companyProducts).forEach(([company, prods]) => {
                      // Get all discounts for this company's products
                      const discounts = prods.map(p => {
                        const listPrice = parseFloat(p.list_price || 0);
                        const price = parseFloat(p.price || 0);
                        return listPrice > 0 ? ((listPrice - price) / listPrice) * 100 : 0;
                      });
                      prods.forEach((p, idx) => {
                        // Exclude this product from avg calculation
                        const otherDiscounts = discounts.filter((_, i) => i !== idx);
                        // Only consider up to 2 highest discounts from other products
                        const sorted = [...otherDiscounts].sort((a, b) => b - a);
                        let avg = 0;
                        if (sorted.length === 1) avg = sorted[0];
                        else if (sorted.length > 1) avg = (sorted[0] + sorted[1]) / 2;
                        // If there are no other products, skip warning
                        if (otherDiscounts.length === 0) return;
                        if (discounts[idx] - avg > 1) {
                          warnings.push({
                            company,
                            product: p.product,
                            discount: discounts[idx],
                            avg: avg
                          });
                        }
                      });
                    });
                    if (warnings.length > 0) {
                      return (
                        <div style={{ background: '#fff3cd', color: '#856404', border: '1px solid #ffeeba', borderRadius: 8, padding: 12, marginBottom: 18, fontWeight: 600 }}>
                          {t('Warning: Some products have a discount higher than the company average.','تنبيه: بعض المنتجات بها خصم أعلى من متوسط خصومات الشركة.')}
                          <ul style={{ margin: '8px 0 0 0', padding: '0 0 0 18px', fontWeight: 400, color: '#856404' }}>
                            {warnings.map((w, i) => (
                              <li key={i}>
                                {t('Product','المنتج')}: <b>{w.product}</b> {t('from','من')} <b>{w.company}</b> — {t('Discount','الخصم')}: {w.discount.toFixed(2)}% {t('vs avg','مقابل المتوسط')}: {w.avg.toFixed(2)}%
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    }
                    return null;
                  })()}
                  <div
                    id="quotation-preview"
                    className="quotation-preview"
                    style={{
                      margin: '0 auto',
                    }}
                  >
                    {/* Header */}
                    <div className="d-flex justify-content-between align-items-center mb-5">
                      <div>
                        <img src={logo} alt="DhyafaTech" style={{ height: 60, borderRadius: 10, background: 'transparent' }} />
                      </div>
                      <div className="text-end" style={{ minWidth: 220 }}>
                        <div
                          dir={lang === 'ar' ? 'rtl' : 'ltr'}
                          style={{
                            fontWeight: 900,
                            fontSize: 30,
                            color: 'rgb(99 78 155)',
                            textAlign: 'center',
                            direction: lang === 'ar' ? 'rtl' : 'ltr',
                            fontFamily: "'Cairo', 'Tajawal', Arial, sans-serif",
                            unicodeBidi: 'isolate',
                          }}
                        >
                          {lang === 'ar'
                            ? <span dir="rtl" style={{ direction: 'rtl', unicodeBidi: 'isolate', fontFamily: "'Cairo', 'Tajawal', Arial, sans-serif" }}>عرض سعر</span>
                            : 'Quotation'}
                        </div>
                        <div style={{ fontSize: 16, color: '#888', fontWeight: 700, textAlign: 'center' }}>{t('Date', 'التاريخ')}: {new Date().toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-EG')}</div>
                      </div>
                    </div>

                    {/* Info Cards - always side by side, centered, equal height */}
                  <div className="info-cards-row" dir={lang === 'ar' ? 'rtl' : 'ltr'} style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
                    <div className="info-card info-card-seller">
                      <div className="info-main">{t('DhyafaTech Digital Hospitality Co', 'شركة ضيافة تك للضيافة الرقمية')}</div>
                      <div className="info-secondary">{t('Imam Saud bin Faisal Rd', 'طريق الإمام سعود بن فيصل')}</div>
                      <div className="info-secondary">{t('Riyadh 13518, Saudi Arabia', 'الرياض 13518، المملكة العربية السعودية')}</div>
                      <div className="info-contact">0555943069</div>
                      <div className="info-meta">{t('CR', 'س.ت')}: 1010953578</div>
                      <div className="info-meta">{t('VAT', 'الرقم الضريبي')}: 311918839100003</div>
                    </div>
                    <div className="info-card info-card-buyer">
                      <div className="info-title">{t('Customer Details', 'بيانات العميل')}</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, height: '100%', justifyContent: 'center' }}>
                        {/* Show input fields on screen, plain text on print/pdf */}
                        <input
                          type="text"
                          placeholder={t('Customer Name', 'اسم العميل')}
                          value={buyerName}
                          onChange={e => setBuyerName(e.target.value)}
                          style={{
                            fontWeight: 700,
                            fontSize: 17,
                            border: '1px solid #e0e0e0',
                            borderRadius: 6,
                            padding: '8px 12px',
                            marginBottom: 6
                          }}
                          required
                          className="no-pdf"
                        />
                        <span className="print-value info-main" style={{ marginBottom: 6, color: '#634e9b' }}>{t('Customer Name', 'اسم العميل')}: {buyerName}</span>
                        <input
                          type="text"
                          placeholder={t('Customer Phone', 'رقم العميل')}
                          value={buyerPhone}
                          onChange={e => setBuyerPhone(e.target.value)}
                          style={{
                            fontWeight: 700,
                            fontSize: 17,
                            border: '1px solid #e0e0e0',
                            borderRadius: 6,
                            padding: '8px 12px'
                          }}
                          required
                          className="no-pdf"
                        />
                        <span className="print-value info-main" style={{ color: '#634e9b' }}>{t('Phone Number', 'رقم الهاتف')}: {buyerPhone}</span>
                      </div>
                    </div>
                    </div>

                    {/* Divider */}
                    <hr style={{ border: 'none', borderTop: '2px solid #e3e6ea', margin: '32px 0 24px 0' }} />

                    {/* Products Table */}
                    <div className="table-responsive">
                        <table style={{ color: "#222", width: "100%", tableLayout: "auto", direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
                        <thead>
                          <tr>
                            <th style={{ minWidth: "50px" }}>#</th>
                            {/* <th style={{ minWidth: "110px" }}>{t('Company', 'الشركة')}</th> */}
                            <th>{t('Product', 'المنتج')}</th>
                            <th style={{ minWidth: "80px" }}>{t('Code', 'الكود')}</th>
                            <th style={{ minWidth: "110px" }}>{t('Original Price', 'السعر الأصلي')}</th>
                            <th style={{ minWidth: "110px" }}>{t('Price After Discount', 'السعر بعد الخصم')}</th>
                            <th style={{ minWidth: "110px" }}>{t('Discount %', 'نسبة الخصم')}</th>
                            <th style={{ minWidth: "85px" }}>{t('Quantity', 'الكمية')}</th>
                            <th style={{ minWidth: "110px" }}>{t('Total', 'الإجمالي')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(() => {
                            const rows = [];
                            const breakInterval = 30;
                            selectedProductDetails.forEach((p, idx) => {
                              if (idx > 0 && idx % breakInterval === 0) {
                                rows.push(
                                  <tr key={`pb-${idx}`} className="page-break-row">
                                    <td colSpan={8} style={{ padding: 0, border: 'none', height: 0, background: 'transparent' }}></td>
                                  </tr>
                                );
                              }
                              const qty = parseInt(quantities[p.product]) || 0;
                              const listPrice = parseFloat(p.list_price || 0);
                              const price = parseFloat(p.price || 0);
                              const discountPercent = listPrice > 0 ? Number((((listPrice - price) / listPrice) * 100).toFixed(2)) : 0;
                              const subtotal = price * qty;
                              const imgUrl = p.img && p.img.trim() ? p.img : '';
                              rows.push(
                                <tr key={idx}>
                                  <td style={{ minWidth: "50px", fontWeight: 700, textAlign: 'center' }}>{idx + 1}</td>
                                  {/* <td style={{ minWidth: "110px" }}>{p.company}</td> */}
                                  <td style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <img
                                      src={imgUrl}
                                      alt={p.product}
                                      style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6, marginRight: 8, background: '#f4f4f4', border: '1px solid #eee', display: 'inline-block' }}
                                      onError={e => { e.target.onerror = null; e.target.src = ''; }}
                                    />
                                    <span>{p.product}</span>
                                  </td>
                                  <td style={{ minWidth: "80px" }}>{p.product_code}</td>
                                  <td style={{ minWidth: "110px" }}>{listPrice.toLocaleString()} {t('SAR', 'ر.س')}</td>
                                  <td style={{ minWidth: "110px" }}>{price.toLocaleString()} {t('SAR', 'ر.س')}</td>
                                  <td style={{ minWidth: "110px" }}>
                                    {listPrice > 0 && price < listPrice ? discountPercent + ' %' : '-'}
                                  </td>
                                  <td style={{ minWidth: "85px" }}>{qty}</td>
                                  <td style={{ minWidth: "110px" }}>{subtotal.toLocaleString()} {t('SAR', 'ر.س')}</td>
                                </tr>
                              );
                            });
                            return rows;
                          })()}
                        </tbody>
                      </table>
                    </div>

                    {/* Totals Section */}
                    {includeGrandTotal && (() => {
                      const totalBeforeDiscount = selectedProductDetails.reduce((sum, p) => sum + (parseFloat(p.list_price || 0) * (parseInt(quantities[p.product]) || 0)), 0);
                      const totalDiscount = selectedProductDetails.reduce((sum, p) => sum + ((parseFloat(p.list_price || 0) - parseFloat(p.price || 0)) * (parseInt(quantities[p.product]) || 0)), 0);
                      const totalAfterDiscount = selectedProductDetails.reduce((sum, p) => sum + (parseFloat(p.price || 0) * (parseInt(quantities[p.product]) || 0)), 0);
                      const vat = totalAfterDiscount * 0.15;
                      const totalAfterVat = totalAfterDiscount + vat;
                      // Extra discount calculation
                      let extraDiscountValue = 0;
                      let totalAfterAllDiscounts = totalAfterVat;
                      if (enableExtraDiscount && extraDiscountPercent > 0) {
                        extraDiscountValue = (totalAfterVat * extraDiscountPercent) / 100;
                        totalAfterAllDiscounts = totalAfterVat - extraDiscountValue;
                      }
                      return (
                        <div className="totals-box" style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                            <span>{t('Discount', 'إجمالي الخصم')}</span>
                            <span style={{ fontWeight: 700 }}>{totalDiscount > 0 ? totalDiscount.toLocaleString() + ' ' + t('SAR', 'ر.س') : '-'}</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                            <span>{t('Total After Discount', 'الإجمالي بعد الخصم')}</span>
                            <span style={{ fontWeight: 700 }}>{totalAfterDiscount.toLocaleString()} {t('SAR', 'ر.س')}</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                            <span>{t('VAT (15%)', 'ضريبة القيمة المضافة (15%)')}</span>
                            <span style={{ fontWeight: 700 }}>{vat.toLocaleString()} {t('SAR', 'ر.س')}</span>
                          </div>
                          {/* Extra Discount Activation */}                         
                          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 10, gap: 10 }}>
                            <input
                              type="checkbox"
                              id="enable-extra-discount"
                              checked={enableExtraDiscount}
                              onChange={e => setEnableExtraDiscount(e.target.checked)}
                              style={{ width: 18, height: 18, accentColor: '#634e9b', marginRight: 8 }}
                              className="no-pdf"
                            />
                            <label
                              htmlFor="enable-extra-discount"
                              style={{ fontWeight: 700, fontSize: 15, color: '#634e9b', cursor: 'pointer', marginBottom: 0 }}
                              className="no-pdf"
                            >
                              {t('Apply Extra Discount (%)', 'تطبيق خصم إضافي (%)')}
                            </label>
                            {enableExtraDiscount && (
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={extraDiscountPercent}
                                onChange={e => setExtraDiscountPercent(Number(e.target.value))}
                                style={{ width: 60, marginLeft: 8, border: '1px solid #634e9b', borderRadius: 8, fontWeight: 700, fontSize: 15, textAlign: 'center' }}
                                placeholder={t('Discount %', 'نسبة الخصم')}
                                className="no-pdf"
                              />
                            )}
                            {enableExtraDiscount && extraDiscountPercent > 0 && (
                              <span className="no-pdf" style={{ color: '#d32f2f', fontWeight: 600, marginLeft: 8 }}>
                                -{extraDiscountValue.toLocaleString()} {t('SAR', 'ر.س')}
                              </span>
                            )}
                          
                            {/* PDF/Print: show only the value, styled and aligned */}
                            {enableExtraDiscount && extraDiscountPercent > 0 && (
                              <span className="print-value" style={{ color: '#d32f2f', fontWeight: 600, fontSize: 17 }}>
                                {t('Extra Discount', 'خصم إضافي')}: {extraDiscountPercent}% &nbsp; -{extraDiscountValue.toLocaleString()} {t('SAR', 'ر.س')}
                              </span>
                            )}
                          </div>
                          <hr style={{ border: 'none', borderTop: '2px solid #e3e6ea', margin: '16px 0' }} />
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="final-label">{t('Total after VAT & Discount', 'الإجمالي بعد الضريبة والخصم')}</span>
                            <span className="final-total">{totalAfterAllDiscounts.toLocaleString()} {t('SAR', 'ر.س')}</span>
                          </div>
                        </div>
                      );
                        })()}
                        {/* Hide this line if totals box is included */}
                        {!includeGrandTotal && (
                          <div style={{ color: '#d32f2f', fontWeight: 700, marginTop: 12, marginLeft: 10 }}>
                          {t('Prices do not include VAT', 'أسعار المنتجات لا تشمل ضريبة القيمة المضافة')}
                          </div>
                        )}
                        <div style={{ color: '#634e9b', fontWeight: 700, marginBottom: 8, marginLeft: 10 }}>
                          {t('Quotation is valid for 7 days from the creation date', 'العرض ساري لمدة 7 أيام من تاريخ الإنشاء')}
                        </div>
                    <div className="signature-section" style={{ marginTop: 40, marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <div style={{ fontWeight: 700, fontSize: 18, color: '#634e9b', marginLeft: 10 }}>{t('Sales Specialist', 'مندوب المبيعات')}</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
                        <input
                          type="text"
                          placeholder={t('Name', 'الاسم')}
                          value={salesName}
                          onChange={e => setSalesName(e.target.value)}
                          style={{ fontWeight: 700, fontSize: 16, border: '1px solid #e0e0e0', borderRadius: 6, padding: '8px 12px', minWidth: 180, marginLeft: 10 }}
                          required
                          className="no-pdf"
                        />
                        <span className="print-value info-main" style={{ color: '#634e9b', minWidth: 180, marginLeft: 10 }}>{salesName}</span>
                        <input
                          type="text"
                          placeholder={t('Phone Number', 'رقم الهاتف')}
                          value={salesPhone}
                          onChange={e => setSalesPhone(e.target.value)}
                          style={{ fontWeight: 700, fontSize: 16, border: '1px solid #e0e0e0', borderRadius: 6, padding: '8px 12px', minWidth: 180, marginLeft: 10 }}
                          required
                          className="no-pdf"
                        />
                        <span className="print-value info-main" style={{ color: '#634e9b', minWidth: 180, marginLeft: 10 }}>{salesPhone}</span>
                      </div>
                    </div>

                    {/* Actions - hide in print/pdf */}
                    <div className="d-flex justify-content-between mt-4 no-print no-pdf">
                      <button className="modern-btn modern-btn-primary"  variant="outline" onClick={handleBack}>
                        {t('Back', 'السابق')}
                      </button>
                      <div>
                        <button className="modern-btn modern-btn-primary"  size="lg" onClick={handleDownloadPDF} disabled={loadingPDF}>
                          <i className="bi bi-file-earmark-pdf" style={{ marginLeft: 6 }}></i>
                          {t('Detaild PDF', 'Detailed PDF')}
                        </button>
                        <button className="modern-btn modern-btn-secondary"  size="lg" style={{ marginLeft: 10 }} onClick={handleDownloadPDFNoPrices} disabled={loadingPDF}>
                          <i className="bi bi-file-earmark-pdf" style={{ marginLeft: 6 }}></i>
                          {t('Download as Order Items Only', 'تنزيل المنتجات فقط')}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </CCol>
      </CRow>
      
      {/* CSS for hover effects */}
      <style>{`
        .hover-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 8px 25px rgba(0,0,0,0.15) !important;
        }
        .hover-card {
          transition: all 0.3s ease;
        }
      `}</style>
    </>
  );
};
export default QuotationGeneratorModern;
