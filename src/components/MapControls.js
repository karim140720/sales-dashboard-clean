import React, { useState } from 'react'

const MapControls = ({ 
  onPlanRoute, 
  onClearRoute, 
  onSaveRoute, 
  onLoadRoute, 
  onExportRoute,
  onCenterOnLocation,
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
    <div className="enhanced-map-controls">
      {/* Top Control Bar */}
      <div className="control-bar">
        <div className="control-group">
          <button 
            className="btn btn-primary btn-lg control-btn"
            onClick={onPlanRoute}
            disabled={!userLocation || selectedCount === 0 || isPlanning}
          >
            <i className="bi bi-route me-2"></i>
            {isPlanning ? 'Planning...' : 'Plan Route'}
          </button>
          
          {route.length > 1 && (
            <>
              <button className="btn btn-success control-btn" onClick={onSaveRoute}>
                <i className="bi bi-save me-2"></i>
                Save Route
              </button>
              <button className="btn btn-info control-btn" onClick={onLoadRoute}>
                <i className="bi bi-folder-open me-2"></i>
                Load Route
              </button>
              <button className="btn btn-warning control-btn" onClick={onExportRoute}>
                <i className="bi bi-download me-2"></i>
                Export
              </button>
              <button className="btn btn-outline-danger control-btn" onClick={onClearRoute}>
                <i className="bi bi-x-circle me-2"></i>
                Clear
              </button>
            </>
          )}
        </div>
        
        <div className="control-group">
          <div className="search-box">
            <i className="bi bi-search search-icon"></i>
            <input
              type="text"
              placeholder="Search customers..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="search-input"
            />
          </div>
          
          <button 
            className="btn btn-outline-secondary control-btn"
            onClick={() => setShowFilters(!showFilters)}
          >
            <i className="bi bi-funnel me-2"></i>
            Filters
          </button>
          
          <div className="view-mode-toggle">
            <button
              className={`btn ${viewMode === 'map' ? 'btn-primary' : 'btn-outline-primary'} control-btn`}
              onClick={() => onViewModeChange('map')}
            >
              <i className="bi bi-map me-1"></i>
              Map
            </button>
            <button
              className={`btn ${viewMode === 'list' ? 'btn-primary' : 'btn-outline-primary'} control-btn`}
              onClick={() => onViewModeChange('list')}
            >
              <i className="bi bi-list me-1"></i>
              List
            </button>
          </div>
          
          {/* Location Button */}
          {userLocation && (
            <button 
              className="btn btn-outline-success control-btn location-btn"
              onClick={onCenterOnLocation}
              title="Center on my location"
            >
              <i className="bi bi-geo-alt-fill me-1"></i>
              My Location
            </button>
          )}
        </div>
      </div>
      
      {/* Advanced Filters Panel */}
      {showFilters && (
        <div className="filters-panel">
          <div className="filter-row">
            <div className="filter-group">
              <label>City</label>
              <select 
                className="form-select"
                value={filters.city}
                onChange={(e) => onFilterChange('city', e.target.value)}
              >
                <option value="">All Cities</option>
                {filters.cities.map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>
            
            <div className="filter-group">
              <label>District</label>
              <select 
                className="form-select"
                value={filters.district}
                onChange={(e) => onFilterChange('district', e.target.value)}
              >
                <option value="">All Districts</option>
                {filters.districts.map(district => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
            </div>
            
            <div className="filter-group">
              <label>Status</label>
              <select 
                className="form-select"
                value={filters.status}
                onChange={(e) => onFilterChange('status', e.target.value)}
              >
                <option value="">All</option>
                <option value="visited">Visited</option>
                <option value="not-visited">Not Visited</option>
              </select>
            </div>
            
            <div className="filter-group">
              <label>Priority</label>
              <select 
                className="form-select"
                value={filters.priority}
                onChange={(e) => onFilterChange('priority', e.target.value)}
              >
                <option value="">All</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
        </div>
      )}
      
      {/* Route Summary */}
      {route.length > 1 && (
        <div className="route-summary">
          <div className="summary-stats">
            <div className="stat-item">
              <i className="bi bi-geo-alt text-primary"></i>
              <span>{route.length - 1} Stops</span>
            </div>
            <div className="stat-item">
              <i className="bi bi-clock text-info"></i>
              <span>~{Math.round(route.length * 15)} min</span>
            </div>
            <div className="stat-item">
              <i className="bi bi-speedometer2 text-success"></i>
              <span>~{Math.round(route.length * 2.5)} km</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MapControls