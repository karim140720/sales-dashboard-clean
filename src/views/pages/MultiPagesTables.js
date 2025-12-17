import React, { useState, useEffect } from 'react'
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
  CPagination,
  CPaginationItem,
  CSpinner,
  CAlert,
} from '@coreui/react'
import googleSheets from '../../dashboard/googleSheets'
// import './MultiPagesTables.css' // All styles are now in style.scss

const PAGE_SIZE = 20

const MultiPagesTables = () => {
  const [currentPage, setCurrentPage] = useState(1)
  const [tableData, setTableData] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchCustomerData = async () => {
      try {
        setIsLoading(true)
        const spreadsheetId = '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk'
        const activeCustomers = await googleSheets.getSheetData(
          spreadsheetId,
          'Current Active Customers',
        )
        // Add page name based on source
        const activeCustomersWithPage = activeCustomers.map((row) => ({
          ...row,
          PageName: 'Current Active Customers',
        }))
        const formattedData = [...activeCustomersWithPage]
          .filter((row) => row && row['CustomerID'] && row['Customer Name'])
          .map((row) => ({
            CustomerID: row['CustomerID'] || '',
            CustomerName: row['Customer Name'] || '',
            District: row['District'] || '',
            PhoneNumber: row['Phone Number'] || '',
            Class: row['Class'] || '',
            City: row['City'] || '',
            CustomerLocation: row['Customer Location'] || '',
            Assignee: row['Assignee'] || '',
            Target: row['Target'] || '',
          }))
        setTableData(formattedData)
        if (formattedData.length === 0) {
          setError(
            'No mapped data. Check field names. Raw data: ' +
              JSON.stringify([...activeCustomers].slice(0, 3)),
          )
        }
      } catch (error) {
        setError('Error fetching customer data')
        setTableData([])
      } finally {
        setIsLoading(false)
      }
    }
    fetchCustomerData()
  }, [])

  const totalPages = Math.ceil(tableData.length / PAGE_SIZE)
  const pagedData = tableData.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  return (
    <CRow>
      <CCol xs>
        <CCard className="mb-4">
          <CCardHeader>Customer Information (Paginated)</CCardHeader>
          <CCardBody>
            {isLoading && <CSpinner className="my-4" />}
            {error && <CAlert color="danger">{error}</CAlert>}
            {!isLoading && !error && pagedData.length > 0 && (
              <div className="multipages-table-responsive">
                <CTable align="middle" className="mb-0 border multipages-table" hover responsive>
                  <CTableHead className="text-nowrap">
                    <CTableRow>
                      <CTableHeaderCell className="text-center">Customer ID</CTableHeaderCell>
                      <CTableHeaderCell className="text-center">Customer Name</CTableHeaderCell>
                      <CTableHeaderCell className="text-center">District</CTableHeaderCell>
                      <CTableHeaderCell className="text-center">Phone Number</CTableHeaderCell>
                      <CTableHeaderCell className="text-center">City</CTableHeaderCell>
                      <CTableHeaderCell className="text-center">Business Type</CTableHeaderCell>
                    </CTableRow>
                  </CTableHead>
                  <CTableBody>
                    {pagedData.map((item, index) => (
                      <CTableRow key={index}>
                        <CTableDataCell className="text-center">{item.CustomerID}</CTableDataCell>
                        <CTableDataCell className="text-center">{item.CustomerName}</CTableDataCell>
                        <CTableDataCell className="text-center">{item.District}</CTableDataCell>
                        <CTableDataCell className="text-center">{item.PhoneNumber}</CTableDataCell>
                        <CTableDataCell className="text-center">{item.City}</CTableDataCell>
                        <CTableDataCell className="text-center">{item.BusinessType}</CTableDataCell>
                      </CTableRow>
                    ))}
                  </CTableBody>
                </CTable>
              </div>
            )}
            <div className="d-flex justify-content-center mt-3">
              <CPagination aria-label="Page navigation example">
                {[...Array(totalPages)].map((_, idx) => (
                  <CPaginationItem
                    key={idx}
                    active={currentPage === idx + 1}
                    onClick={() => setCurrentPage(idx + 1)}
                  >
                    {idx + 1}
                  </CPaginationItem>
                ))}
              </CPagination>
            </div>
            {!isLoading && !error && pagedData.length === 0 && (
              <div className="text-center text-body-secondary my-4">No customer data found.</div>
            )}
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  )
}

export default MultiPagesTables
