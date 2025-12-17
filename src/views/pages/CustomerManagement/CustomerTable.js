import React, { useState, useEffect } from 'react'
import {
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CButton,
  CAvatar,
  CBadge,
  CPagination,
  CPaginationItem,
  CModal,
  CModalHeader,
  CModalBody,
  CModalFooter,
  CFormInput,
  CFormLabel,
} from '@coreui/react'
import { FaUserEdit, FaTrash, FaEye, FaWhatsapp, FaPhoneAlt } from 'react-icons/fa'
import googleSheets from '../../dashboard/googleSheets'
import { useAuth } from '../../../context/AuthContext'
import { useNavigate } from 'react-router-dom'

const PAGE_SIZE = 20

const CustomerTable = ({ search = '', status = '', onViewCustomer, onCreateActivity }) => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [tableData, setTableData] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false)
  const [whatsAppNumber, setWhatsAppNumber] = useState('')
  const [editingNumber, setEditingNumber] = useState(false)
  const [pendingCustomer, setPendingCustomer] = useState(null)
  // Communication dropdown state and logic
  const [reachDropdown, setReachDropdown] = useState({
    visible: false,
    customer: null,
    anchor: null,
    direction: 'down', // 'down' or 'up'
  })
  // Handle WhatsApp button click from dropdown
  const handleWhatsAppClick = (customer) => {
    setPendingCustomer(customer)
    setWhatsAppNumber(customer.Mobile)
    setShowWhatsAppModal(true)
    setEditingNumber(false)
    setReachDropdown({ visible: false, customer: null, anchor: null })
  }

  // Pagination logic
  const filteredData = tableData.filter(
    (row) =>
      (!search || row.CustomerName.toLowerCase().includes(search.toLowerCase())) &&
      (!status || row.District === status),
  )
  const totalPages = Math.ceil(filteredData.length / PAGE_SIZE) || 1
  const pagedData = filteredData.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const handleReachClick = (customer, e) => {
    e.stopPropagation()
    // Determine if dropdown should open up or down
    const rect = e.currentTarget.getBoundingClientRect()
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight
    // 200px is the dropdown height, 32px is a margin
    const shouldOpenUp = rect.bottom + 200 > viewportHeight && rect.top > 200
    setReachDropdown({
      visible: reachDropdown.customer !== customer || !reachDropdown.visible,
      customer,
      anchor: e.currentTarget,
      direction: shouldOpenUp ? 'up' : 'down',
    })
  }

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

  useEffect(() => {
    const fetchCustomerData = async () => {
      try {
        setIsLoading(true)
        const spreadsheetId = '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk'
        const activeCustomers = await googleSheets.getSheetData(
          spreadsheetId,
          'Current Active Customers',
        )
        const filtered = [...activeCustomers]
        const formattedData = filtered
          .filter((row) => row && row['Customer Name'])
          .map((row) => ({
            CustomerID: row['CustomerID'] || '',
            CustomerName: row['Customer Name'] || '',
            District: row['District'] || '',
            Mobile: row['Phone Number'] || '',
            Class: row['Class'] || '',
            Area: row['City'] || '',
            Assignee: row['Assignee'] || '',
            Target: row['Target'] || '',
          }))
        setTableData(formattedData)
        if (formattedData.length === 0) {
          setError('No mapped data. Check field names.')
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

  const handleSendWhatsApp = () => {
    setShowWhatsAppModal(false)
    window.open(`https://wa.me/${whatsAppNumber}`)
  }

  return (
    <>
      <CTable hover responsive className="bg-body rounded-4 shadow-sm">
        <CTableHead className="bg-light">
          <CTableRow>
            <CTableHeaderCell className="text-primary fw-bold fs-6">#</CTableHeaderCell>
            <CTableHeaderCell className="text-primary fw-bold fs-6">Name</CTableHeaderCell>
            <CTableHeaderCell className="text-primary fw-bold fs-6">District</CTableHeaderCell>
            <CTableHeaderCell className="text-primary fw-bold fs-6">City</CTableHeaderCell>
            <CTableHeaderCell className="text-primary fw-bold fs-6 text-center">
              Actions
            </CTableHeaderCell>
          </CTableRow>
        </CTableHead>
        <CTableBody>
          {isLoading ? (
            <CTableRow>
              <CTableDataCell colSpan={8} className="text-center py-5 text-muted fs-6">
                Loading...
              </CTableDataCell>
            </CTableRow>
          ) : error ? (
            <CTableRow>
              <CTableDataCell colSpan={8} className="text-center py-5 text-danger fs-6">
                {error}
              </CTableDataCell>
            </CTableRow>
          ) : pagedData.length === 0 ? (
            <CTableRow>
              <CTableDataCell colSpan={8} className="text-center py-5 text-muted fs-6">
                No customer data found.
              </CTableDataCell>
            </CTableRow>
          ) : (
            pagedData
              .filter((row) => !statusFilter || row.District === statusFilter)
              .map((customer, index) => (
                <CTableRow key={index} className="align-middle">
                  <CTableDataCell>
                    <CAvatar color="primary" textColor="white" className="fw-bold">
                      {customer.CustomerName ? customer.CustomerName.charAt(0).toUpperCase() : '?'}
                    </CAvatar>
                  </CTableDataCell>
                  <CTableDataCell className="fw-semibold">{customer.CustomerName}</CTableDataCell>
                  <CTableDataCell>
                    <CBadge color="info" className="px-3 py-2 rounded-pill text-light fw-semibold">
                      {customer.District}
                    </CBadge>
                  </CTableDataCell>
                  <CTableDataCell className="text-muted">{customer.Area}</CTableDataCell>
                  <CTableDataCell>
                    <div
                      className="d-flex justify-content-center align-items-center gap-2 flex-wrap"
                      style={{ minHeight: 40 }}
                    >
                      {/* Reach Customer button with dropdown */}
                      <div style={{ position: 'relative', display: 'inline-block' }}>
                        <CButton
                          color="primary"
                          variant="outline"
                          size="sm"
                          className="rounded-pill shadow-sm border-0 action-btn reach-btn"
                          style={{
                            minWidth: 120,
                            fontWeight: 600,
                            letterSpacing: 0.5,
                            transition: 'background 0.2s, box-shadow 0.2s',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
                          }}
                          title="Reach Customer"
                          onClick={(e) => handleReachClick(customer, e)}
                        >
                          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                              <path
                                fill="#1976d2"
                                d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
                              />
                            </svg>
                            Reach Customer
                          </span>
                        </CButton>
                        {reachDropdown.visible && reachDropdown.customer === customer && (
                          <div
                            className="reach-dropdown animated-dropdown"
                            style={{
                              position: 'absolute',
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
                            <CButton
                              color="primary"
                              variant="ghost"
                              className="w-100 d-flex align-items-center justify-content-start px-4 py-2 reach-anim"
                              style={{ fontWeight: 600, fontSize: 16, borderRadius: 10 }}
                              onClick={() => window.open(`tel:${customer.Mobile}`, '_self')}
                            >
                              <FaPhoneAlt style={{ marginRight: 12, fontSize: 18 }} /> Call
                            </CButton>
                            <CButton
                              color="success"
                              variant="ghost"
                              className="w-100 d-flex align-items-center justify-content-start px-4 py-2 reach-anim"
                              style={{ fontWeight: 600, fontSize: 16, borderRadius: 10 }}
                              onClick={() => handleWhatsAppClick(customer)}
                            >
                              <FaWhatsapp style={{ marginRight: 12, fontSize: 20 }} /> WhatsApp
                            </CButton>
                          </div>
                        )}
                      </div>
                      {/* View button */}
                      <CButton
                        color="info"
                        variant="ghost"
                        size="sm"
                        className="rounded-circle shadow-sm border-0 action-btn"
                        style={{
                          width: 36,
                          height: 36,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                        title="View"
                        onClick={() => onViewCustomer && onViewCustomer(customer)}
                      >
                        <FaEye />
                      </CButton>
                      {/* Edit button */}
                      <CButton
                        color="success"
                        variant="ghost"
                        size="sm"
                        className="rounded-circle shadow-sm border-0 action-btn"
                        style={{
                          width: 36,
                          height: 36,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                        title="Edit"
                        onClick={() => navigate(`/customer-edit/${customer.CustomerID}`)}
                      >
                        <FaUserEdit />
                      </CButton>
                      {/* Add Activity button (replaces Delete) */}
                      <CButton
                        color="secondary"
                        variant="ghost"
                        size="sm"
                        className="rounded-circle shadow-sm border-0 action-btn"
                        style={{
                          width: 36,
                          height: 36,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                        title="Add Activity"
                        onClick={() => {
                          if (onCreateActivity) onCreateActivity(customer)
                          // Only close drawer if the drawer is currently open/visible
                          if (
                            typeof window !== 'undefined' &&
                            document.querySelector('.customer-profile-drawer') &&
                            document.querySelector('.customer-profile-drawer').offsetParent !== null
                          ) {
                            const drawerCloseBtn = document.querySelector(
                              '.customer-profile-drawer button, .customer-profile-drawer .btn-light',
                            )
                            if (drawerCloseBtn) drawerCloseBtn.click()
                          }
                        }}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          className="me-1"
                        >
                          <path fill="currentColor" d="M19 13H13V19H11V13H5V11H11V5H13V11H19V13Z" />
                        </svg>
                      </CButton>
                    </div>
                  </CTableDataCell>
                </CTableRow>
              ))
          )}
        </CTableBody>
      </CTable>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="d-flex justify-content-center mt-4">
          <CPagination>
            <CPaginationItem
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              &laquo;
            </CPaginationItem>
            {Array.from({ length: totalPages }).map((_, idx) => {
              if (idx === 0 || idx === totalPages - 1 || Math.abs(idx + 1 - currentPage) <= 2) {
                return (
                  <CPaginationItem
                    key={idx}
                    active={currentPage === idx + 1}
                    onClick={() => setCurrentPage(idx + 1)}
                    className="rounded-pill fw-semibold"
                  >
                    {idx + 1}
                  </CPaginationItem>
                )
              }
              if (
                (idx === 1 && currentPage > 4) ||
                (idx === totalPages - 2 && currentPage < totalPages - 3)
              ) {
                return (
                  <CPaginationItem key={idx} disabled className="rounded-pill">
                    ...
                  </CPaginationItem>
                )
              }
              return null
            })}
            <CPaginationItem
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              &raquo;
            </CPaginationItem>
          </CPagination>
        </div>
      )}

      {/* WhatsApp Confirmation Modal */}
      <CModal visible={showWhatsAppModal} onClose={() => setShowWhatsAppModal(false)}>
        <CModalHeader>
          <strong>Send WhatsApp Message</strong>
        </CModalHeader>
        <CModalBody>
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
                Send WhatsApp message to:
                <br />
                <strong>{whatsAppNumber}</strong>
              </div>
            </>
          )}
        </CModalBody>
        <CModalFooter>
          {editingNumber ? (
            <>
              <CButton color="primary" onClick={() => setEditingNumber(false)}>
                Confirm Edit
              </CButton>
            </>
          ) : (
            <>
              <CButton color="secondary" onClick={() => setEditingNumber(true)}>
                Edit Number
              </CButton>
              <CButton color="success" onClick={handleSendWhatsApp}>
                Send
              </CButton>
            </>
          )}
          <CButton color="light" onClick={() => setShowWhatsAppModal(false)}>
            Cancel
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default CustomerTable
