import React, { useState, useEffect } from 'react';
import {
  CContainer,
  CCard,
  CCardBody,
  CCardHeader,
  CButton,
  CAlert,
  CSpinner,
  CFormTextarea
} from '@coreui/react';
import { cilChartLine, cilCart, cilSettings, cilWarning, cilTag } from '@coreui/icons';
import CIcon from '@coreui/icons-react';
import { cilCloudUpload, cilFile, cilCheckCircle, cilCloudDownload, cilReload} from '@coreui/icons';
import { extractTextFromPDF, isPDFFile } from '../../utils/pdfExtractor';
import { parseRecommendations } from '../../utils/recommendationParser';
import { classifyRecommendations, getClassificationSummary } from '../../utils/smartClassifier';
import { generateSuggestions, generateTextReport } from '../../utils/suggestionGenerator';
import { enrichProductsWithInventory } from '../../utils/productInventoryMapper';
import googleSheets from '../dashboard/googleSheets';
import RecommendationsSummary from '../../components/RecommendationsSummary';
import ServicesList from '../../components/ServicesList';
import ProductsList from '../../components/ProductsList';
import '../../styles/modern-page.css'; // Modern styling

const SmartRecommendationsDashboard = () => {
  const [fileContent, setFileContent] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState(null);
  const [report, setReport] = useState(null);
  const [inventoryProducts, setInventoryProducts] = useState([]);
  const [loadingInventory, setLoadingInventory] = useState(false);

  // Load inventory products from Google Sheets on mount
  useEffect(() => {
    const loadInventory = async () => {
      setLoadingInventory(true);
      try {
        const spreadsheetId = '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk';
        const productsData = await googleSheets.getSheetData(spreadsheetId, 'List');
        
        if (productsData && productsData.length > 0) {
          // Transform products to expected format
          const transformedProducts = productsData.map((product) => ({
            product: product.product || product['Product Name'] || product['Product'] || product.name,
            product_code: product.product_code || product['Product Code'] || product['Product_Code'] || product.code,
            company: product.company || product['Company Name'] || product['Company'] || product.brand,
            price: product.price || product['Price'] || product['Rate'] || product.rate,
            image_url: product.image_url || product['Image URL'] || product.img || product.image,
            name: product.product || product.name,
            name_ar: product.name_ar || product.product_ar
          }));
          
          setInventoryProducts(transformedProducts);
          console.log(`📦 Loaded ${transformedProducts.length} inventory products for matching`);
        }
      } catch (err) {
        console.error('Failed to load inventory products:', err);
        // Don't show error to user, just log it - analysis can continue without inventory
      } finally {
        setLoadingInventory(false);
      }
    };
    
    loadInventory();
  }, []);

  // Handle file upload
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      let content = '';

      if (isPDFFile(file)) {
        try {
          content = await extractTextFromPDF(file);
        } catch (pdfError) {
          setError('عذرًا، لا يمكن استخراج النص من PDF حالياً. يُرجى استخدام ملف نصي (.txt)');
          setLoading(false);
          return;
        }
      } else {
        const reader = new FileReader();
        reader.onload = (e) => {
          content = e.target.result;
          processContent(content);
        };
        reader.onerror = () => {
          setError('خطأ في قراءة الملف');
          setLoading(false);
        };
        reader.readAsText(file);
        return;
      }

      processContent(content);
    } catch (err) {
      setError(err.message || 'خطأ في معالجة الملف');
      setLoading(false);
    }
  };

  // Process content and generate suggestions
  const processContent = (content) => {
    try {
      // Parse recommendations
      const recommendations = parseRecommendations(content);

      if (recommendations.length === 0) {
        setError('لم يتم العثور على توصيات في الملف');
        setLoading(false);
        return;
      }

      // Classify recommendations
      const classified = classifyRecommendations(recommendations);
      
      // Get summary
      const summary = getClassificationSummary(classified);

      // Generate suggestions
      const generatedSuggestions = generateSuggestions({
        productRecommendations: classified.filter(c => c.type === 'product'),
        serviceRecommendations: classified.filter(c => c.type === 'service')
      });

      // Enrich products with actual inventory data
      if (inventoryProducts.length > 0 && generatedSuggestions.products.length > 0) {
        console.log('🔗 Enriching products with inventory data...');
        const enrichedProducts = enrichProductsWithInventory(
          generatedSuggestions.products,
          inventoryProducts
        );
        console.log(`✅ Enriched ${enrichedProducts.length} products`);
        generatedSuggestions.products = enrichedProducts;
      } else {
        console.warn('⚠️ No inventory products available for enrichment');
      }

      // Generate text report
      const textReport = generateTextReport(generatedSuggestions);

      setFileContent(content);
      setSuggestions(generatedSuggestions);
      setReport(textReport);
      setLoading(false);
    } catch (err) {
      console.error('Processing error:', err);
      setError('خطأ في معالجة البيانات');
      setLoading(false);
    }
  };

  // Handle manual text input
  const handleManualInput = (text) => {
    if (!text.trim()) {
      setError('يرجى إدخال نص التوصيات');
      return;
    }
    processContent(text);
  };

  // Load demo content
  const loadDemoContent = () => {
    const demo = `1 A clear sign must be provided in a prominent location on the exterior of the building bearing the name of the hotel apartments in both Arabic and English, illuminated and legible at night.
He should There should be a clear sign in a prominent location on the exterior of the building bearing the name of the hotel apartments in both Arabic and English, illuminated and legible at night.

2 The facade of the hotel apartment building must be clean and free of visible defects, with regular maintenance documented in maintenance and cleaning records to ensure safety.
He should The facade of the hotel apartment building must be clean and free of visible defects, with regular maintenance documented in maintenance and cleaning records to ensure safety.

3 Parking spaces are provided covering at least 80% of the total number of units and comply with local regulations governing minimum parking space capacities.
He should Providing parking spaces covering at least 80% of the total number of units, in compliance with local regulations governing minimum parking space capacities.

4 There is an electronic program for recording guest data linked to the tourism monitoring platform.
He should An electronic program for recording guest data linked to the tourism monitoring platform should be available.

5 There is a TV with remote control inside the unit.
He should There should be a TV in the unit that is suitable for the size of the living room and can be viewed from the seating area with a remote control and program guide.

6 The unit has a main bathroom area greater than or equal to 3 m².
He should The main bathroom area in the unit must be greater than or equal to 3 m².

7 There is a safe/safety deposit box in the reception area.
He should There is a safe/safety deposit box in the reception area.

8 Coffee and tea making facilities with accessories such as sugar and others are available and supplied daily in the apartments.
He should Coffee and tea making facilities, along with accessories such as sugar, must be available and replenished daily in the units. It is recommended to check inventory daily.`;
    
    processContent(demo);
  };

  // Clear all data
  const handleClear = () => {
    setFileContent(null);
    setSuggestions(null);
    setReport(null);
    setError(null);
  };

  // Export report
  const handleExportReport = () => {
    if (!report) return;

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'recommendations_report.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Generate AI overview/analysis
  const generateAIOverview = (suggestions) => {
    if (!suggestions) return null;
    
    const totalItems = (suggestions.products?.length || 0) + (suggestions.services?.length || 0);
    const productCount = suggestions.products?.length || 0;
    const serviceCount = suggestions.services?.length || 0;
    
    // Calculate priority distribution
    const highPriority = suggestions.products?.filter(p => p.confidence >= 0.85).length || 0;
    const mediumPriority = suggestions.products?.filter(p => p.confidence >= 0.65 && p.confidence < 0.85).length || 0;
    const lowPriority = totalItems - highPriority - mediumPriority;
    
    // Get top categories
    const categories = {};
    suggestions.products?.forEach(p => {
      const cat = p.category || 'أخرى';
      categories[cat] = (categories[cat] || 0) + 1;
    });
    const topCategories = Object.entries(categories)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
    
    return {
      totalItems,
      productCount,
      serviceCount,
      highPriority,
      mediumPriority,
      lowPriority,
      topCategories,
      completionRate: Math.round((highPriority / totalItems) * 100) || 0
    };
  };

  const aiOverview = generateAIOverview(suggestions);

  return (
    <CContainer fluid className="smart-recommendations-dashboard">
      {/* Modern Hero Header */}
      {!suggestions && (
        <div className="hero-section">
          <div className="hero-content">
            <h1 className="hero-title">
              Expert Assessment<br/>
              <span className="gradient-text">Recommendations Report</span>
            </h1>
      </div>

          {/* Modern Upload Card */}
          <CCard className="upload-card">
            <CCardBody className="p-0">
              {/* Drag & Drop Zone */}
              <div className="upload-zone-modern">
                <div className="upload-icon-wrapper">
                  <div className="upload-icon-circle">
                    <CIcon icon={cilCloudUpload} size="3xl" />
            </div>
                  <div className="upload-icon-pulse"></div>
                </div>
                
                <h3 className="upload-title">Upload Assessment Report</h3>
                <p className="upload-description">
                  Drag and drop PDF file or select from your device
                </p>
                
                <label className="upload-button" htmlFor="file-upload">
                  <CIcon icon={cilFile} className="me-2" />
                  Select File
              </label>
              <input
                type="file"
                id="file-upload"
                className="d-none"
                onChange={handleFileUpload}
                accept=".pdf,.txt,.text"
                disabled={loading}
              />
                
                <div className="upload-formats">
                  <span className="format-badge">PDF</span>
                  <span className="format-badge">TXT</span>
                </div>
            </div>

              {/* Divider */}
              <div className="divider-section">
                <span className="divider-text"></span>
            </div>


              {/* Loading State */}
              {(loading || loadingInventory) && (
                <div className="loading-overlay">
                  <div className="loading-content">
                    <div className="loading-spinner"></div>
                    <h4 className="loading-title">
                      Analyzing report...
                    </h4>
                    <p className="loading-subtitle">
                      Loading inventory products...
                    </p>
                  </div>
              </div>
            )}

              {/* Error Alert */}
            {error && (
                <div className="error-alert">
                  <div className="error-icon">
                    <CIcon icon={cilWarning} size="xl" />
                  </div>
                  <div className="error-content">
                    <h5 className="error-title">An error occurred</h5>
                    <p className="error-message">{error}</p>
                  </div>
                </div>
              )}
          </CCardBody>
        </CCard>
        </div>
      )}

      {/* Results Section */}
      {suggestions && (
        <div className="results-section">
          {/* Action Bar */}
          <div className="action-bar">
            <div className="action-bar-content">
              <div className="success-indicator">
                <div className="success-icon">
                  <CIcon icon={cilCheckCircle} size="lg" />
                </div>
                <div className="success-text">
                  <h4>Analysis successful</h4>
                  <p>The report has been processed and extracted {aiOverview?.totalItems} recommendations</p>
                </div>
              </div>
              <div className="action-buttons">
                <button className="action-btn export-btn" onClick={handleExportReport}>
                  <span className="btn-icon">
                    <CIcon icon={cilCloudDownload} size="lg" />
                  </span>
                  <span>Export</span>
                </button>
                <button className="action-btn reset-btn" onClick={handleClear}>
                  <span className="btn-icon">
                    <CIcon icon={cilReload} size="lg" />
                  </span>
                    <span>Reset</span>
                </button>
              </div>
            </div>
          </div>

          {/* AI Analysis Overview */}
          {aiOverview && (
            <div className="ai-overview-section">
              <div className="overview-header"> 
                <h2 className="overview-title">General Overview of the Recommendations</h2>
              </div>

              {/* Statistics Cards */}
              <div className="stats-grid">
                <div className="stat-card stat-primary">
                  <div className="stat-icon">
                    <CIcon icon={cilChartLine} size="xl" />
                  </div>
                  <div className="stat-content">
                    <h3 className="stat-number">{aiOverview.totalItems}</h3>
                    <p className="stat-label">Total Recommendations</p>
                  </div>
                  <div className="stat-trend">+{aiOverview.totalItems} item</div>
                </div>

                <div className="stat-card stat-success">
                  <div className="stat-icon">
                    <CIcon icon={cilCart} size="xl" />
                  </div>
                  <div className="stat-content">
                    <h3 className="stat-number">{aiOverview.productCount}</h3>
                    <p className="stat-label">Products</p>
                  </div>
                  <div className="stat-progress">
                    <div className="progress-bar" style={{width: `${(aiOverview.productCount / aiOverview.totalItems) * 100}%`}}></div>
                  </div>
                </div>

                <div className="stat-card stat-info">
                  <div className="stat-icon">
                    <CIcon icon={cilSettings} size="xl" />
                  </div>
                  <div className="stat-content">
                    <h3 className="stat-number">{aiOverview.serviceCount}</h3>
                    <p className="stat-label">Services</p>
                  </div>
                  <div className="stat-progress">
                    <div className="progress-bar" style={{width: `${(aiOverview.serviceCount / aiOverview.totalItems) * 100}%`}}></div>
                  </div>
                </div>

                <div className="stat-card stat-warning">
                  <div className="stat-icon">
                    <CIcon icon={cilChartLine} size="xl" />
                  </div>
                  <div className="stat-content">
                    <h3 className="stat-number">{aiOverview.completionRate}%</h3>
                    <p className="stat-label">Confidence Rate</p>
                  </div>
                  <div className="stat-trend positive">+{aiOverview.highPriority} High Priority</div>
                </div>
              </div>

              {/* Priority Distribution */}
              <div className="priority-section">
                <h3 className="section-title">
                  <span className="title-icon">
                    <CIcon icon={cilChartLine} size="xl" />
                  </span>
                  Priority Distribution
                </h3>
                <div className="priority-cards">
                  <div className="priority-card priority-high">
                    <div className="priority-header">
                      <span className="priority-badge high">High Priority</span>
                      <span className="priority-count">{aiOverview.highPriority}</span>
                    </div>
                    <div className="priority-bar">
                      <div className="priority-fill" style={{width: `${(aiOverview.highPriority / aiOverview.totalItems) * 100}%`}}></div>
                    </div>
                    <p className="priority-desc">Recommendations with confidence more than 85%</p>
                  </div>

                  <div className="priority-card priority-medium">
                    <div className="priority-header">
                      <span className="priority-badge medium">Medium Priority</span>
                      <span className="priority-count">{aiOverview.mediumPriority}</span>
                    </div>
                    <div className="priority-bar">
                      <div className="priority-fill" style={{width: `${(aiOverview.mediumPriority / aiOverview.totalItems) * 100}%`}}></div>
                    </div>
                    <p className="priority-desc">Recommendations with confidence between 65% and 85%</p>
                  </div>

                  <div className="priority-card priority-low">
                    <div className="priority-header">
                      <span className="priority-badge low">Low Priority</span>
                      <span className="priority-count">{aiOverview.lowPriority}</span>
                    </div>
                    <div className="priority-bar">
                      <div className="priority-fill" style={{width: `${(aiOverview.lowPriority / aiOverview.totalItems) * 100}%`}}></div>
                    </div>
                    <p className="priority-desc">Recommendations with confidence less than 65%</p>
                  </div>
                </div>
              </div>

              {/* Top Categories */}
              {aiOverview.topCategories.length > 0 && (
                <div className="categories-section">
                  <h3 className="section-title">
                    <span className="title-icon">
                        <CIcon icon={cilTag} size="xl" />
                    </span>
                    Most Requested Categories
                  </h3>
                  <div className="categories-list">
                    {aiOverview.topCategories.map(([category, count], index) => (
                      <div key={category} className="category-item">
                        <div className="category-rank">#{index + 1}</div>
                        <div className="category-info">
                          <h4 className="category-name">{category}</h4>
                          <div className="category-bar">
                            <div 
                              className="category-fill" 
                              style={{width: `${(count / aiOverview.productCount) * 100}%`}}
                            ></div>
                          </div>
                        </div>
                        <div className="category-count">{count} Products</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>  
          )}

          {/* Services */}    
          <ServicesList services={suggestions.services} />

          {/* Products */}
          <ProductsList products={suggestions.products} />
        </div>
      )}

      {/* Modern Styling */}
      <style>{`
        /* Hero Section */
        .hero-section {
          text-align: center;
          padding: 3rem 0 4rem;
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
          border-radius: 24px;
          margin-bottom: 2rem;
        }

        .hero-content {
          margin-bottom: 3rem;
        }

        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1.25rem;
          background: rgba(99, 78, 155, 0.1);
          border: 2px solid rgba(99, 78, 155, 0.2);
          border-radius: 50px;
          margin-bottom: 1.5rem;
          animation: fadeInDown 0.6s ease;
        }

        .badge-icon {
          font-size: 1.25rem;
          animation: pulse 2s infinite;
        }

        .badge-text {
          font-weight: 600;
          color: #634e9b;
          font-size: 0.875rem;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .hero-title {
          font-size: 3rem;
          font-weight: 800;
          line-height: 1.2;
          margin-bottom: 1rem;
          color: #2c3e50;
          animation: fadeInUp 0.6s ease;
        }

        .gradient-text {
          background: linear-gradient(135deg, #634e9b 0%, #8b7bb8 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .hero-subtitle {
          font-size: 1.125rem;
          color: #6c757d;
          max-width: 600px;
          margin: 0 auto;
          line-height: 1.6;
          animation: fadeInUp 0.6s ease 0.2s both;
        }

        /* Upload Card */
        .upload-card {
          border: none;
          border-radius: 20px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
          background: white;
          overflow: hidden;
          animation: fadeInUp 0.6s ease 0.3s both;
          max-width: 800px;
          margin: 0 auto 3rem;
        }

        .upload-zone-modern {
          padding: 3rem 2rem;
          text-align: center;
          background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
          position: relative;
        }

        .upload-icon-wrapper {
          position: relative;
          display: inline-block;
          margin-bottom: 2rem;
        }

        .upload-icon-circle {
          width: 120px;
          height: 120px;
          border-radius: 50%;
          background: linear-gradient(135deg, #634e9b 0%, #8b7bb8 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 15px 40px rgba(99, 78, 155, 0.3);
          position: relative;
          z-index: 2;
          animation: float 3s ease-in-out infinite;
        }

        .upload-icon-pulse {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          border-radius: 50%;
          background: linear-gradient(135deg, #634e9b 0%, #8b7bb8 100%);
          opacity: 0.3;
          animation: pulse-ring 2s infinite;
        }

        @keyframes pulse-ring {
          0% {
            transform: scale(1);
            opacity: 0.3;
          }
          50% {
            transform: scale(1.2);
            opacity: 0.1;
          }
          100% {
            transform: scale(1);
            opacity: 0.3;
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        .upload-title {
          font-size: 1.75rem;
          font-weight: 700;
          color: #2c3e50;
          margin-bottom: 0.75rem;
        }

        .upload-description {
          font-size: 1rem;
          color: #6c757d;
          margin-bottom: 2rem;
        }

        .upload-button {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 1rem 2.5rem;
          background: linear-gradient(135deg, #634e9b 0%, #8b7bb8 100%);
          color: white;
          border: none;
          border-radius: 50px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 8px 25px rgba(99, 78, 155, 0.25);
        }

        .upload-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 35px rgba(99, 78, 155, 0.35);
        }

        .upload-button:active {
          transform: translateY(0);
        }

        .upload-formats {
          display: flex;
          gap: 0.75rem;
          justify-content: center;
          margin-top: 1.5rem;
        }

        .format-badge {
          padding: 0.5rem 1rem;
          background: rgba(99, 78, 155, 0.1);
          color: #634e9b;
          border-radius: 20px;
          font-size: 0.875rem;
          font-weight: 600;
        }

        /* Divider */
        .divider-section {
          position: relative;
          padding: 2rem 0;
          text-align: center;
        }

        .divider-section::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 2rem;
          right: 2rem;
          height: 1px;
          background: linear-gradient(90deg, transparent, #dee2e6, transparent);
        }

        .divider-text {
          display: inline-block;
          padding: 0.5rem 1.5rem;
          background: white;
          color: #6c757d;
          font-weight: 600;
          border-radius: 20px;
          position: relative;
          z-index: 1;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        }

        /* Manual Input */
        .manual-input-section {
          padding: 2rem;
        }

        .input-label {
          display: flex;
          align-items: center;
          font-weight: 600;
          color: #2c3e50;
          margin-bottom: 1rem;
          font-size: 1rem;
        }

        .modern-textarea {
          width: 100%;
          padding: 1rem;
          border: 2px solid #e9ecef;
          border-radius: 12px;
          font-size: 0.9375rem;
          transition: all 0.3s ease;
          resize: vertical;
        }

        .modern-textarea:focus {
          outline: none;
          border-color: #634e9b;
          box-shadow: 0 0 0 4px rgba(99, 78, 155, 0.1);
        }

        /* Quick Actions */
        .quick-actions {
          padding: 0 2rem 2rem;
          text-align: center;
        }

        .demo-button {
          padding: 0.875rem 2rem;
          background: white;
          color: #634e9b;
          border: 2px solid #634e9b;
          border-radius: 50px;
          font-weight: 600;
          transition: all 0.3s ease;
          cursor: pointer;
        }

        .demo-button:hover {
          background: #634e9b;
          color: white;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(99, 78, 155, 0.2);
        }

        /* Loading Overlay */
        .loading-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(255, 255, 255, 0.98);
          backdrop-filter: blur(10px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          animation: fadeIn 0.3s ease;
        }

        .loading-content {
          text-align: center;
        }

        .loading-spinner {
          width: 60px;
          height: 60px;
          border: 4px solid #f3f4f6;
          border-top: 4px solid #634e9b;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 1.5rem;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .loading-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: #2c3e50;
          margin-bottom: 0.5rem;
        }

        .loading-subtitle {
          font-size: 0.9375rem;
          color: #6c757d;
        }

        /* Error Alert */
        .error-alert {
          margin: 2rem;
          padding: 1.5rem;
          background: linear-gradient(135deg, #fee 0%, #fdd 100%);
          border: 2px solid #e5534b;
          border-radius: 12px;
          display: flex;
          gap: 1rem;
          align-items: start;
          animation: shake 0.5s ease;
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          75% { transform: translateX(10px); }
        }

        .error-icon {
          font-size: 2rem;
        }

        .error-content {
          flex: 1;
        }

        .error-title {
          font-size: 1.125rem;
          font-weight: 700;
          color: #c92a2a;
          margin: 0 0 0.5rem 0;
        }

        .error-message {
          color: #c92a2a;
          margin: 0;
          line-height: 1.5;
        }

        /* Info Cards */
        .info-cards-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
          max-width: 900px;
          margin: 0 auto;
          animation: fadeInUp 0.6s ease 0.4s both;
        }

        .info-card {
          padding: 2rem;
          background: white;
          border-radius: 16px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
          text-align: center;
          transition: all 0.3s ease;
          border: 2px solid transparent;
        }

        .info-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 35px rgba(99, 78, 155, 0.15);
          border-color: #634e9b;
        }

        .info-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
          animation: bounce 2s infinite;
        }

        .info-card:nth-child(2) .info-icon {
          animation-delay: 0.2s;
        }

        .info-card:nth-child(3) .info-icon {
          animation-delay: 0.4s;
        }

        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        .info-card h4 {
          font-size: 1.125rem;
          font-weight: 700;
          color: #2c3e50;
          margin-bottom: 0.5rem;
        }

        .info-card p {
          color: #6c757d;
          margin: 0;
          font-size: 0.9375rem;
          line-height: 1.5;
        }

        /* Results Section */
        .results-section {
          animation: fadeIn 0.6s ease;
        }

        /* Action Bar */
        .action-bar {
          background: linear-gradient(135deg, #2eb85c 0%, #28a745 100%);
          border-radius: 20px;
          padding: 1.5rem 2rem;
          margin-bottom: 2rem;
          box-shadow: 0 10px 30px rgba(46, 184, 92, 0.2);
        }

        .action-bar-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .success-indicator {
          display: flex;
          align-items: center;
          gap: 1rem;
          color: white;
        }

        .success-icon {
          width: 60px;
          height: 60px;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          backdrop-filter: blur(10px);
        }

        .success-text h4 {
          margin: 0 0 0.25rem 0;
          font-size: 1.25rem;
          font-weight: 700;
        }

        .success-text p {
          margin: 0;
          opacity: 0.9;
          font-size: 0.9375rem;
        }

        .action-buttons {
          display: flex;
          gap: 0.75rem;
        }

        .action-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          background: rgba(255, 255, 255, 0.95);
          border: none;
          border-radius: 50px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
        }

        .action-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        }

        .export-btn {
          color: #634e9b;
        }

        .reset-btn {
          color: #6c757d;
        }

        .btn-icon {
          font-size: 1.125rem;
        }

        /* AI Overview Section */
        .ai-overview-section {
          background: white;
          border-radius: 20px;
          padding: 3rem 2rem;
          margin-bottom: 2rem;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
        }

        .overview-header {
          text-align: center;
          margin-bottom: 3rem;
        }

        .overview-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1.25rem;
          background: linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%);
          border: 2px solid rgba(99, 78, 155, 0.2);
          border-radius: 50px;
          margin-bottom: 1rem;
        }

        .overview-title {
          font-size: 2rem;
          font-weight: 800;
          color: #2c3e50;
          margin-bottom: 0.75rem;
        }

        .overview-subtitle {
          font-size: 1rem;
          color: #6c757d;
          max-width: 600px;
          margin: 0 auto;
        }

        /* Stats Grid */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 1.5rem;
          margin-bottom: 3rem;
        }

        .stat-card {
          padding: 2rem;
          border-radius: 16px;
          position: relative;
          overflow: hidden;
          transition: all 0.3s ease;
          border: 2px solid transparent;
        }

        .stat-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          opacity: 0.1;
          z-index: 0;
        }

        .stat-primary {
          background: linear-gradient(135deg, #f0ebf8 0%, #e8e1f5 100%);
          border-color: rgba(99, 78, 155, 0.2);
        }

        .stat-success {
          background: linear-gradient(135deg, #e6f9ef 0%, #d4f4e2 100%);
          border-color: rgba(46, 184, 92, 0.2);
        }

        .stat-info {
          background: linear-gradient(135deg, #e6f7fb 0%, #d1eff8 100%);
          border-color: rgba(23, 162, 184, 0.2);
        }

        .stat-warning {
          background: linear-gradient(135deg, #fff8e6 0%, #fff3d4 100%);
          border-color: rgba(255, 193, 7, 0.2);
        }

        .stat-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 35px rgba(0, 0, 0, 0.1);
        }

        .stat-icon {
          font-size: 2.5rem;
          margin-bottom: 1rem;
          position: relative;
          z-index: 1;
        }

        .stat-content {
          position: relative;
          z-index: 1;
        }

        .stat-number {
          font-size: 2.5rem;
          font-weight: 800;
          color: #2c3e50;
          margin: 0 0 0.25rem 0;
        }

        .stat-label {
          font-size: 0.9375rem;
          color: #6c757d;
          margin: 0 0 1rem 0;
          font-weight: 600;
        }

        .stat-trend {
          display: inline-block;
          padding: 0.375rem 0.875rem;
          background: rgba(255, 255, 255, 0.8);
          border-radius: 20px;
          font-size: 0.8125rem;
          font-weight: 600;
          color: #634e9b;
          position: relative;
          z-index: 1;
        }

        .stat-trend.positive {
          color: #2eb85c;
        }

        .stat-progress {
          height: 6px;
          background: rgba(255, 255, 255, 0.5);
          border-radius: 10px;
          overflow: hidden;
          position: relative;
          z-index: 1;
        }

        .progress-bar {
          height: 100%;
          background: linear-gradient(90deg, #634e9b 0%, #8b7bb8 100%);
          border-radius: 10px;
          transition: width 1s ease;
        }

        .stat-success .progress-bar {
          background: linear-gradient(90deg, #2eb85c 0%, #28a745 100%);
        }

        .stat-info .progress-bar {
          background: linear-gradient(90deg, #17a2b8 0%, #20c997 100%);
        }

        /* Priority Section */
        .priority-section {
          margin-bottom: 3rem;
        }

        .section-title {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 1.5rem;
          font-weight: 700;
          color: #2c3e50;
          margin-bottom: 1.5rem;
        }

        .title-icon {
          font-size: 1.75rem;
        }

        .priority-cards {
          display: grid;
          gap: 1rem;
        }

        .priority-card {
          padding: 1.5rem;
          border-radius: 12px;
          border: 2px solid;
          transition: all 0.3s ease;
        }

        .priority-high {
          background: linear-gradient(135deg, #fee 0%, #fdd 100%);
          border-color: #e5534b;
        }

        .priority-medium {
          background: linear-gradient(135deg, #fff8e6 0%, #fff3d4 100%);
          border-color: #ffc107;
        }

        .priority-low {
          background: linear-gradient(135deg, #e6f7fb 0%, #d1eff8 100%);
          border-color: #17a2b8;
        }

        .priority-card:hover {
          transform: translateX(5px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
        }

        .priority-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .priority-badge {
          padding: 0.375rem 0.875rem;
          border-radius: 20px;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .priority-badge.high {
          background: #e5534b;
          color: white;
        }

        .priority-badge.medium {
          background: #ffc107;
          color: #2c3e50;
        }

        .priority-badge.low {
          background: #17a2b8;
          color: white;
        }

        .priority-count {
          font-size: 1.5rem;
          font-weight: 800;
          color: #2c3e50;
        }

        .priority-bar {
          height: 8px;
          background: rgba(255, 255, 255, 0.6);
          border-radius: 10px;
          overflow: hidden;
          margin-bottom: 0.75rem;
        }

        .priority-fill {
          height: 100%;
          border-radius: 10px;
          transition: width 1s ease;
        }

        .priority-high .priority-fill {
          background: #e5534b;
        }

        .priority-medium .priority-fill {
          background: #ffc107;
        }

        .priority-low .priority-fill {
          background: #17a2b8;
        }

        .priority-desc {
          margin: 0;
          color: #6c757d;
          font-size: 0.875rem;
        }

        /* Categories Section */
        .categories-section {
          margin-bottom: 3rem;
        }

        .categories-list {
          display: grid;
          gap: 1rem;
        }

        .category-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1.25rem;
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
          border-radius: 12px;
          transition: all 0.3s ease;
          border: 2px solid transparent;
        }

        .category-item:hover {
          transform: translateX(5px);
          background: white;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08);
          border-color: #634e9b;
        }

        .category-rank {
          width: 40px;
          height: 40px;
          background: linear-gradient(135deg, #634e9b 0%, #8b7bb8 100%);
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1rem;
          flex-shrink: 0;
        }

        .category-info {
          flex: 1;
        }

        .category-name {
          font-size: 1rem;
          font-weight: 700;
          color: #2c3e50;
          margin: 0 0 0.5rem 0;
        }

        .category-bar {
          height: 6px;
          background: rgba(99, 78, 155, 0.1);
          border-radius: 10px;
          overflow: hidden;
        }

        .category-fill {
          height: 100%;
          background: linear-gradient(90deg, #634e9b 0%, #8b7bb8 100%);
          border-radius: 10px;
          transition: width 1s ease;
        }

        .category-count {
          font-size: 1.125rem;
          font-weight: 700;
          color: #634e9b;
          flex-shrink: 0;
        }

        /* Insights Section */
        .insights-section {
          margin-top: 3rem;
        }

        .insights-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
        }

        .insight-card {
          padding: 2rem;
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
          border-radius: 16px;
          border: 2px solid transparent;
          transition: all 0.3s ease;
        }

        .insight-card:hover {
          background: white;
          border-color: #634e9b;
          transform: translateY(-5px);
          box-shadow: 0 12px 35px rgba(99, 78, 155, 0.15);
        }

        .insight-icon {
          font-size: 2.5rem;
          margin-bottom: 1rem;
        }

        .insight-card h4 {
          font-size: 1.125rem;
          font-weight: 700;
          color: #2c3e50;
          margin: 0 0 0.75rem 0;
        }

        .insight-card p {
          color: #6c757d;
          margin: 0;
          line-height: 1.6;
          font-size: 0.9375rem;
        }

        /* Animations */
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeInDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }

        /* Responsive Design */
        @media (max-width: 768px) {
          .hero-title {
            font-size: 2rem;
          }

          .hero-subtitle {
            font-size: 1rem;
          }

          .upload-card {
            margin: 0 1rem 2rem;
          }

          .info-cards-grid {
            grid-template-columns: 1fr;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .action-bar-content {
            flex-direction: column;
            align-items: stretch;
          }

          .action-buttons {
            justify-content: center;
          }

          .insights-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </CContainer>
  );
};

export default SmartRecommendationsDashboard;

