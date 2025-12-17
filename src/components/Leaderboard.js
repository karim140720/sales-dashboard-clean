import React from 'react';
import {
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CBadge,
} from '@coreui/react';
import './Leaderboard.css';

/**
 * Consolidate orders based on Parent_Order_id
 * - Parent_Order_id = 0 → treat as normal order
 * - Parent_Order_id > 0 → group vendor-split orders into one
 */
function consolidateOrders(orders = []) {
  const grouped = {};

  orders.forEach((order) => {
    const parentId = order.Parent_Order_id;

    if (parentId && parentId > 0) {
      if (!grouped[parentId]) {
        grouped[parentId] = {
          id: parentId,
          GMV: 0,
        };
      }
      grouped[parentId].GMV += order.GMV || 0;
    } else {
      const uniqueId = `single_${order.Order_id}`;
      grouped[uniqueId] = {
        id: order.Order_id,
        GMV: order.GMV || 0,
      };
    }
  });

  return Object.values(grouped);
}

const Leaderboard = ({ title, stats }) => {
  // 🔹 Fix Orders & GMV consolidation
  const consolidatedStats = stats
    ? stats.map((userStat) => {
        if (!userStat.orders) return userStat;

        const consolidated = consolidateOrders(userStat.orders);

        const totalOrders = consolidated.length;
        const totalSales = consolidated.reduce((sum, o) => sum + (o.GMV || 0), 0);

        return {
          ...userStat,
          totalOrders,
          totalSales,
        };
      })
    : [];

  return (
    <div className="leaderboard-container">
      <h5>{title}</h5>
      {(!consolidatedStats || consolidatedStats.length === 0) ? (
        <div className="leaderboard-empty">
          <div className="text-muted">No data</div>
        </div>
      ) : (
        <CTable
          hover
          responsive
          bordered
          align="middle"
          className="leaderboard-table table-custom table-striped table-hover text-center"
        >
          <CTableHead className="align-middle text-center">
            <CTableRow>
              <CTableHeaderCell style={{ minWidth: 140 }}>User</CTableHeaderCell>
              <CTableHeaderCell>Assigned Types</CTableHeaderCell>
              <CTableHeaderCell>Last Visit</CTableHeaderCell>
              <CTableHeaderCell>First - Last Check In</CTableHeaderCell>
              <CTableHeaderCell>Total Visits Duration</CTableHeaderCell>
              <CTableHeaderCell>Sales Visits</CTableHeaderCell>
              <CTableHeaderCell>Avg/Day</CTableHeaderCell>
              <CTableHeaderCell>Orders</CTableHeaderCell>
              <CTableHeaderCell>Target</CTableHeaderCell>
              <CTableHeaderCell>Sales GMV</CTableHeaderCell>
              <CTableHeaderCell>GMV %</CTableHeaderCell>
              <CTableHeaderCell>Unique Customers</CTableHeaderCell>
              <CTableHeaderCell>Calls</CTableHeaderCell>
              <CTableHeaderCell>Answered %</CTableHeaderCell>
              <CTableHeaderCell>Quotations</CTableHeaderCell>
            </CTableRow>
          </CTableHead>
          <CTableBody>
            {consolidatedStats.map((stat) => (
              <CTableRow key={stat.user}>
                <CTableDataCell className="user-cell">
                  <CBadge
                    color="primary"
                    className="user-badge"
                    title={stat.user}
                  >
                    {stat.user}
                  </CBadge>
                </CTableDataCell>

                {/* Assigned Customer Types */}
                <CTableDataCell>
                  {stat.customerTypeCounts
                    ? Object.entries(stat.customerTypeCounts)
                        .slice(0, 2) // showing only first 2
                        .map(([type, count]) => (
                          <CBadge
                            key={type}
                            color="secondary"
                            style={{
                              margin: '2px',
                              fontSize: 11,
                            }}
                          >
                            {type}: {count}
                          </CBadge>
                        ))
                    : <span className="text-muted">-</span>}
                </CTableDataCell>

                {/* Last Visit */}
                <CTableDataCell>
                  <CBadge color="primary" style={{ fontSize: 11 }}>
                    {stat.maxVisitDate || 'N/A'}
                  </CBadge>
                </CTableDataCell>

                {/* First - Last Check In */}
                <CTableDataCell>
                  {stat.visitsOnLastDate && stat.visitsOnLastDate.length > 0 ? (
                    <CBadge color="info" style={{ fontSize: 11 }}>
                      {stat.visitsOnLastDate[0].time} - {stat.visitsOnLastDate.slice(-1)[0].time}
                    </CBadge>
                  ) : (
                    <CBadge color="secondary" style={{ fontSize: 11 }}>N/A</CBadge>
                  )}
                </CTableDataCell>

                {/* Visit Duration */}
                <CTableDataCell>
                  {stat.visitsOnLastDate && stat.visitsOnLastDate.length > 1 ? (() => {
                    const times = stat.visitsOnLastDate.map(v => v.time).sort();
                    const [h1, m1] = times[0].split(':').map(Number);
                    const [h2, m2] = times[times.length - 1].split(':').map(Number);
                    const diff = (h2 * 60 + m2) - (h1 * 60 + m1);
                    const hours = Math.floor(diff / 60);
                    const mins = diff % 60;
                    return (
                      <CBadge color="secondary" style={{ fontSize: 11 }}>
                        {hours > 0 ? `${hours}h ` : ''}{mins}m
                      </CBadge>
                    );
                  })() : <CBadge color="secondary" style={{ fontSize: 11 }}>N/A</CBadge>}
                </CTableDataCell>

                {/* Sales Visits */}
                <CTableDataCell>
                  <CBadge color="info" style={{ fontSize: 11 }}>
                    {Object.values(stat.customerTypeVisits || {}).reduce((a, b) => a + b, 0)}
                  </CBadge>
                </CTableDataCell>
                {/* Avg Visits/Day */}
                <CTableDataCell>
                  <CBadge color="primary" style={{ fontSize: 11 }}>
                    {stat.avgVisitsPerDay ?? 'N/A'}
                  </CBadge>
                </CTableDataCell>

                {/* Orders (now consolidated) */}
                <CTableDataCell>
                  <CBadge color="primary" style={{ fontSize: 11 }}>
                    {stat.totalOrders ?? 0}
                  </CBadge>
                </CTableDataCell>

                {/* Target */}
                <CTableDataCell>
                  <CBadge color="secondary" style={{ fontSize: 11 }}>
                    {stat.target?.toLocaleString() ?? 0}
                  </CBadge>
                </CTableDataCell>

                {/* Sales GMV (now consolidated) */}
                <CTableDataCell>
                  <CBadge color="success" style={{ fontSize: 11 }}>
                    {stat.totalSales?.toLocaleString() ?? 0} ﷼
                  </CBadge>
                </CTableDataCell>

                {/* GMV Achieve % */}
                <CTableDataCell>
                  <CBadge color="success" style={{ fontSize: 11 }}>
                    {stat.gmvAchievement ?? 0}%
                  </CBadge>
                </CTableDataCell>
                {/* Unique Customers */}
                <CTableDataCell>
                  <CBadge color="info" style={{ fontSize: 11 }}>
                    {stat.uniqueOrderCustomers ?? '-'}
                  </CBadge>
                </CTableDataCell>

                {/* Calls */}
                <CTableDataCell>
                  <CBadge color="primary" style={{ fontSize: 11 }}>
                    {stat.totalTickets ?? 0}
                  </CBadge>
                </CTableDataCell>

                {/* Answered % */}
                <CTableDataCell>
                  <CBadge color="success" style={{ fontSize: 11 }}>
                    {stat.reachability ?? 0}%
                  </CBadge>
                </CTableDataCell>
                <CTableDataCell>
                  <CBadge color="warning" style={{ fontSize: 11 }}>
                    {stat.quotationsCount ?? 0}
                  </CBadge>
                </CTableDataCell>
              </CTableRow>
            ))}
          </CTableBody>
        </CTable>
      )}
    </div>
  );
};

export default Leaderboard;
