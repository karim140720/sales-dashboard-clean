import React, { useEffect, useState } from 'react';
import googleSheets from './googleSheets';
import { useAuth } from '../../context/AuthContext';
import { hasPermission, PERMISSIONS } from '../../context/permissions';

export default function DailyTasksPage() {
  const { user } = useAuth();
  const [data, setData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const sheetData = await googleSheets.getSheetData(null, 'Daily Tasks');
      setData(sheetData);
      setColumns(sheetData.length > 0 ? Object.keys(sheetData[0]) : []);
      setLoading(false);
    }
    fetchData();
  }, []);

  // Only allow admin and telesales
  if (!user || !(hasPermission(user.role, PERMISSIONS.VIEW_DASHBOARD) || user.role === 'telesales')) {
    return (
      <div style={{
        background: '#fff',
        borderRadius: '8px',
        padding: '24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        maxWidth: '600px',
        margin: '32px auto',
        textAlign: 'center'
      }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '16px' }}>
          Access Denied
        </h2>
        <p>You do not have permission to view this page.</p>
      </div>
    );
  }

  return (
    <div style={{
      background: '#fff',
      borderRadius: '8px',
      padding: '24px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
      maxWidth: '1000px',
      margin: '32px auto'
    }}>
      <h2 style={{ marginBottom: '16px', fontSize: '2rem', fontWeight: 600 }}>
        Daily Tasks
      </h2>
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <span>Loading...</span>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '1rem'
          }}>
            <thead>
              <tr>
                {columns.map(col => (
                  <th key={col} style={{
                    borderBottom: '2px solid #eee',
                    padding: '8px',
                    textAlign: 'left',
                    background: '#f7f7f7'
                  }}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  {columns.map(col => (
                    <td key={col} style={{
                      padding: '8px',
                      background: idx % 2 === 0 ? '#fafafa' : '#fff'
                    }}>{row[col]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}