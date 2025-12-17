import React, { useMemo } from 'react'

const CustomerList = ({ 
  customers, 
  selected, 
  onSelect, 
  onSelectAll, 
  searchTerm, 
  filters,
  viewMode 
}) => {
  const filteredCustomers = useMemo(() => {
    return customers.filter(customer => {
      const matchesSearch = !searchTerm || 
        customer['Customer Name']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer['City']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer['District']?.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesCity = !filters.city || customer['City'] === filters.city
      const matchesDistrict = !filters.district || customer['District'] === filters.district
      const matchesStatus = !filters.status || 
        (filters.status === 'visited' && customer.visited) ||
        (filters.status === 'not-visited' && !customer.visited)
      
      return matchesSearch && matchesCity && matchesDistrict && matchesStatus
    })
  }, [customers, searchTerm, filters])
  
  if (viewMode !== 'list') return null
  
  return (
    <div className="customer-list-panel">
      <div className="list-header">
        <div className="d-flex justify-content-between align-items-center">
          <h6 className="mb-0">
            <i className="bi bi-people me-2"></i>
            Customers ({filteredCustomers.length})
          </h6>
          <div className="list-controls">
            <button 
              className="btn btn-sm btn-outline-primary"
              onClick={() => onSelectAll(filteredCustomers.map(c => c.CustomerID))}
            >
              Select All
            </button>
            <button 
              className="btn btn-sm btn-outline-secondary"
              onClick={() => onSelectAll([])}
            >
              Clear All
            </button>
          </div>
        </div>
      </div>
      
      <div className="customer-list">
        {filteredCustomers.map(customer => (
          <div 
            key={customer.CustomerID}
            className={`customer-item ${selected.includes(customer.CustomerID) ? 'selected' : ''}`}
            onClick={() => onSelect(customer.CustomerID)}
          >
            <div className="customer-checkbox">
              <input
                type="checkbox"
                checked={selected.includes(customer.CustomerID)}
                onChange={() => onSelect(customer.CustomerID)}
              />
            </div>
            
            <div className="customer-info">
              <div className="customer-name">{customer['Customer Name']}</div>
              <div className="customer-details">
                <span className="customer-location">
                  <i className="bi bi-geo-alt me-1"></i>
                  {customer['City']}, {customer['District']}
                </span>
                <span className="customer-phone">
                  <i className="bi bi-telephone me-1"></i>
                  {customer['Phone Number']}
                </span>
              </div>
              <div className="customer-meta">
                <span className={`status-badge ${customer.visited ? 'visited' : 'not-visited'}`}>
                  {customer.visited ? 'Visited' : 'Not Visited'}
                </span>
                <span className="assignee-badge">
                  {customer['Assignee']}
                </span>
              </div>
            </div>
            
            <div className="customer-actions">
              <button className="btn btn-sm btn-outline-primary">
                <i className="bi bi-eye"></i>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default CustomerList