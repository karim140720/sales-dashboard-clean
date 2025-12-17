import React from 'react';
import { CCard, CCardBody, CCardHeader, CBadge, CRow, CCol } from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilCheckCircle, cilCart } from '@coreui/icons';

const ProductsList = ({ products }) => {
  if (!products || products.length === 0) {
    return (
      <CCard className="modern-empty-card">
        <CCardBody className="text-center py-5">
          <div className="empty-icon-wrapper mb-3">
            <CIcon icon={cilCart} size="xxl" />
          </div>
          <h5 className="text-muted mb-2">No products recommended</h5>
          <p className="text-muted small mb-0">No products found that match the specified criteria</p>
        </CCardBody>
      </CCard>
    );
  }

  // Group products by category; unknown/missing categories go to "N/A PRODUCTS"
  // Additionally, any product without an image is bucketed into "Not available products"
  const groupByCategory = (products) => {
    const grouped = {};
    const knownCategories = [
      'amenities',
      'furniture',
      'bedding',
      'linens',
      'paper',
      'beverages',
      'cleaning',
      'disposable',
      'bathroom',
      'electronics',
      'appliances',
      'hvac',
      'window',
      'security',
      'other'
    ];
    const notAvailableKey = 'Not available products';

    // Group products as before
    products.forEach((product) => {
      const rawCategory = product.category ? String(product.category).trim() : '';
      const normalized = rawCategory.toLowerCase();
      const hasImage = Boolean(product.img || product.image);
      const bucket = !hasImage
        ? notAvailableKey
        : (knownCategories.includes(normalized) ? normalized : 'N/A PRODUCTS');
      if (!grouped[bucket]) {
        grouped[bucket] = [];
      }
      grouped[bucket].push(product);
    });

    // If not available exists, move it to the end in display order
    if (grouped[notAvailableKey]) {
      const { [notAvailableKey]: notAvailableProducts, ...rest } = grouped;
      return { ...rest, [notAvailableKey]: notAvailableProducts };
    }
    return grouped;
  };

  // Category names originally in Arabic with emoji icons
  // Kept the Arabic labels as static strings directly
  const categoryNames = {
    'amenities': ' مستلزمات الضيافة',
    'furniture': ' الأثاث والمراتب',
    'bedding': 'المفروشات وأغطية الأسرة',
    'linens': 'المناشف والأقمشة',
    'paper': 'المناديل الورقية',
    'beverages': 'المشروبات',
    'cleaning': 'مواد التنظيف',
    'disposable': 'المستهلكات',
    'bathroom': 'أدوات الحمام',
    'electronics': 'الأجهزة الإلكترونية',
    'appliances': 'الأجهزة الكهربائية',
    'hvac': 'التكييف والتبريد',
    'window': 'الستائر والنوافذ',
    'security': 'الأمن والحماية',
    'other': 'منتجات أخرى',
    'Not available products': 'منتجات غير متاحة',
    'N/A PRODUCTS': 'غير مصنفة'
  };

  const groupedProducts = groupByCategory(products);

  // Helpers for insights rendering
  const escapeHtml = (unsafe) => (
    unsafe
      ?.replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;') || ''
  );

  const buildHighlightHtml = (text, terms = []) => {
    if (!text) return '';
    const safe = escapeHtml(text);
    if (!terms.length) return safe;
    try {
      const unique = Array.from(new Set(terms.filter(Boolean).map(t => t.trim()).filter(t => t.length > 2)));
      const pattern = new RegExp(`(${unique.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
      return safe.replace(pattern, '<mark>$1</mark>');
    } catch {
      return safe;
    }
  };
  const imgUrl = 'https://i.postimg.cc/L6kmHnf4/image.png';

  const shortText = (t, max = 140) => {
    if (!t) return '';
    const s = String(t).trim().replace(/\s+/g, ' ');
    return s.length > max ? s.slice(0, max - 1) + '…' : s;
  };

  return (
    <>
      {Object.entries(groupedProducts).map(([category, categoryProducts]) => (
        <CCard key={category} className="modern-results-card mb-4">
          <CCardHeader className="modern-header category-header">
            <div className="d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center">
                <div className="header-icon-wrapper me-3">
                  <CIcon icon={cilCart} size="lg" />
                </div>
                <div>
                  {/* Directly render the Arabic category name */}
                  <h4 className="mb-0 fw-bold">{categoryNames[category] || category}</h4>
                  <small className="text-white-50">{categoryProducts.length} Product</small>
                </div>
              </div>
            </div>
          </CCardHeader>
          <CCardBody className="modern-body">
            <CRow className="g-4">
              {categoryProducts.map((product, index) => {
                const imgUrl = product.img || product.image || '';
                // Create unique key combining multiple properties
                const uniqueKey = `${category}-${product.product_code || product.id || product.genericId}-${index}`;
                return (
                  <CCol key={uniqueKey} xs={12} sm={6} md={4} lg={3}>
                <div className="modern-product-card">
                  {/* Product Image */}
                  <div className="product-image-wrapper">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={product.name}
                        className="product-image"
                        onError={e => { 
                          e.target.onerror = null; 
                          e.target.style.display = 'none';
                          if (e.target.nextElementSibling) {
                            e.target.nextElementSibling.style.display = 'flex';
                          }
                        }}
                      />
                    ) : null}
                    <div className={`product-placeholder ${imgUrl ? 'd-none' : ''}`}>
                      <CIcon icon={cilCart} size="xl" />
                      {/* If image is missing, show 'No Image' with tooltip if available */}
                      {!imgUrl && product.image_url && (
                        <span
                          className="no-image-tooltip"
                          title={product.image_url}
                          style={{ fontSize: '0.9em', color: '#aaa', marginTop: 6, display: 'block' }}
                        >
                          No Image
                        </span>
                      )}
                    </div>
                    {/* Confidence Badge - Floating */}
                    {product.confidence !== undefined && (
                      <div className="confidence-badge-floating">
                        <CBadge 
                          color={
                            product.confidence >= 0.9 ? 'success' : 
                            product.confidence >= 0.75 ? 'info' : 
                            product.confidence >= 0.6 ? 'warning' : 'secondary'
                          }
                          className="px-2 py-1"
                        >
                          {Math.round(product.confidence * 100)}%
                        </CBadge>
                      </div>
                    )}
                  </div>

                  {/* Product Content */}
                  <div className="product-content">
                    {/* Product Code */}
                    {product.product_code && (
                      <div className="product-code mb-2">
                        {product.product_code}
                      </div>
                    )}

                    {/* Product Name */}
                    <h5 className="product-title">{product.name}</h5>

                    {/* Category Badge */}
                    <div className="mb-3">
                      <CBadge color="primary" className="category-badge">{product.category || 'عام'}</CBadge>
                    </div>

                    {/* Product Description */}
                    <p className="product-description">{product.primaryReason}</p>
                  </div>
                </div>
                  </CCol>
                );
              })}
            </CRow>
          </CCardBody>
        </CCard>
      ))}

      <style>{`
        /* Modern Card Styling */
        .modern-results-card {
          border: none;
          border-radius: 20px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          overflow: hidden;
          margin-bottom: 2rem;
        }

        .modern-empty-card {
          border: none;
          border-radius: 20px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          margin-bottom: 2rem;
        }

        .empty-icon-wrapper {
          width: 80px;
          height: 80px;
          margin: 0 auto;
          border-radius: 50%;
          background: linear-gradient(135deg, #634e9b 0%, #8b7bb8 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 8px 25px rgba(99, 78, 155, 0.25);
        }

        .modern-header {
          background: linear-gradient(135deg, #634e9b 0%, #8b7bb8 100%);
          border: none;
          padding: 1.5rem 2rem;
          color: white;
        }

        .category-header {
          background: linear-gradient(135deg, #634e9b 0%, #8b7bb8 100%);
        }

        .header-icon-wrapper {
          width: 50px;
          height: 50px;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(10px);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
        }

        .modern-body {
          padding: 2rem;
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
        }

        /* Product Card */
        .modern-product-card {
          background: white;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          height: 100%;
          display: flex;
          flex-direction: column;
          border: 2px solid transparent;
        }

        .modern-product-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 12px 40px rgba(99, 78, 155, 0.2);
          border-color: #634e9b;
        }

        /* Product Image */
        .product-image-wrapper {
          position: relative;
          width: 100%;
          height: 250px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .product-image {
          width: 100%;
          height: 100%;
          object-fit: contain;
          padding: 10px;
          transition: transform 0.3s ease;
        }

        .modern-product-card:hover .product-image {
          transform: scale(1.05);
        }

        .product-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #adb5bd;
          font-size: 0.875rem;
          height: 100%;
        }

        .confidence-badge-floating {
          position: absolute;
          top: 12px;
          left: 12px;
          z-index: 10;
        }

        .confidence-badge-floating .badge {
          backdrop-filter: blur(10px);
          font-weight: 600;
          font-size: 0.75rem;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        }

        /* Product Content */
        .product-content {
          padding: 1.5rem;
          flex-grow: 1;
          display: flex;
          flex-direction: column;
        }

        .product-code {
          color: #634e9b;
          direction: rtl;
          font-weight: 700;
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .product-title {
          direction: rtl;
          font-size: 1.1rem;
          font-weight: 700;
          color: #2c3e50;
          margin-bottom: 0.75rem;
          line-height: 1.4;
          min-height: 2.8rem;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .category-badge {
          direction: rtl;
          font-size: 0.75rem;
          padding: 0.4rem 0.8rem;
          border-radius: 20px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .product-description {
          direction: rtl;
          color: #6c757d;
          font-size: 0.875rem;
          line-height: 1.6;
          margin-bottom: 1rem;
          flex-grow: 1;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        /* Modern Details/Expandable */
        .product-details {
          border-top: 1px solid #e9ecef;
          padding-top: 1rem;
          margin-top: auto;
        }

        .modern-details {
          direction: rtl;
          margin-bottom: 0.5rem;
        }

        .modern-details:last-of-type {
          margin-bottom: 0;
        }

        .details-summary {
          direction: rtl;
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 8px;
          font-size: 0.813rem;
          font-weight: 600;
          color: #634e9b;
          background: rgba(99, 78, 155, 0.05);
          transition: all 0.2s ease;
          user-select: none;
          list-style: none;
          display: flex;
          align-items: center;
        }

        .details-summary::-webkit-details-marker {
          display: none;
        }

        .details-summary::before {
          content: '◀';
          margin-left: 8px;
          font-size: 0.75rem;
          transition: transform 0.2s ease;
          display: inline-block;
        }

        .modern-details[open] .details-summary::before {
          transform: rotate(-90deg);
        }

        .details-summary:hover {
          background: rgba(99, 78, 155, 0.1);
          transform: translateX(-2px);
        }

        .details-summary.analysis {
          color: #2eb85c;
          background: rgba(46, 184, 92, 0.05);
        }

        .details-summary.analysis:hover {
          background: rgba(46, 184, 92, 0.1);
        }

        .details-content {
          margin-top: 0.5rem;
          padding: 0.75rem;
          border-radius: 8px;
          font-size: 0.813rem;
          line-height: 1.6;
          animation: slideDown 0.2s ease;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .primary-text {
          background: rgba(99, 78, 155, 0.05);
          border-right: 3px solid #634e9b;
          color: #495057;
        }

        .analysis-text {
          background: rgba(46, 184, 92, 0.05);
          border-right: 3px solid #2eb85c;
          color: #495057;
        }

        .count-badge {
          margin-top: 0.75rem;
          padding: 0.5rem;
          background: rgba(99, 78, 155, 0.05);
          border-radius: 8px;
          text-align: center;
          color: #634e9b;
          font-weight: 600;
        }

        /* Insight Cards */
        .mini-insight { border:1px solid #eef0f2; border-radius:12px; padding:.75rem 1rem; background:#fff; box-shadow:0 2px 10px rgba(0,0,0,.04); }
        .mini-header { font-weight:800; font-size:.95rem; color:#2eb85c; margin-bottom:.5rem; }
        .mini-list { margin:0; padding-inline-start:1rem; }
        .mini-list li {   direction: rtl; margin-bottom:.35rem; font-size:.92rem; color:#495057; }
        .mini-list strong { color:#2c3e50; }

        /* Responsive Design - Mobile First Approach */
        @media (max-width: 768px) {
          .modern-results-card {
            border-radius: 16px;
            margin-bottom: 1.5rem;
          }

          .modern-empty-card {
            border-radius: 16px;
            margin-bottom: 1.5rem;
          }

          .modern-header {
            padding: 1rem 1.25rem;
          }

          .modern-body {
            padding: 1rem;
          }

          .product-content {
            padding: 1rem;
          }

          .product-title {
            font-size: 1rem;
            min-height: 2.4rem;
          }

          .product-image-wrapper {
            height: 200px;
          }

          .empty-icon-wrapper {
            width: 60px;
            height: 60px;
          }

          .header-icon-wrapper {
            width: 40px;
            height: 40px;
          }

          .product-code {
            font-size: 0.7rem;
          }

          .product-description {
            font-size: 0.8rem;
            line-height: 1.5;
          }

          .category-badge {
            font-size: 0.7rem;
            padding: 0.35rem 0.7rem;
          }

          .confidence-badge-floating {
            top: 8px;
            left: 8px;
          }

          .confidence-badge-floating .badge {
            font-size: 0.65rem;
            padding: 0.25rem 0.5rem;
          }
        }

        @media (max-width: 480px) {
          .modern-header {
            padding: 0.875rem 1rem;
          }

          .modern-body {
            padding: 0.875rem;
          }

          .product-content {
            padding: 0.875rem;
          }

          .product-title {
            font-size: 0.9rem;
            min-height: 2.2rem;
          }

          .product-image-wrapper {
            height: 180px;
          }

          .empty-icon-wrapper {
            width: 50px;
            height: 50px;
          }

          .product-code {
            font-size: 0.65rem;
          }

          .product-description {
            font-size: 0.75rem;
            line-height: 1.5;
          }

          .category-badge {
            font-size: 0.65rem;
            padding: 0.3rem 0.6rem;
          }

          .modern-product-card:hover {
            transform: translateY(-4px);
          }

          .product-image {
            padding: 8px;
          }
        }
      `}</style>
    </>
  );
};

export default ProductsList;
