import React, { useState, useEffect, useMemo } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CRow,
  CCol,
  CButton,
  CFormSelect,
  CInputGroup,
  CInputGroupText,
  CFormInput,
  CBadge,
  CSpinner,
  CAlert,
  CNav,
  CNavItem,
  CNavLink,
  CTabContent,
  CTabPane,
  CTooltip
} from '@coreui/react'
import {
  FaSearch,
  FaFilter,
  FaBuilding,
  FaList,
  FaThLarge,
  FaEye,
  FaEdit,
  FaDownload,
  FaPlus,
  FaSync,
  FaFileExcel
} from 'react-icons/fa'

import vendorService from '../../services/vendorService'
import VendorList from '../../components/VendorList'
import VendorCard from '../../components/VendorCard'
import VendorDetailModal from '../../components/VendorDetailModal'
import '../../styles/modern-page.css'; // Modern styling
import VendorActions from '../../components/VendorActions'
import '../../components/Vendors.css'

const VendorsModern = () => {
  const [vendors, setVendors] = useState([])
  const [filteredVendors, setFilteredVendors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selected, setSelected] = useState([])
  const [viewMode, setViewMode] = useState('list')
  const [selectedVendor, setSelectedVendor] = useState(null)
  const [detailModalVisible, setDetailModalVisible] = useState(false)
  const [stats, setStats] = useState({})

  // Filter states
  const [filters, setFilters] = useState({
    status: '',
    plan: '',
    hasDocuments: ''
  })

  // Load vendors data
  useEffect(() => {
    loadVendors()
  }, [])

  // Update filtered vendors when search or filters change
  useEffect(() => {
    let filtered = vendors

    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(vendor =>
        vendor.company?.toLowerCase().includes(term) ||
        vendor.email?.toLowerCase().includes(term) ||
        vendor.phone?.includes(term) ||
        vendor.address?.toLowerCase().includes(term) ||
        vendor.tax_number?.includes(term)
      )
    }

    // Apply status filter
    if (filters.status) {
      filtered = filtered.filter(v => v.status === filters.status)
    }

    // Apply plan filter
    if (filters.plan) {
      filtered = filtered.filter(v => v.plan === filters.plan)
    }

    // Apply documents filter
    if (filters.hasDocuments !== '') {
      const hasDocs = filters.hasDocuments === 'true'
      filtered = filtered.filter(v => v.hasDocuments === hasDocs)
    }

    setFilteredVendors(filtered)
  }, [vendors, searchTerm, filters])

  const loadVendors = async () => {
    try {
      setLoading(true)
      setError(null)

      // Load vendors from Google Sheets
      await vendorService.loadVendors()

      const vendorData = vendorService.getAllVendors()
      const vendorStats = vendorService.getVendorStats()

      setVendors(vendorData)
      setStats(vendorStats)
    } catch (err) {
      setError('Failed to load vendors. Please try again.')
      console.error('Error loading vendors:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSelectAll = (vendorIds) => {
    setSelected(vendorIds)
  }

  const handleSelectVendor = (vendorId) => {
    setSelected(prev =>
      prev.includes(vendorId)
        ? prev.filter(id => id !== vendorId)
        : [...prev, vendorId]
    )
  }

  const handleViewDetails = (vendor) => {
    setSelectedVendor(vendor)
    setDetailModalVisible(true)
  }

  const handleEditVendor = (vendor) => {
    // TODO: Implement edit functionality
    console.log('Edit vendor:', vendor)
  }

  const handleExport = () => {
    const vendorsToExport = selected.length > 0
      ? vendors.filter(v => selected.includes(v.company_id))
      : filteredVendors

    const csvContent = [
      // Header
      ['Company ID', 'Company Name', 'Email', 'Phone', 'Address', 'City', 'State', 'Country', 'Status', 'Plan', 'Registration Date', 'Min Order Total', 'Tax Number'].join(','),
      // Data rows
      ...vendorsToExport.map(v => [
        v.company_id,
        `"${v.company}"`,
        v.email,
        v.phone,
        `"${v.address || ''}"`,
        v.city,
        v.state,
        v.country,
        v.status,
        v.plan,
        v.formattedTimestamp,
        v.minimum_order_total || '',
        v.tax_number
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `vendors_${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  const handleStatusChange = async (vendorIds, newStatus) => {
    try {
      setLoading(true)
      // TODO: Implement actual API call
      console.log('Changing status for vendors:', vendorIds, 'to:', newStatus)

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Update local state
      setVendors(prev => prev.map(v =>
        vendorIds.includes(v.company_id)
          ? { ...v, status: newStatus }
          : v
      ))

      setSelected([])
      // Show success message (you might want to use a toast notification here)
      alert(`Successfully updated ${vendorIds.length} vendor(s) to ${newStatus === 'A' ? 'Active' : newStatus === 'D' ? 'Disabled' : 'New'} status`)
    } catch (error) {
      console.error('Error updating vendor status:', error)
      alert('Failed to update vendor status. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleBulkEdit = (vendorIds) => {
    // TODO: Implement bulk edit modal/page
    console.log('Bulk edit vendors:', vendorIds)
    alert('Bulk edit functionality will be implemented here')
  }

  const handleDelete = async (vendorIds) => {
    try {
      setLoading(true)
      // TODO: Implement actual API call
      console.log('Deleting vendors:', vendorIds)

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Update local state
      setVendors(prev => prev.filter(v => !vendorIds.includes(v.company_id)))
      setSelected([])

      // Show success message
      alert(`Successfully deleted ${vendorIds.length} vendor(s)`)
    } catch (error) {
      console.error('Error deleting vendors:', error)
      alert('Failed to delete vendors. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const clearFilters = () => {
    setSearchTerm('')
    setFilters({
      status: '',
      plan: '',
      hasDocuments: ''
    })
  }

  const getStatusOptions = () => [
    { value: '', label: 'All Statuses' },
    { value: 'A', label: 'Active' },
    { value: 'D', label: 'Disabled' },
    { value: 'N', label: 'New' }
  ]

  const getPlanOptions = () => [
    { value: '', label: 'All Plans' },
    { value: 'cost', label: 'Cost Plan' },
    { value: 'selling', label: 'Selling Plan' }
  ]

  const getDocumentOptions = () => [
    { value: '', label: 'All Vendors' },
    { value: 'true', label: 'With Documents' },
    { value: 'false', label: 'Without Documents' }
  ]

  return (
    <div className="vendors-page">
      <CRow>
        <CCol xs={12}>
          <div className="modern-card">
            <div className="modern-card"Header className="d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center">
                <FaBuilding className="me-2 text-primary" />
                <h4 className="mb-0">Vendor Management</h4>
              </div>
              <div className="d-flex gap-2">
                <CTooltip content="Refresh">
                  <button className="modern-btn" color="outline-secondary"
                    size="sm"
                    onClick={loadVendors}
                    disabled={loading}
                  >
                    <FaSync className={loading ? 'fa-spin' : ''} />
                  </button>
                </CTooltip>
                <CTooltip content="Export">
                  <button className="modern-btn" color="outline-success"
                    size="sm"
                    onClick={handleExport}
                  >
                    <FaFileExcel />
                  </button>
                </CTooltip>
              </div>
            </div>

            <div className="modern-card"Body>
              {/* Stats Cards */}
              <CRow className="mb-4">
                <CCol md={3} sm={6} className="mb-3">
                  <div className="text-center border-primary modern-card">
                    <div className="modern-card"Body className="p-3">
                      <div className="fs-4 fw-bold text-primary">{stats.total || 0}</div>
                      <div className="small text-muted">Total Vendors</div>
                    </div>
                  </div>
                </CCol>
                <CCol md={3} sm={6} className="mb-3">
                  <div className="text-center border-success modern-card">
                    <div className="modern-card"Body className="p-3">
                      <div className="fs-4 fw-bold text-success">{stats.active || 0}</div>
                      <div className="small text-muted">Active</div>
                    </div>
                  </div>
                </CCol>
                <CCol md={3} sm={6} className="mb-3">
                  <div className="text-center border-danger modern-card">
                    <div className="modern-card"Body className="p-3">
                      <div className="fs-4 fw-bold text-danger">{stats.disabled || 0}</div>
                      <div className="small text-muted">Disabled</div>
                    </div>
                  </div>
                </CCol>
                <CCol md={3} sm={6} className="mb-3">
                  <div className="text-center border-info modern-card">
                    <div className="modern-card"Body className="p-3">
                      <div className="fs-4 fw-bold text-info">{stats.withDocuments || 0}</div>
                      <div className="small text-muted">With Documents</div>
                    </div>
                  </div>
                </CCol>
              </CRow>

              {/* Search and Filters */}
              <CRow className="mb-3">
                <CCol md={4}>
                  <CInputGroup>
                    <CInputGroupText>
                      <FaSearch />
                    </CInputGroupText>
                    <CFormInput
                      placeholder="Search vendors..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </CInputGroup>
                </CCol>
                <CCol md={2}>
                  <select className="modern-select" value={filters.status}
                    onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                  >
                    {getStatusOptions().map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </CCol>
                <CCol md={2}>
                  <select className="modern-select" value={filters.plan}
                    onChange={(e) => setFilters(prev => ({ ...prev, plan: e.target.value }))}
                  >
                    {getPlanOptions().map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </CCol>
                <CCol md={2}>
                  <select className="modern-select" value={filters.hasDocuments}
                    onChange={(e) => setFilters(prev => ({ ...prev, hasDocuments: e.target.value }))}
                  >
                    {getDocumentOptions().map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </CCol>
                <CCol md={2}>
                  <div className="d-flex gap-1">
                    <button className="modern-btn" color="outline-secondary"
                      size="sm"
                      onClick={clearFilters}
                    >
                      Clear
                    </button>
                    <div className="d-flex border rounded">
                      <button className="modern-btn" color={viewMode === 'list' ? 'primary' : 'outline-primary'}
                        size="sm"
                        className="rounded-0"
                        onClick={() => setViewMode('list')}
                      >
                        <FaList />
                      </button>
                      <button className="modern-btn" color={viewMode === 'card' ? 'primary' : 'outline-primary'}
                        size="sm"
                        className="rounded-0"
                        onClick={() => setViewMode('card')}
                      >
                        <FaThLarge />
                      </button>
                    </div>
                  </div>
                </CCol>
              </CRow>

              {/* Active Filters Display */}
              {(searchTerm || filters.status || filters.plan || filters.hasDocuments) && (
                <CRow className="mb-3">
                  <CCol>
                    <div className="d-flex gap-2 flex-wrap">
                      <span className="text-muted small">Active filters:</span>
                      {searchTerm && (
                        <span className="modern-badge" key="search" color="primary">Search: {searchTerm}</span>
                      )}
                      {filters.status && (
                        <span className="modern-badge" key="status" color="info">Status: {filters.status}</span>
                      )}
                      {filters.plan && (
                        <span className="modern-badge" key="plan" color="success">Plan: {filters.plan}</span>
                      )}
                      {filters.hasDocuments && (
                        <span className="modern-badge" key="documents" color="warning">Documents: {filters.hasDocuments === 'true' ? 'With' : 'Without'}</span>
                      )}
                    </div>
                  </CCol>
                </CRow>
              )}

              {/* Error Display */}
              {error && (
                <div className="modern-alert modern-alert-danger mb-3">
                  {error}
                </div>
              )}

              {/* Bulk Actions */}
              <VendorActions
                selectedVendors={selected}
                onStatusChange={handleStatusChange}
                onBulkEdit={handleBulkEdit}
                onExport={handleExport}
                onDelete={handleDelete}
                loading={loading}
              />

              {/* Vendors Display */}
              {loading ? (
                <div className="text-center py-5">
                  <div className="modern-spinner"></div>
                  <p className="mt-2 text-muted">Loading vendors...</p>
                </div>
              ) : (
                <>
                  {viewMode === 'list' ? (
                    <VendorList
                      vendors={filteredVendors}
                      selected={selected}
                      onSelect={handleSelectVendor}
                      onSelectAll={handleSelectAll}
                      searchTerm={searchTerm}
                      filters={filters}
                      viewMode={viewMode}
                      onViewDetails={handleViewDetails}
                      onEditVendor={handleEditVendor}
                      loading={loading}
                    />
                  ) : (
                    <CRow>
                      {filteredVendors.map(vendor => (
                        <CCol key={vendor.company_id} md={6} lg={4} className="mb-3">
                          <VendorCard
                            vendor={vendor}
                            selected={selected.includes(vendor.company_id)}
                            onSelect={handleSelectVendor}
                            onViewDetails={handleViewDetails}
                            onEditVendor={handleEditVendor}
                          />
                        </CCol>
                      ))}
                    </CRow>
                  )}

                  {filteredVendors.length === 0 && !loading && (
                    <div className="text-center py-5">
                      <FaBuilding className="mb-3 text-muted" size={48} />
                      <h5 className="text-muted">No vendors found</h5>
                      <p className="text-muted">Try adjusting your search criteria or filters</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </CCol>
      </CRow>

      {/* Vendor Detail Modal */}
      <VendorDetailModal
        vendor={selectedVendor}
        visible={detailModalVisible}
        onClose={() => {
          setDetailModalVisible(false)
          setSelectedVendor(null)
        }}
        onEdit={handleEditVendor}
      />
    </div>
  )
}

export default VendorsModern
