import React from 'react'
import '../styles/skeleton-loader.css'

/**
 * SkeletonLoader Component
 * Shows a skeleton placeholder while data is loading
 * Improves perceived performance
 */
export function SkeletonTableRow({ columns = 4 }) {
  return (
    <div className="skeleton-row">
      {[...Array(columns)].map((_, i) => (
        <div key={i} className="skeleton-cell" />
      ))}
    </div>
  )
}

export function SkeletonCustomerTable({ rows = 5, columns = 5 }) {
  return (
    <div className="skeleton-table">
      {/* Header */}
      <div className="skeleton-header">
        <SkeletonTableRow columns={columns} />
      </div>

      {/* Rows */}
      <div className="skeleton-body">
        {[...Array(rows)].map((_, i) => (
          <SkeletonTableRow key={i} columns={columns} />
        ))}
      </div>
    </div>
  )
}

export function SkeletonCardList({ count = 5 }) {
  return (
    <div className="skeleton-card-list">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="skeleton-card">
          <div className="skeleton-card-header">
            <div className="skeleton-cell skeleton-title" />
          </div>
          <div className="skeleton-card-body">
            <div className="skeleton-cell skeleton-text" />
            <div className="skeleton-cell skeleton-text" />
            <div className="skeleton-cell skeleton-text" />
          </div>
          <div className="skeleton-card-footer">
            <div className="skeleton-cell skeleton-button" />
            <div className="skeleton-cell skeleton-button" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function SkeletonDashboard() {
  return (
    <div className="skeleton-dashboard">
      <div className="skeleton-header-section">
        <SkeletonTableRow columns={4} />
      </div>
      <div className="skeleton-content">
        <SkeletonCustomerTable rows={8} columns={5} />
      </div>
    </div>
  )
}

export default {
  SkeletonTableRow,
  SkeletonCustomerTable,
  SkeletonCardList,
  SkeletonDashboard,
}
