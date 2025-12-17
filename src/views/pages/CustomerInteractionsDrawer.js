import { useEffect, useState } from 'react';
import {
  CCard,
  CCardBody,
  CCardHeader,
  CButton,
  CBadge,
  CAvatar,
  CSpinner,
} from '@coreui/react';
import { FaUserTag, FaPhone, FaMapMarkerAlt, FaTimes, FaCalendarAlt, FaUser } from 'react-icons/fa';
import googleSheets from '../../views/dashboard/googleSheets';
import { useOverviewData } from '../../views/overview/useOverviewData';

const CustomerInteractionsDrawer = ({ visible, onClose, customer, crmActivitiesAll, visitsAll }) => {
  const [allInteractions, setAllInteractions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!customer) return;
    setLoading(true);
    setError(null);
    
    // If crmActivitiesAll and visitsAll are provided, filter in-memory
    if (crmActivitiesAll && visitsAll) {
      try {
        const crmFiltered = (crmActivitiesAll || []).filter(row =>
          (row.CustomerID && row.CustomerID === customer.CustomerID) ||
          (!row.CustomerID && (row.Customer === customer.CustomerName))
        ).map(act => ({
          ...act,
          type: 'crm',
          sortDate: new Date(act.timestamp || act['Date'] || 0)
        }));

        const visitsFiltered = (visitsAll || []).filter(row =>
          (row.CustomerID && row.CustomerID === customer.CustomerID) ||
          (!row.CustomerID && (row.Customer === customer.CustomerName))
        ).map(visit => ({
          ...visit,
          type: 'visit',
          sortDate: new Date(visit.timestamp || visit['Date'] || 0)
        }));

        // Combine and sort by date (newest first)
        const combined = [...crmFiltered, ...visitsFiltered]
          .sort((a, b) => b.sortDate - a.sortDate);

        setAllInteractions(combined);
      } catch (e) {
        setError('Could not load interactions');
        setAllInteractions([]);
      } finally {
        setLoading(false);
      }
    } else {
      // fallback: fetch from Google Sheets (legacy, slow)
      const fetchData = async () => {
        try {
          const spreadsheetId = '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk';
          const [allCrm, allVisits] = await Promise.all([
            googleSheets.getSheetData(spreadsheetId, 'CRM'),
            googleSheets.getSheetData(spreadsheetId, 'Visits'),
          ]);
          
          const crmFiltered = (allCrm || []).filter(row =>
            (row.CustomerID && row.CustomerID === customer.CustomerID) ||
            (!row.CustomerID && (row.Customer === customer.CustomerName))
          ).map(act => ({
            ...act,
            type: 'crm',
            sortDate: new Date(act.timestamp || act['Date'] || 0)
          }));

          const visitsFiltered = (allVisits || []).filter(row =>
            (row.CustomerID && row.CustomerID === customer.CustomerID) ||
            (!row.CustomerID && (row.Customer === customer.CustomerName))
          ).map(visit => ({
            ...visit,
            type: 'visit',
            sortDate: new Date(visit.timestamp || visit['Date'] || 0)
          }));

          // Combine and sort by date (newest first)
          const combined = [...crmFiltered, ...visitsFiltered]
            .sort((a, b) => b.sortDate - a.sortDate);

          setAllInteractions(combined);
        } catch (e) {
          setError('Could not load interactions');
          setAllInteractions([]);
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }
  }, [customer, crmActivitiesAll, visitsAll]);

  // User normalization map
  const targets = useOverviewData().targets || [];
  const userMap = {
    ...targets.reduce((acc, t) => {
      acc[t.email] = t;
      return acc;
    }, {}),
  };
  // Helper: extract user/assignee cleanly and normalize
  const extractUser = (row) => {
    let user = row.User || row.user || row['Admin User'] || row.Assignee || row.admin || row.owner || row.createdBy || '';
    if (user && typeof user === 'string') {
      const email = user.trim().toLowerCase();
      if (userMap[email]) return userMap[email];
      if (email.includes('@')) return email.split('@')[0];
      return user.trim();
    }
    return 'Unknown User';
  };

  // Helper: get user display name and avatar
  const getUserDisplay = (user) => {
    if (typeof user === 'string') {
      return {
        name: user,
        avatar: user[0] || '?'
      };
    } else if (user && typeof user === 'object') {
      return {
        name: user.user || user.email || user.name || 'Unknown User',
        avatar: (user.user || user.email || user.name || '?')[0] || '?'
      };
    }
    return {
      name: 'Unknown User',
      avatar: '?'
    };
  };

  // Helper: format date/time
  const formatDateTime = (ts) => {
    if (!ts) return '—';
    let dateObj = null;
    if (/^\d{2}\/\d{2}\/\d{4}/.test(ts)) {
      const [datePart, timePart] = ts.split(' ');
      const [d, m, y] = datePart.split('/');
      if (d && m && y) {
        if (timePart) {
          const [hh = '00', min = '00', ss = '00'] = timePart.split(':');
          dateObj = new Date(`${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}T${hh.padStart(2, '0')}:${min.padStart(2, '0')}:${ss.padStart(2, '0')}`);
        } else {
          dateObj = new Date(`${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`);
        }
      }
    } else if (ts.includes('T')) {
      dateObj = new Date(ts);
    } else if (/^\d{4}-\d{2}-\d{2}/.test(ts)) {
      dateObj = new Date(ts.replace(' ', 'T'));
    }
    if (!dateObj || isNaN(dateObj.getTime())) return ts;
    return dateObj.toLocaleDateString() + ' ' + dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Helper: parse comment field
  const parseComment = (comment, act) => {
    if (!comment) return '-';
    if (typeof comment === 'string' && comment.trim().startsWith('{')) {
      try {
        const parsed = JSON.parse(comment);
        if (parsed && typeof parsed === 'object') {
          if (typeof parsed.comment === 'string' && parsed.comment.trim() === '') {
            return act['Customer Response'] || act['Activity'] || act['Description'] || '-';
          } else if (parsed.comment) {
            return parsed.comment;
          }
        }
      } catch (e) { return '-'; }
    }
    return comment;
  };

  // Helper: get interaction type badge
  const getTypeBadge = (type) => {
    if (type === 'crm') {
      return <CBadge color="info" style={{ padding: '6px 12px', marginRight: '8px' }}><FaPhone style={{ marginRight: '4px' }} />CRM Call</CBadge>;
    } else if (type === 'visit') {
      return <CBadge color="success" style={{ padding: '6px 12px', marginRight: '8px' }}><FaMapMarkerAlt style={{ marginRight: '4px' }} />Visit</CBadge>;
    }
    return null;
  };

  const crmCount = allInteractions.filter(i => i.type === 'crm').length;
  const visitCount = allInteractions.filter(i => i.type === 'visit').length;

  if (!visible) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
      className='backdrop'
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(119, 113, 113, 0.05)',
          zIndex: 1040,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '10px'
        }}
        onClick={onClose}
      >
        {/* Modal Content */}
        <div className='modal-content'
          style={{
            background: 'white',
            borderRadius: '16px',
            maxWidth: '70vh',
            maxHeight: '80vh',
            overflow: 'hidden',
            zIndex: 1050,
            display: 'flex',
            flexDirection: 'column'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className='modal-header'
            style={{
              background: 'linear-gradient(135deg, #0d6efd 0%, #0b5ed7 100%)',
              color: 'white',
              padding: '16px 20px',
              borderTopLeftRadius: '16px',
              borderTopRightRadius: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexShrink: 0
            }}
          >
            <div className='modal-header-content' style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: 0 }}>
              <CAvatar 
                color="light" 
                textColor="primary" 
                size="lg"
                style={{ fontSize: '1.5rem', fontWeight: 'bold', flexShrink: 0 }}
              >
                {customer?.name?.[0] || customer?.CustomerName?.[0] || '?'}
              </CAvatar>
              <div className='modal-header-content-text' style={{ minWidth: 0, flex: 1 }}>
                <h4 style={{ 
                  margin: 0, 
                  fontSize: 'clamp(1.1rem, 4vw, 1.5rem)', 
                  fontWeight: '600',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}>
                  {customer?.name || customer?.CustomerName || '-'}
                </h4>
                <div className='modal-header-content-text-badge' style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px', 
                  marginTop: '4px',
                  flexWrap: 'wrap'
                }}>
                  <CBadge
                    color={
                      customer?.status === 'Active' || customer?.District === 'Active'
                        ? 'success'
                        : 'secondary'
                    }
                    style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                  >
                    {customer?.status || customer?.District || '-'}
                  </CBadge>
                  <span style={{ opacity: 0.8, fontSize: '0.875rem' }}>
                    <FaUser style={{ marginRight: '4px' }} />
                    Customer Profile
                  </span>
                </div>
              </div>
            </div>
            <CButton className='modal-header-content-button' 
              color="light" 
              size="sm" 
              onClick={onClose}
              style={{ 
                width: '36px', 
                height: '36px', 
                borderRadius: '50%',
                padding: '6px',
                flexShrink: 0,
                marginLeft: '12px'
              }}
            >
              <FaTimes />
            </CButton>
          </div>

          {/* Summary Bar */}
          <div className='summary-bar' style={{ 
            background: '#f8f9fa', 
            borderBottom: '1px solid #dee2e6', 
            padding: '12px 20px',
            flexShrink: 0
          }}>
            <div className='summary-bar-content' style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <div className='summary-bar-content-text' style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontWeight: '600', color: '#495057' }}>
                  All Interactions ({allInteractions.length})
                </span>
                <div className='summary-bar-content-text-count' style={{ display: 'flex', gap: '8px', fontSize: '0.875rem' }}>
                  <span style={{ color: '#0dcaf0' }}>📞 CRM: {crmCount}</span>
                  <span style={{ color: '#198754' }}>📍 Visits: {visitCount}</span>
                </div>
              </div>
              <div className='summary-bar-content-text-date' style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FaCalendarAlt style={{ color: '#6c757d' }} />
                <span style={{ color: '#6c757d', fontSize: '0.875rem' }}>
                  Sorted by Date (Newest First)
                </span>
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className='content-area' style={{ 
            padding: '16px 20px', 
            flex: 1,
            overflowY: 'auto',
            minHeight: 0
          }}>
            {loading ? (
              <div className='content-area-loading' style={{ textAlign: 'center', padding: '40px 20px' }}>
                <CSpinner color="primary" />
                <div style={{ marginTop: '12px', color: '#6c757d' }}>
                  Loading customer interactions...
                </div>
              </div>
            ) : error ? (
              <div className='content-area-error' style={{ textAlign: 'center', padding: '40px 20px' }}>
                <div style={{ color: '#dc3545', marginBottom: '12px' }}>
                  <i className="fas fa-exclamation-triangle" style={{ fontSize: '2rem' }}></i>
                </div>
                <div style={{ color: '#dc3545' }}>{error}</div>
              </div>
            ) : allInteractions.length === 0 ? (
              <div className='content-area-empty' style={{ textAlign: 'center', padding: '40px 20px' }}>
                <div style={{ color: '#6c757d', marginBottom: '12px' }}>
                  <i className="fas fa-inbox" style={{ fontSize: '3rem' }}></i>
                </div>
                <h5 style={{ color: '#6c757d' }}>No interactions found</h5>
                <p style={{ color: '#6c757d' }}>
                  This customer has no interactions yet.
                </p>
              </div>
            ) : (
              <div className='content-area-interactions'>
                {allInteractions.map((interaction, idx) => {
                  const user = extractUser(interaction);
                  const userDisplay = getUserDisplay(user);
                  const dateStr = formatDateTime(interaction.timestamp || interaction['Date'] || '');
                  const isCRM = interaction.type === 'crm';
                  const isVisit = interaction.type === 'visit';
                  
                  return (
                    <div
                      key={idx}
                      className='content-area-interactions-interaction'
                      style={{
                        marginBottom: '16px',
                        animation: `fadeInUp 0.5s ease-out ${idx * 0.1}s both`
                      }}
                    >
                      <div className='content-area-interactions-interaction-timeline' style={{ display: 'flex' }}>
                        {/* Timeline Line */}
                        <div className='content-area-interactions-interaction-timeline-line' style={{ 
                          display: 'flex', 
                          flexDirection: 'column', 
                          alignItems: 'center',
                          marginRight: '12px',
                          flexShrink: 0
                        }}>
                          <div 
                            className='content-area-interactions-interaction-timeline-line-dot'
                            style={{
                              width: '12px',
                              height: '12px',
                              borderRadius: '50%',
                              backgroundColor: isCRM ? '#0dcaf0' : '#198754',
                              border: '3px solid white',
                              boxShadow: '0 0 0 2px #e9ecef',
                              zIndex: 2
                            }}
                          />
                          {idx < allInteractions.length - 1 && (
                            <div 
                              className='content-area-interactions-interaction-timeline-line-line'
                              style={{
                                width: '2px',
                                height: '100%',
                                backgroundColor: '#e9ecef',
                                minHeight: '60px',
                                marginTop: '4px'
                              }}
                            />
                          )}
                        </div>

                        {/* Content Card */}
                        <div 
                          className='content-area-interactions-interaction-card'
                          style={{
                            flex: 1,
                            background: 'white',
                            borderRadius: '12px',
                            border: '1px solid #e9ecef',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                            transition: 'all 0.3s ease',
                            overflow: 'hidden',
                            minWidth: 0
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.12)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)';
                          }}
                        >
                          {/* Header */}
                          <div 
                            className='content-area-interactions-interaction-card-header'
                            style={{
                              padding: '12px',
                              borderBottom: '1px solid #e9ecef',
                              background: isCRM 
                                ? 'linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%)' 
                                : 'linear-gradient(135deg, #e8f5e8 0%, #f1f8e9 100%)'
                            }}
                          >
                            <div className='content-area-interactions-interaction-card-header-content' style={{ 
                              display: 'flex', 
                              justifyContent: 'space-between', 
                              alignItems: 'flex-start',
                              gap: '8px',
                              flexWrap: 'wrap'
                            }}>
                              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', flex: 1, minWidth: 0 }}>
                                {getTypeBadge(interaction.type)}
                                <div className='content-area-interactions-interaction-card-header-content-user' style={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
                                  <CAvatar 
                                    color="primary" 
                                    textColor="white" 
                                    size="sm"
                                    style={{ marginRight: '8px', flexShrink: 0 }}
                                  >
                                    {userDisplay.avatar}
                                  </CAvatar>
                                  <span className='content-area-interactions-interaction-card-header-content-user-name' style={{ 
                                    fontWeight: '600', 
                                    color: '#212529',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap'
                                  }}>
                                    {userDisplay.name}
                                  </span>
                                </div>
                                {isCRM && interaction.TicketID && interaction.TicketID !== '-' && (
                                  <CBadge color="warning" style={{ 
                                    padding: '4px 8px', 
                                    fontSize: '0.75rem',
                                    flexShrink: 0
                                  }}>
                                    #{interaction.TicketID}
                                  </CBadge>
                                )}
                              </div>
                              <div className='content-area-interactions-interaction-card-header-content-date' style={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                color: '#6c757d',
                                fontSize: '0.875rem',
                                flexShrink: 0
                              }}>
                                <FaCalendarAlt style={{ marginRight: '4px' }} />
                                <span>{dateStr}</span>
                              </div>
                            </div>
                          </div>

                          {/* Content */}
                          <div className='content-area-interactions-interaction-card-content' style={{ padding: '12px' }}>
                            {/* CRM Activity Fields */}
                            {isCRM && (
                              <div style={{ 
                                display: 'grid', 
                                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
                                gap: '12px'
                              }}>
                                {interaction['Call Reason'] && (
                                  <div className='content-area-interactions-interaction-card-content-call-reason'>
                                    <div style={{ 
                                      fontSize: '0.75rem', 
                                      fontWeight: '600', 
                                      color: '#6c757d', 
                                      textTransform: 'uppercase', 
                                      letterSpacing: '0.5px',
                                      marginBottom: '4px'
                                    }}>
                                      Call Reason:
                                    </div>
                                    <div style={{ color: '#212529', lineHeight: '1.4' }}>
                                      {interaction['Call Reason']}
                                    </div>
                                  </div>
                                )}
                                {interaction['Customer Response'] && (
                                  <div className='content-area-interactions-interaction-card-content-customer-response'>
                                    <div style={{ 
                                      fontSize: '0.75rem', 
                                      fontWeight: '600', 
                                      color: '#6c757d', 
                                      textTransform: 'uppercase', 
                                      letterSpacing: '0.5px',
                                      marginBottom: '4px'
                                    }}>
                                      Customer Response:
                                    </div>
                                    <div style={{ color: '#212529', lineHeight: '1.4' }}>
                                      {interaction['Customer Response']}
                                    </div>
                                  </div>
                                )}
                                {interaction['Call Outcome'] && (
                                  <div className='content-area-interactions-interaction-card-content-call-outcome'>
                                    <div style={{ 
                                      fontSize: '0.75rem', 
                                      fontWeight: '600', 
                                      color: '#6c757d', 
                                      textTransform: 'uppercase', 
                                      letterSpacing: '0.5px',
                                      marginBottom: '4px'
                                    }}>
                                      Call Outcome:
                                    </div>
                                    <div style={{ color: '#212529', lineHeight: '1.4' }}>
                                      {interaction['Call Outcome']}
                                    </div>
                                  </div>
                                )}
                                {parseComment(interaction.Comment || interaction['Customer Response'] || '', interaction) !== '-' && (
                                  <div className='content-area-interactions-interaction-card-content-comment'   style={{ gridColumn: '1 / -1' }}>
                                    <div style={{ 
                                      fontSize: '0.75rem', 
                                      fontWeight: '600', 
                                      color: '#6c757d', 
                                      textTransform: 'uppercase', 
                                      letterSpacing: '0.5px',
                                      marginBottom: '4px'
                                    }}>
                                      Comment:
                                    </div>
                                    <div style={{ color: '#212529', lineHeight: '1.4' }}>
                                      {parseComment(interaction.Comment || interaction['Customer Response'] || '', interaction)}
                                    </div>
                                  </div>
                                )}
                                {interaction['Next Action'] && (
                                  <div className='content-area-interactions-interaction-card-content-next-action' style={{ gridColumn: '1 / -1' }}>
                                    <div style={{
                                      background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
                                      padding: '12px',
                                      borderRadius: '8px',
                                      borderLeft: '4px solid #0d6efd'
                                    }}>
                                      <div style={{ 
                                        fontSize: '0.75rem', 
                                        fontWeight: '600', 
                                        color: '#6c757d', 
                                        textTransform: 'uppercase', 
                                        letterSpacing: '0.5px',
                                        marginBottom: '4px'
                                      }}>
                                        Next Action:
                                      </div>
                                      <div style={{ color: '#0d6efd', fontWeight: 'bold', lineHeight: '1.4' }}>
                                        {interaction['Next Action']}
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                            
                            {/* Visit Fields */}
                            {isVisit && (
                              <div style={{ 
                                display: 'grid', 
                                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
                                gap: '12px'
                              }}>
                                {interaction.Notes && (
                                  <div className='content-area-interactions-interaction-card-content-notes' style={{ gridColumn: '1 / -1' }}>
                                    <div style={{ 
                                      fontSize: '0.75rem', 
                                      fontWeight: '600', 
                                      color: '#6c757d', 
                                      textTransform: 'uppercase', 
                                      letterSpacing: '0.5px',
                                      marginBottom: '4px'
                                    }}>
                                      Notes:
                                    </div>
                                    <div style={{ color: '#212529', lineHeight: '1.4' }}>
                                      {interaction.Notes}
                                    </div>
                                  </div>
                                )}
                                {interaction.VisitSuccessStatus && (
                                  <div className='content-area-interactions-interaction-card-content-success-status'>
                                    <div style={{ 
                                      fontSize: '0.75rem', 
                                      fontWeight: '600', 
                                      color: '#6c757d', 
                                      textTransform: 'uppercase', 
                                      letterSpacing: '0.5px',
                                      marginBottom: '4px'
                                    }}>
                                      Success Status:
                                    </div>
                                    <div style={{ color: '#212529', lineHeight: '1.4' }}>
                                      {interaction.VisitSuccessStatus}
                                    </div>
                                  </div>
                                )}
                                {interaction.VisitResult && (
                                  <div className='content-area-interactions-interaction-card-content-visit-result'>
                                    <div style={{ 
                                      fontSize: '0.75rem', 
                                      fontWeight: '600', 
                                      color: '#6c757d', 
                                      textTransform: 'uppercase', 
                                      letterSpacing: '0.5px',
                                      marginBottom: '4px'
                                    }}>
                                      Visit Result:
                                    </div>
                                    <div style={{ color: '#212529', lineHeight: '1.4' }}>
                                      {interaction.VisitResult}
                                    </div>
                                  </div>
                                )}
                                {interaction.NextAction && (
                                  <div className='content-area-interactions-interaction-card-content-next-action' style={{ gridColumn: '1 / -1' }}>
                                    <div style={{
                                      background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
                                      padding: '12px',
                                      borderRadius: '8px',
                                      borderLeft: '4px solid #0d6efd'
                                    }}>
                                      <div style={{ 
                                        fontSize: '0.75rem', 
                                        fontWeight: '600', 
                                        color: '#6c757d', 
                                        textTransform: 'uppercase', 
                                        letterSpacing: '0.5px',
                                        marginBottom: '4px'
                                      }}>
                                        Next Action:
                                      </div>
                                      <div style={{ color: '#0d6efd', fontWeight: 'bold', lineHeight: '1.4' }}>
                                        {interaction.NextAction}
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className='footer' style={{ 
            borderTop: '1px solid #dee2e6', 
            background: '#f8f9fa', 
            padding: '12px 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexShrink: 0,
            flexWrap: 'wrap',
            gap: '8px'
          }}>
            <div className='footer-text'  style={{ color: '#6c757d', fontSize: '0.875rem' }}>
              Showing {allInteractions.length} interactions
            </div>
            <CButton className='footer-button' color="secondary" onClick={onClose} size="sm">
              Close
            </CButton>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @media (max-width: 768px) {
          .modal-content {
            margin: 10px;
            max-width: calc(100% - 20px);
          }
        }
      `}</style>
    </>
  );
}

export default CustomerInteractionsDrawer
