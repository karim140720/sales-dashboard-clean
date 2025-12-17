import React, { useMemo } from 'react'

const CustomerListMobile = ({ 
  customers, 
  selected, 
  onSelect, 
  onDeselect, 
  searchTerm, 
  filters,
  loading = false 
}) => {
  // Filter customers based on search and filters
  const filteredCustomers = useMemo(() => {
    return customers.filter(customer => {
      const matchesSearch = !searchTerm || 
        customer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.district?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.phone?.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesCity = !filters.city || customer.city === filters.city
      const matchesDistrict = !filters.district || customer.district === filters.district
      const matchesStatus = !filters.status || customer.status === filters.status
      const matchesAssignee = !filters.assignee || customer.assignee === filters.assignee
      
      return matchesSearch && matchesCity && matchesDistrict && matchesStatus && matchesAssignee
    })
  }, [customers, searchTerm, filters])

  const handleCustomerClick = (customer) => {
    if (selected.some(s => s.id === customer.id)) {
      onDeselect(customer)
    } else {
      onSelect(customer)
    }
  }

  if (loading) {
    return (
      <div className="modern-loading-container">
        <div className="modern-spinner">
          <div className="spinner-ring"></div>
          <div className="spinner-ring"></div>
          <div className="spinner-ring"></div>
        </div>
        <p className="loading-text">Loading customers...</p>
      </div>
    )
  }

  return (
    <div className="customer-list-container">
      <div className="list-header">
        <h3>Customers</h3>
        <div className="list-stats">
          <span className="stat">
            {filteredCustomers.length} found
          </span>
          {selected.length > 0 && (
            <span className="stat selected">
              {selected.length} selected
            </span>
          )}
        </div>
      </div>
      
      <div className="customer-list">
        {filteredCustomers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <i className="bi bi-search"></i>
            </div>
            <h4>No customers found</h4>
            <p>Try adjusting your search or filters to find customers.</p>
          </div>
        ) : (
          filteredCustomers.map((customer, index) => {
            const isSelected = selected.some(s => s.id === customer.id)
            const initials = customer.name
              ?.split(' ')
              .map(n => n[0])
              .join('')
              .toUpperCase()
              .slice(0, 2) || '??'
            
            return (
              <div
                key={customer.id || index}
                className={`customer-item ${isSelected ? 'selected' : ''}`}
                onClick={() => handleCustomerClick(customer)}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="customer-avatar">
                  {initials}
                </div>
                
                <div className="customer-info">
                  <h4 className="customer-name">
                    {customer.name || 'Unknown Customer'}
                  </h4>
                  
                  <p className="customer-location">
                    {customer.district}, {customer.city}
                  </p>
                  
                  <p className="customer-phone">
                    {customer.phone}
                  </p>
                  
                  <div className="customer-meta">
                    <span className={`status-badge ${customer.status || 'not-visited'}`}>
                      {customer.status === 'visited' ? 'Visited' : 'Not Visited'}
                    </span>
                    
                    {customer.assignee && (
                      <span className="assignee-badge">
                        {customer.assignee}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="customer-actions">
                  {isSelected ? (
                    <div className="selected-indicator">
                      <i className="bi bi-check-circle-fill"></i>
                    </div>
                  ) : (
                    <div className="select-indicator">
                      <i className="bi bi-circle"></i>
                    </div>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default CustomerListMobile