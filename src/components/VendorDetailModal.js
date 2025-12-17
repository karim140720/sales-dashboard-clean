import React from 'react'
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CButton,
  CRow,
  CCol,
  CBadge,
  CCard,
  CCardBody,
  CCardHeader,
  CListGroup,
  CListGroupItem,
  CTooltip
} from '@coreui/react'
import {
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaGlobe,
  FaShoppingCart,
  FaCalendarAlt,
  FaCreditCard,
  FaFileAlt,
  FaDownload,
  FaExternalLinkAlt,
  FaBuilding,
  FaIdBadge,
  FaClock,
  FaDollarSign,
  FaBox,
  FaTruck
} from 'react-icons/fa'

const VendorDetailModal = ({ vendor, visible, onClose, onEdit }) => {
  if (!vendor) return null

  const formatTimestamp = (timestamp) => {
    if (!timestamp || timestamp === '0') return 'N/A'
    return new Date(parseInt(timestamp)).toLocaleString()
  }

  const formatCurrency = (amount) => {
    return amount && amount > 0 ? `${amount}` : 'N/A'
  }

  const parseFields = (fieldsString) => {
    try {
      if (typeof fieldsString === 'object') return fieldsString
      return JSON.parse(fieldsString || '{}')
    } catch {
      return {}
    }
  }

  const parsedFields = parseFields(vendor.fields)

  return (
    <CModal
      size="xl"
      visible={visible}
      onClose={onClose}
      backdrop="static"
      scrollable
    >
      <CModalHeader>
        <CModalTitle className="d-flex align-items-center">
          <FaBuilding className="me-2 text-primary" />
          {vendor.company}
          <div className="ms-2">
            <CBadge color={vendor.statusBadge.color} className="me-1">
              {vendor.statusBadge.label}
            </CBadge>
            <CBadge color={vendor.planBadge.color}>
              {vendor.planBadge.label}
            </CBadge>
          </div>
        </CModalTitle>
      </CModalHeader>

      <CModalBody className="p-0">
        <div className="vendor-details-content">
          {/* Basic Information */}
          <CCard className="border-0">
            <CCardHeader className="bg-light">
              <h6 className="mb-0">Basic Information</h6>
            </CCardHeader>
            <CCardBody>
              <CRow>
                <CCol md={6}>
                  <CListGroup flush>
                    <CListGroupItem className="px-0">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted">Company ID:</span>
                        <strong>{vendor.company_id}</strong>
                      </div>
                    </CListGroupItem>
                    <CListGroupItem className="px-0">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted">Language:</span>
                        <CBadge color="secondary">{vendor.lang_code?.toUpperCase()}</CBadge>
                      </div>
                    </CListGroupItem>
                    <CListGroupItem className="px-0">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted">Tax Number:</span>
                        <strong>{vendor.tax_number || 'N/A'}</strong>
                      </div>
                    </CListGroupItem>
                    <CListGroupItem className="px-0">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted">Plan:</span>
                        <CBadge color={vendor.planBadge.color}>{vendor.planBadge.label}</CBadge>
                      </div>
                    </CListGroupItem>
                  </CListGroup>
                </CCol>
                <CCol md={6}>
                  <CListGroup flush>
                    <CListGroupItem className="px-0">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted">Registration Date:</span>
                        <div className="d-flex align-items-center">
                          <FaCalendarAlt className="me-1 text-muted" size={12} />
                          <span>{vendor.formattedTimestamp}</span>
                        </div>
                      </div>
                    </CListGroupItem>
                    <CListGroupItem className="px-0">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted">Min Order Total:</span>
                        <div className="d-flex align-items-center">
                          <FaDollarSign className="me-1 text-muted" size={12} />
                          <span>{formatCurrency(vendor.minimum_order_total)}</span>
                        </div>
                      </div>
                    </CListGroupItem>
                    <CListGroupItem className="px-0">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted">Min Order Amount:</span>
                        <div className="d-flex align-items-center">
                          <FaCreditCard className="me-1 text-muted" size={12} />
                          <span>{formatCurrency(vendor.cp_min_order_amount)}</span>
                        </div>
                      </div>
                    </CListGroupItem>
                    <CListGroupItem className="px-0">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted">Status:</span>
                        <CBadge color={vendor.statusBadge.color}>{vendor.statusBadge.label}</CBadge>
                      </div>
                    </CListGroupItem>
                  </CListGroup>
                </CCol>
              </CRow>
            </CCardBody>
          </CCard>

          {/* Contact Information */}
          <CCard className="border-0 mt-3">
            <CCardHeader className="bg-light">
              <h6 className="mb-0">Contact Information</h6>
            </CCardHeader>
            <CCardBody>
              <CRow>
                <CCol md={6}>
                  <CListGroup flush>
                    <CListGroupItem className="px-0">
                      <div className="d-flex align-items-center">
                        <FaEnvelope className="me-3 text-primary" size={16} />
                        <div>
                          <div className="text-muted small">Email</div>
                          <div>{vendor.email || 'N/A'}</div>
                        </div>
                      </div>
                    </CListGroupItem>
                    <CListGroupItem className="px-0">
                      <div className="d-flex align-items-center">
                        <FaPhone className="me-3 text-success" size={16} />
                        <div>
                          <div className="text-muted small">Phone</div>
                          <div>{vendor.phone || 'N/A'}</div>
                        </div>
                      </div>
                    </CListGroupItem>
                  </CListGroup>
                </CCol>
                <CCol md={6}>
                  <CListGroup flush>
                    <CListGroupItem className="px-0">
                      <div className="d-flex align-items-center">
                        <FaMapMarkerAlt className="me-3 text-warning" size={16} />
                        <div>
                          <div className="text-muted small">Address</div>
                          <div>{vendor.address || 'N/A'}</div>
                        </div>
                      </div>
                    </CListGroupItem>
                    <CListGroupItem className="px-0">
                      <div className="d-flex align-items-center">
                        <FaIdBadge className="me-3 text-info" size={16} />
                        <div>
                          <div className="text-muted small">Location</div>
                          <div>{vendor.city && vendor.state ? `${vendor.city}, ${vendor.state}` : 'N/A'}</div>
                        </div>
                      </div>
                    </CListGroupItem>
                  </CListGroup>
                </CCol>
              </CRow>
            </CCardBody>
          </CCard>

          {/* Online Presence */}
          {(vendor.url || vendor.storefront || vendor.secure_storefront) && (
            <CCard className="border-0 mt-3">
              <CCardHeader className="bg-light">
                <h6 className="mb-0">Online Presence</h6>
              </CCardHeader>
              <CCardBody>
                <CRow>
                  {vendor.url && (
                    <CCol md={4}>
                      <div className="d-flex align-items-center mb-2">
                        <FaGlobe className="me-2 text-primary" size={16} />
                        <span className="small text-muted">Website:</span>
                      </div>
                      <div className="d-flex align-items-center justify-content-between">
                        <span className="text-truncate">{vendor.url}</span>
                        <CButton
                          size="sm"
                          variant="outline"
                          color="primary"
                          onClick={() => window.open(vendor.url, '_blank')}
                        >
                          <FaExternalLinkAlt size={12} />
                        </CButton>
                      </div>
                    </CCol>
                  )}
                  {vendor.storefront && (
                    <CCol md={4}>
                      <div className="d-flex align-items-center mb-2">
                        <FaShoppingCart className="me-2 text-success" size={16} />
                        <span className="small text-muted">Storefront:</span>
                      </div>
                      <div className="d-flex align-items-center justify-content-between">
                        <span className="text-truncate">{vendor.storefront}</span>
                        <CButton
                          size="sm"
                          variant="outline"
                          color="success"
                          onClick={() => window.open(vendor.storefront, '_blank')}
                        >
                          <FaExternalLinkAlt size={12} />
                        </CButton>
                      </div>
                    </CCol>
                  )}
                  {vendor.secure_storefront && vendor.secure_storefront !== vendor.storefront && (
                    <CCol md={4}>
                      <div className="d-flex align-items-center mb-2">
                        <FaShoppingCart className="me-2 text-info" size={16} />
                        <span className="small text-muted">Secure Storefront:</span>
                      </div>
                      <div className="d-flex align-items-center justify-content-between">
                        <span className="text-truncate">{vendor.secure_storefront}</span>
                        <CButton
                          size="sm"
                          variant="outline"
                          color="info"
                          onClick={() => window.open(vendor.secure_storefront, '_blank')}
                        >
                          <FaExternalLinkAlt size={12} />
                        </CButton>
                      </div>
                    </CCol>
                  )}
                </CRow>
              </CCardBody>
            </CCard>
          )}

          {/* Documents */}
          {vendor.hasDocuments && Object.keys(parsedFields).length > 0 && (
            <CCard className="border-0 mt-3">
              <CCardHeader className="bg-light">
                <h6 className="mb-0">Documents</h6>
              </CCardHeader>
              <CCardBody>
                <CRow>
                  {Object.entries(parsedFields).map(([fieldId, fieldData]) => {
                    if (typeof fieldData === 'object' && fieldData.link) {
                      return (
                        <CCol key={fieldId} md={6} className="mb-2">
                          <div className="d-flex align-items-center justify-content-between p-2 border rounded">
                            <div className="d-flex align-items-center">
                              <FaFileAlt className="me-2 text-primary" size={16} />
                              <div>
                                <div className="small fw-bold">{fieldData.file_name || `Document ${fieldId}`}</div>
                                <div className="small text-muted">{fieldData.file_type}</div>
                              </div>
                            </div>
                            <CButton
                              size="sm"
                              variant="outline"
                              color="primary"
                              onClick={() => window.open(fieldData.link, '_blank')}
                            >
                              <FaDownload size={12} />
                            </CButton>
                          </div>
                        </CCol>
                      )
                    }
                    return null
                  })}
                </CRow>
              </CCardBody>
            </CCard>
          )}

          {/* Additional Information */}
          <CCard className="border-0 mt-3">
            <CCardHeader className="bg-light">
              <h6 className="mb-0">Additional Information</h6>
            </CCardHeader>
            <CCardBody>
              <CRow>
                <CCol md={6}>
                  <CListGroup flush>
                    <CListGroupItem className="px-0">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted">Shipping Method:</span>
                        <span>{vendor.shippings || 'N/A'}</span>
                      </div>
                    </CListGroupItem>
                    <CListGroupItem className="px-0">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted">Pricing Display:</span>
                        <span>{vendor.show_product_price || 'N/A'}</span>
                      </div>
                    </CListGroupItem>
                    <CListGroupItem className="px-0">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted">Countries List:</span>
                        <CBadge color={vendor.countries_list === 'Y' ? 'success' : 'secondary'}>
                          {vendor.countries_list === 'Y' ? 'Enabled' : 'Disabled'}
                        </CBadge>
                      </div>
                    </CListGroupItem>
                  </CListGroup>
                </CCol>
                <CCol md={6}>
                  <CListGroup flush>
                    <CListGroupItem className="px-0">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted">Pre-Moderation:</span>
                        <CBadge color={vendor.pre_moderation === 'Y' ? 'warning' : 'success'}>
                          {vendor.pre_moderation === 'Y' ? 'Enabled' : 'Disabled'}
                        </CBadge>
                      </div>
                    </CListGroupItem>
                    <CListGroupItem className="px-0">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted">Grace Period Start:</span>
                        <span>{formatTimestamp(vendor.grace_period_start)}</span>
                      </div>
                    </CListGroupItem>
                    <CListGroupItem className="px-0">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted">Last Suspended:</span>
                        <span>{formatTimestamp(vendor.last_time_suspended)}</span>
                      </div>
                    </CListGroupItem>
                  </CListGroup>
                </CCol>
              </CRow>

              {vendor.company_description && (
                <div className="mt-3">
                  <h6 className="text-muted">Company Description</h6>
                  <div dangerouslySetInnerHTML={{ __html: vendor.company_description }} />
                </div>
              )}
            </CCardBody>
          </CCard>
        </div>
      </CModalBody>

      <CModalFooter>
        <CButton color="primary" onClick={() => onEdit && onEdit(vendor)}>
          Edit Vendor
        </CButton>
        <CButton color="secondary" onClick={onClose}>
          Close
        </CButton>
      </CModalFooter>
    </CModal>
  )
}

export default VendorDetailModal
