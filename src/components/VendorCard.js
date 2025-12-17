import React from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CBadge,
  CButton,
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

const VendorCard = ({
  vendor,
  selected,
  onSelect,
  onViewDetails,
  onEditVendor
}) => {
  return (
    <CCard
      className={`vendor-card h-100 ${selected ? 'selected border-primary' : ''}`}
      onClick={() => onSelect && onSelect(vendor.company_id)}
    >
      <CCardHeader className="pb-2">
        <div className="d-flex justify-content-between align-items-start">
          <div className="d-flex align-items-center">
            <FaBuilding className="me-2 text-primary" size={16} />
            <h6 className="mb-0 text-truncate">{vendor.company}</h6>
          </div>
          <div className="d-flex gap-1">
            <CBadge color={vendor.statusBadge.color} size="sm">
              {vendor.statusBadge.label}
            </CBadge>
            <CBadge color={vendor.planBadge.color} size="sm">
              {vendor.planBadge.label}
            </CBadge>
          </div>
        </div>
      </CCardHeader>

      <CCardBody className="pt-2">
        <div className="vendor-info">
          {vendor.email && (
            <div className="d-flex align-items-center mb-2">
              <FaEnvelope className="me-2 text-muted" size={12} />
              <span className="small text-truncate">{vendor.email}</span>
            </div>
          )}

          {vendor.phone && (
            <div className="d-flex align-items-center mb-2">
              <FaPhone className="me-2 text-muted" size={12} />
              <span className="small">{vendor.phone}</span>
            </div>
          )}

          {vendor.address && (
            <div className="d-flex align-items-start mb-2">
              <FaMapMarkerAlt className="me-2 text-muted mt-1" size={12} />
              <span className="small">{vendor.address}</span>
            </div>
          )}

          <div className="vendor-meta mb-2">
            {vendor.formattedTimestamp && (
              <small className="text-muted d-block">
                Registered: {vendor.formattedTimestamp}
              </small>
            )}
            {vendor.minimum_order_total && vendor.minimum_order_total > 0 && (
              <small className="text-muted d-block">
                Min Order: {vendor.minimum_order_total}
              </small>
            )}
          </div>

          <div className="d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center">
              {vendor.hasDocuments && (
                <FaFileAlt className="text-primary me-2" size={12} />
              )}
              {vendor.url && (
                <CTooltip content="Website">
                  <span>
                    <FaGlobe className="text-info me-2" size={12} />
                  </span>
                </CTooltip>
              )}
              {vendor.storefront && (
                <CTooltip content="Storefront">
                  <span>
                    <FaShoppingCart className="text-success me-2" size={12} />
                  </span>
                </CTooltip>
              )}
            </div>

            <div className="vendor-actions d-flex gap-1">
              {vendor.storefront && (
                <CTooltip content="Visit Storefront">
                  <span>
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
                  </span>
                </CTooltip>
              )}
              <CTooltip content="View Details">
                <span>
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
                </span>
              </CTooltip>
              <CTooltip content="Edit Vendor">
                <span>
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
                </span>
              </CTooltip>
            </div>
          </div>

          {vendor.company_description && (
            <div className="vendor-description mt-2">
              <small
                className="text-muted"
                dangerouslySetInnerHTML={{
                  __html: vendor.company_description.substring(0, 80) + (vendor.company_description.length > 80 ? '...' : '')
                }}
              />
            </div>
          )}
        </div>
      </CCardBody>
    </CCard>
  )
}

export default VendorCard
