import React, { useState } from 'react'
import '../styles/filter-panel.css'

/**
 * Progressive Disclosure Filter Panel
 * Shows basic filters by default, advanced filters hidden behind toggle
 * Reduces cognitive overload and improves UX
 */
export function FilterPanel({ 
  onFilterChange, 
  basicFilters = [],
  advancedFilters = [],
  onReset = null,
}) {
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [filters, setFilters] = useState({})

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    onFilterChange?.(newFilters)
  }

  const handleReset = () => {
    setFilters({})
    setShowAdvanced(false)
    onReset?.()
  }

  const activeFilters = Object.values(filters).filter(v => v && v !== '').length

  return (
    <div className="filter-panel">
      {/* Header with reset button */}
      <div className="filter-header">
        <h4 className="filter-title">
          <span className="filter-icon">🔍</span>
          Filters {activeFilters > 0 && <span className="filter-badge">{activeFilters}</span>}
        </h4>
        {activeFilters > 0 && (
          <button 
            className="btn-reset" 
            onClick={handleReset}
            title="Clear all filters"
          >
            ✕ Clear
          </button>
        )}
      </div>

      {/* Basic Filters - Always Visible */}
      <div className="filter-section basic-filters">
        {basicFilters.map(filter => (
          <div key={filter.key} className="filter-group">
            <label htmlFor={filter.key} className="filter-label">
              {filter.label}
            </label>
            {filter.type === 'select' ? (
              <select
                id={filter.key}
                className="filter-input"
                value={filters[filter.key] || ''}
                onChange={(e) => handleFilterChange(filter.key, e.target.value)}
              >
                <option value="">{filter.placeholder || 'All'}</option>
                {filter.options?.map(opt => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            ) : filter.type === 'date' ? (
              <input
                id={filter.key}
                type="date"
                className="filter-input"
                value={filters[filter.key] || ''}
                onChange={(e) => handleFilterChange(filter.key, e.target.value)}
              />
            ) : (
              <input
                id={filter.key}
                type={filter.type || 'text'}
                className="filter-input"
                placeholder={filter.placeholder}
                value={filters[filter.key] || ''}
                onChange={(e) => handleFilterChange(filter.key, e.target.value)}
              />
            )}
          </div>
        ))}
      </div>

      {/* Advanced Filters Toggle */}
      {advancedFilters && advancedFilters.length > 0 && (
        <>
          <button
            className="toggle-advanced"
            onClick={() => setShowAdvanced(!showAdvanced)}
            aria-expanded={showAdvanced}
          >
            <span className="toggle-icon">{showAdvanced ? '▼' : '▶'}</span>
            <span className="toggle-text">
              {showAdvanced ? 'Hide Advanced' : 'Show Advanced Filters'}
            </span>
          </button>

          {/* Advanced Filters - Collapsible */}
          {showAdvanced && (
            <div className="filter-section advanced-filters">
              {advancedFilters.map(filter => (
                <div key={filter.key} className="filter-group">
                  <label htmlFor={filter.key} className="filter-label">
                    {filter.label}
                  </label>
                  {filter.type === 'select' ? (
                    <select
                      id={filter.key}
                      className="filter-input"
                      value={filters[filter.key] || ''}
                      onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                    >
                      <option value="">{filter.placeholder || 'All'}</option>
                      {filter.options?.map(opt => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : filter.type === 'date' ? (
                    <input
                      id={filter.key}
                      type="date"
                      className="filter-input"
                      value={filters[filter.key] || ''}
                      onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                    />
                  ) : (
                    <input
                      id={filter.key}
                      type={filter.type || 'text'}
                      className="filter-input"
                      placeholder={filter.placeholder}
                      value={filters[filter.key] || ''}
                      onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default FilterPanel
