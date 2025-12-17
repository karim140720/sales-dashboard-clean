import React, { useMemo } from 'react'
import {
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CRow,
  CCol,
  CSpinner,
  CInputGroup,
  CInputGroupText,
  CFormInput,
  CFormSelect,
  CTooltip
} from '@coreui/react'
import {
  FaEye,
  FaEdit,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaFileAlt,
  FaExternalLinkAlt,
  FaBuilding,
  FaGlobe,
  FaShoppingCart
} from 'react-icons/fa'

const VendorList = ({
  vendors,
  selected,
  onSelect,
  onSelectAll,
  searchTerm,
  filters,
  viewMode,
  onViewDetails,
  onEditVendor,
  loading = false
}) => {
  const filteredVendors = useMemo(() => {
    return vendors.filter(vendor => {
      const matchesSearch = !searchTerm ||
        vendor.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vendor.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vendor.phone?.includes(searchTerm) ||
        vendor.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vendor.city?.includes(searchTerm)

      const matchesStatus = !filters.status || vendor.status === filters.status
      const matchesPlan = !filters.plan || vendor.plan === filters.plan
      const matchesHasDocuments = !filters.hasDocuments || vendor.hasDocuments === filters.hasDocuments

      return matchesSearch && matchesStatus && matchesPlan && matchesHasDocuments
    })
  }, [vendors, searchTerm, filters])

  if (viewMode !== 'list') return null

  if (loading) {
    return (
      <div className="text-center py-4">
        <CSpinner />
        <p className="mt-2">Loading vendors...</p>
      </div>
    )
  }

  const handleSelectAll = () => {
    if (onSelectAll) {
      const allIds = filteredVendors.map(v => v.company_id)
      onSelectAll(selected.length === allIds.length ? [] : allIds)
    }
  }

  const handleSelectVendor = (vendorId) => {
    if (onSelect) {
      onSelect(vendorId)
    }
  }

  return (
    <div className="vendor-list-panel">
      <div className="list-header mb-3">
        <div className="d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center">
            <FaBuilding className="me-2 text-primary" />
            <h6 className="mb-0">
              Vendors ({filteredVendors.length})
            </h6>
          </div>
          <div className="list-controls">
            <CButton
              size="sm"
              color="outline-primary"
              onClick={handleSelectAll}
            >
              {selected.length === filteredVendors.length ? 'Deselect All' : 'Select All'}
            </CButton>
          </div>
        </div>
      </div>

      <div className="vendor-list">
        {filteredVendors.length === 0 ? (
          <div className="text-center py-4">
            <FaBuilding className="mb-2 text-muted" size={48} />
            <p className="text-muted">No vendors found matching your criteria</p>
          </div>
        ) : (
          filteredVendors.map(vendor => (
            <CCard
              key={vendor.company_id}
              className={`vendor-item mb-3 ${selected.includes(vendor.company_id) ? 'selected border-primary' : ''}`}
              onClick={() => handleSelectVendor(vendor.company_id)}
            >
              <CCardBody className="p-3">
                <div className="d-flex justify-content-between align-items-start">
                  <div className="vendor-info flex-grow-1">
                    <div className="d-flex align-items-center mb-2">
                      <h6 className="mb-0 me-2">{vendor.company}</h6>
                      <CBadge color={vendor.statusBadge.color} size="sm">
                        {vendor.statusBadge.label}
                      </CBadge>
                      <CBadge color={vendor.planBadge.color} size="sm" className="ms-1">
                        {vendor.planBadge.label}
                      </CBadge>
                    </div>

                    <div className="vendor-details mb-2">
                      {vendor.email && (
                        <div className="d-flex align-items-center mb-1">
                          <FaEnvelope className="me-2 text-muted" size={12} />
                          <span className="small">{vendor.email}</span>
                        </div>
                      )}
                      {vendor.phone && (
                        <div className="d-flex align-items-center mb-1">
                          <FaPhone className="me-2 text-muted" size={12} />
                          <span className="small">{vendor.phone}</span>
                        </div>
                      )}
                      {vendor.address && (
                        <div className="d-flex align-items-center mb-1">
                          <FaMapMarkerAlt className="me-2 text-muted" size={12} />
                          <span className="small">{vendor.address}</span>
                        </div>
                      )}
                    </div>

                    <div className="vendor-meta">
                      {vendor.formattedTimestamp && (
                        <small className="text-muted me-3">
                          Registered: {vendor.formattedTimestamp}
                        </small>
                      )}
                      {vendor.minimum_order_total && vendor.minimum_order_total > 0 && (
                        <small className="text-muted me-3">
                          Min Order: {vendor.minimum_order_total}
                        </small>
                      )}
                      {vendor.hasDocuments && (
                        <FaFileAlt className="me-1 text-primary" size={12} />
                      )}
                    </div>
                  </div>

                  <div className="vendor-actions">
                    <div className="d-flex flex-column gap-1">
                      {vendor.url && (
                        <CTooltip content="Visit Website">
                          <CButton
                            size="sm"
                            variant="outline"
                            color="primary"
                            onClick={(e) => {
                              e.stopPropagation()
                              window.open(vendor.url, '_blank')
                            }}
                          >
                            <FaGlobe size={12} />
                          </CButton>
                        </CTooltip>
                      )}
                      {vendor.storefront && (
                        <CTooltip content="Storefront">
                          <CButton
                            size="sm"
                            variant="outline"
                            color="info"
                            onClick={(e) => {
                              e.stopPropagation()
                              window.open(vendor.storefront, '_blank')
                            }}
                          >
                            <FaShoppingCart size={12} />
                          </CButton>
                        </CTooltip>
                      )}
                      <CTooltip content="View Details">
                        <CButton
                          size="sm"
                          variant="outline"
                          color="success"
                          onClick={(e) => {
                            e.stopPropagation()
                            if (onViewDetails) onViewDetails(vendor)
                          }}
                        >
                          <FaEye size={12} />
                        </CButton>
                      </CTooltip>
                      <CTooltip content="Edit Vendor">
                        <CButton
                          size="sm"
                          variant="outline"
                          color="warning"
                          onClick={(e) => {
                            e.stopPropagation()
                            if (onEditVendor) onEditVendor(vendor)
                          }}
                        >
                          <FaEdit size={12} />
                        </CButton>
                      </CTooltip>
                    </div>
                  </div>
                </div>

                {vendor.company_description && (
                  <div className="vendor-description mt-2">
                    <small className="text-muted" dangerouslySetInnerHTML={{ __html: vendor.company_description.substring(0, 100) + (vendor.company_description.length > 100 ? '...' : '') }} />
                  </div>
                )}
              </CCardBody>
            </CCard>
          ))
        )}
      </div>
    </div>
  )
}

export default VendorList
