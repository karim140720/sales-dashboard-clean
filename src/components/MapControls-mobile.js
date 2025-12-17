import React, { useState } from 'react'

const MapControlsMobile = ({ 
  onPlanRoute, 
  onClearRoute, 
  onSaveRoute, 
  onLoadRoute, 
  onExportRoute,
  route, 
  userLocation, 
  selectedCount,
  totalCustomers,
  isPlanning,
  viewMode,
  onViewModeChange,
  searchTerm,
  onSearchChange,
  onFilterChange,
  filters
}) => {
  const [showFilters, setShowFilters] = useState(false)
  
  return (
    <div className="modern-controls">
      {/* Primary Controls */}
      <div className="controls-row">
        <div className="search-section">
          <div className="search-box">
            <i className="bi bi-search"></i>
            <input
              type="text"
              placeholder="Search customers..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="search-input"
            />
          </div>
          
          <button 
            className="filter-toggle-btn"
            onClick={() => setShowFilters(!showFilters)}
          >
            <i className="bi bi-funnel"></i>
            Filters
          </button>
        </div>
        
        <div className="action-buttons">
          <button 
            className="modern-btn plan-btn"
            onClick={onPlanRoute}
            disabled={!userLocation || selectedCount === 0 || isPlanning}
          >
            <i className="bi bi-route"></i>
            {isPlanning ? 'Planning...' : 'Plan Route'}
          </button>
          
          {route.length > 1 && (
            <button 
              className="modern-btn clear-btn"
              onClick={onClearRoute}
            >
              <i className="bi bi-x-circle"></i>
              Clear
            </button>
          )}
        </div>
      </div>
      
      {/* View Mode Toggle */}
      <div className="view-toggle-section">
        <div className="view-toggle">
          <button
            className={`toggle-btn ${viewMode === 'map' ? 'active' : ''}`}
            onClick={() => onViewModeChange('map')}
          >
            <i className="bi bi-map"></i>
            Map
          </button>
          <button
            className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => onViewModeChange('list')}
          >
            <i className="bi bi-list"></i>
            List
          </button>
        </div>
        
        <div className="stats">
          <span className="stat">
            <i className="bi bi-people"></i>
            {totalCustomers} customers
          </span>
          {selectedCount > 0 && (
            <span className="stat selected">
              <i className="bi bi-check-circle"></i>
              {selectedCount} selected
            </span>
          )}
        </div>
      </div>
      
      {/* Advanced Filters Panel */}
      {showFilters && (
        <div className="filters-panel">
          <div className="filters-header">
            <h3>Advanced Filters</h3>
            <button 
              className="close-btn"
              onClick={() => setShowFilters(false)}
            >
              <i className="bi bi-x"></i>
            </button>
          </div>
          
          <div className="filters-content">
            <div className="filter-group">
              <label>City</label>
              <select 
                value={filters.city}
                onChange={(e) => onFilterChange('city', e.target.value)}
              >
                <option value="">All Cities</option>
                {filters.cities?.map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>
            
            <div className="filter-group">
              <label>District</label>
              <select 
                value={filters.district}
                onChange={(e) => onFilterChange('district', e.target.value)}
              >
                <option value="">All Districts</option>
                {filters.districts?.map(district => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
            </div>
            
            <div className="filter-group">
              <label>Status</label>
              <select 
                value={filters.status}
                onChange={(e) => onFilterChange('status', e.target.value)}
              >
                <option value="">All Status</option>
                <option value="visited">Visited</option>
                <option value="not-visited">Not Visited</option>
              </select>
            </div>
            
            <div className="filter-group">
              <label>Assignee</label>
              <select 
                value={filters.assignee}
                onChange={(e) => onFilterChange('assignee', e.target.value)}
              >
                <option value="">All Assignees</option>
                {filters.assignees?.map(assignee => (
                  <option key={assignee} value={assignee}>{assignee}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
      
      {/* Route Summary */}
      {route.length > 1 && (
        <div className="route-summary">
          <div className="route-stats">
            <div className="stat">
              <i className="bi bi-geo-alt"></i>
              <span>{route.length - 1} Stops</span>
            </div>
            <div className="stat">
              <i className="bi bi-clock"></i>
              <span>~{Math.round(route.length * 15)} min</span>
            </div>
            <div className="stat">
              <i className="bi bi-speedometer2"></i>
              <span>~{Math.round(route.length * 2.5)} km</span>
            </div>
          </div>
          
          <div className="route-actions">
            <button 
              className="modern-btn save-btn"
              onClick={onSaveRoute}
            >
              <i className="bi bi-save"></i>
              Save
            </button>
            <button 
              className="modern-btn export-btn"
              onClick={onExportRoute}
            >
              <i className="bi bi-download"></i>
              Export
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default MapControlsMobile