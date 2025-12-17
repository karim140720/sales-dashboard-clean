// Top 10 Visited Customers Component
import React, { useMemo } from 'react';
import { CCard, CCardBody, CCardHeader, CTable, CTableHead, CTableRow, CTableHeaderCell, CTableBody, CTableDataCell } from '@coreui/react';
import { formatDate } from '../../utils/dateUtils';

const TopVisitedCustomers = ({ visits = [], selectedReps = [], dateRange = null, loading = false }) => {
  const topCustomers = useMemo(() => {
    if (!visits || visits.length === 0) return [];

    // Group visits by customer name
    const customerMap = new Map();

    visits.forEach(visit => {
      const customerName = visit.Customer || visit.customer_name || 'Unknown';
      const rep = visit.Assignee || visit.assignee || 'Unknown';
      
      // Filter by selected reps if any are selected
      if (selectedReps.length > 0 && !selectedReps.some(selectedRep => 
        rep.toLowerCase().includes(selectedRep.toLowerCase()) || 
        selectedRep.toLowerCase().includes(rep.toLowerCase())
      )) {
        return;
      }

      if (!customerMap.has(customerName)) {
        customerMap.set(customerName, {
          name: customerName,
          visitCount: 0,
          lastVisit: null,
          firstVisit: null,
          reps: new Set()
        });
      }

      const customer = customerMap.get(customerName);
      customer.visitCount += 1;
      customer.reps.add(rep);

      const visitDate = visit._dt || visit.timestamp || visit.visit_date;
      if (visitDate) {
        const date = visitDate instanceof Date ? visitDate : new Date(visitDate);
        if (!customer.lastVisit || date > customer.lastVisit) {
          customer.lastVisit = date;
        }
        if (!customer.firstVisit || date < customer.firstVisit) {
          customer.firstVisit = date;
        }
      }
    });

    // Convert to array and sort by visit count
    return Array.from(customerMap.values())
      .map(customer => ({
        ...customer,
        reps: Array.from(customer.reps)
      }))
      .sort((a, b) => b.visitCount - a.visitCount)
      .slice(0, 10);
  }, [visits, selectedReps]);

  if (loading) {
    return (
      <div className="dashboard-card" style={{ marginBottom: '1rem' }}>
        <div className="dashboard-card-header" style={{ padding: '0.75rem 1rem', background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)' }}>
          <h3 style={{ fontSize: '1.1rem', margin: 0, color: '#1a202c' }}>🏆 Top 10 Visited Customers</h3>
        </div>
        <div className="dashboard-card-body" style={{ padding: '1rem' }}>
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>
        </div>
      </div>
    );
  }

  if (topCustomers.length === 0) {
    return (
      <div className="dashboard-card" style={{ marginBottom: '1rem' }}>
        <div className="dashboard-card-header" style={{ padding: '0.75rem 1rem', background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)' }}>
          <h3 style={{ fontSize: '1.1rem', margin: 0, color: '#1a202c' }}>🏆 Top 10 Visited Customers</h3>
        </div>
        <div className="dashboard-card-body" style={{ padding: '1rem' }}>
          <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>No customer visit data available</div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-card" style={{ marginBottom: '1rem' }}>
      <div className="dashboard-card-header" style={{ padding: '0.75rem 1rem', background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)' }}>
        <h3 style={{ fontSize: '1.1rem', margin: 0, color: '#1a202c' }}>🏆 Top 10 Visited Customers</h3>
      </div>
      <div className="dashboard-card-body" style={{ padding: '1rem' }}>
        <div style={{ overflowX: 'auto' }}>
          <CTable hover responsive>
            <CTableHead>
              <CTableRow>
                <CTableHeaderCell style={{ width: '50px' }}>#</CTableHeaderCell>
                <CTableHeaderCell>Customer Name</CTableHeaderCell>
                <CTableHeaderCell style={{ textAlign: 'center' }}>Visit Count</CTableHeaderCell>
                <CTableHeaderCell>Reps</CTableHeaderCell>
                <CTableHeaderCell>First Visit</CTableHeaderCell>
                <CTableHeaderCell>Last Visit</CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {topCustomers.map((customer, index) => (
                <CTableRow key={customer.name}>
                  <CTableDataCell>
                    <span style={{ 
                      display: 'inline-flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      background: index < 3 
                        ? 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)'
                        : 'rgba(99, 78, 155, 0.1)',
                      color: index < 3 ? 'white' : '#634e9b',
                      fontWeight: 700,
                      fontSize: '0.875rem'
                    }}>
                      {index + 1}
                    </span>
                  </CTableDataCell>
                  <CTableDataCell style={{ fontWeight: 600 }}>{customer.name}</CTableDataCell>
                  <CTableDataCell style={{ textAlign: 'center' }}>
                    <span style={{
                      display: 'inline-block',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)',
                      color: '#634e9b',
                      fontWeight: 700,
                      fontSize: '0.875rem'
                    }}>
                      {customer.visitCount}
                    </span>
                  </CTableDataCell>
                  <CTableDataCell>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                      {customer.reps.slice(0, 2).map((rep, idx) => (
                        <span key={idx} style={{
                          fontSize: '0.75rem',
                          padding: '0.125rem 0.5rem',
                          borderRadius: '8px',
                          background: 'rgba(99, 78, 155, 0.1)',
                          color: '#634e9b'
                        }}>
                          {rep}
                        </span>
                      ))}
                      {customer.reps.length > 2 && (
                        <span style={{
                          fontSize: '0.75rem',
                          padding: '0.125rem 0.5rem',
                          borderRadius: '8px',
                          background: 'rgba(99, 78, 155, 0.1)',
                          color: '#634e9b'
                        }}>
                          +{customer.reps.length - 2}
                        </span>
                      )}
                    </div>
                  </CTableDataCell>
                  <CTableDataCell style={{ fontSize: '0.875rem', color: '#64748b' }}>
                    {customer.firstVisit ? formatDate(customer.firstVisit) : 'N/A'}
                  </CTableDataCell>
                  <CTableDataCell style={{ fontSize: '0.875rem', color: '#64748b' }}>
                    {customer.lastVisit ? formatDate(customer.lastVisit) : 'N/A'}
                  </CTableDataCell>
                </CTableRow>
              ))}
            </CTableBody>
          </CTable>
        </div>
      </div>
    </div>
  );
};

export default TopVisitedCustomers;

