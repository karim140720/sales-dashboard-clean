/**
 * Performance Optimization Utilities for Customers Page
 * These utilities help reduce re-renders and improve performance
 */

import React, { useMemo, useCallback, memo } from 'react';

/**
 * Memoized customer row component - prevents re-renders unless data changes
 */
export const MemoizedCustomerRow = memo(({ row, onViewProfile, onAssignClick, onReachClick, onCheckInClick, columns, lang }) => {
  const handleViewClick = useCallback(() => {
    onViewProfile(row);
  }, [row, onViewProfile]);

  const handleAssignClick = useCallback(() => {
    onAssignClick(row);
  }, [row, onAssignClick]);

  const handleReachClick = useCallback((e) => {
    onReachClick(row, e);
  }, [row, onReachClick]);

  const handleCheckInClick = useCallback(() => {
    onCheckInClick(row);
  }, [row, onCheckInClick]);

  return (
    <tr style={{ cursor: 'pointer', backgroundColor: row.isTodaysTarget ? '#fff3cd' : undefined }}>
      {columns.map((col) => (
        <td key={col.key} style={{ padding: '12px', fontSize: '0.9rem', maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {col.render ? col.render(row) : row[col.key]}
        </td>
      ))}
      <td style={{ padding: '8px', textAlign: 'center' }}>
        <div className="btn-group btn-group-sm" role="group">
          <button className="btn btn-sm btn-outline-primary" title={lang === 'ar' ? 'عرض الملف' : 'View'} onClick={handleViewClick}>
            <span style={{ fontSize: '14px' }}>👁️</span>
          </button>
          <button className="btn btn-sm btn-outline-success" title={lang === 'ar' ? 'تعيين' : 'Assign'} onClick={handleAssignClick}>
            <span style={{ fontSize: '14px' }}>✏️</span>
          </button>
          <button className="btn btn-sm btn-outline-info" title={lang === 'ar' ? 'تواصل' : 'Reach'} onClick={handleReachClick}>
            <span style={{ fontSize: '14px' }}>📞</span>
          </button>
          <button className="btn btn-sm btn-outline-warning" title={lang === 'ar' ? 'تسجيل زيارة' : 'Check-In'} onClick={handleCheckInClick}>
            <span style={{ fontSize: '14px' }}>✔️</span>
          </button>
        </div>
      </td>
    </tr>
  );
}, (prevProps, nextProps) => {
  // Custom comparison - return true if props are equal (skip re-render)
  return (
    prevProps.row === nextProps.row &&
    prevProps.lang === nextProps.lang &&
    prevProps.columns === nextProps.columns
  );
});

MemoizedCustomerRow.displayName = 'MemoizedCustomerRow';

/**
 * Virtual scroller helper - renders only visible rows
 * Simulates virtualization without heavy dependencies
 */
export const VirtualizedCustomerList = memo(({ data, renderRow, rowHeight = 60, containerHeight = 600, startIndex = 0, endIndex }) => {
  const visibleRows = data.slice(startIndex, endIndex || Math.ceil(containerHeight / rowHeight));
  const offsetY = startIndex * rowHeight;

  return (
    <div style={{ position: 'relative', height: containerHeight, overflow: 'auto' }}>
      <div style={{ height: data.length * rowHeight }}>
        <div style={{ transform: `translateY(${offsetY}px)` }}>
          {visibleRows.map((row, idx) => (
            <div key={startIndex + idx} style={{ height: rowHeight }}>
              {renderRow(row)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.data === nextProps.data &&
    prevProps.startIndex === nextProps.startIndex &&
    prevProps.endIndex === nextProps.endIndex
  );
});

VirtualizedCustomerList.displayName = 'VirtualizedCustomerList';

/**
 * Debounced search handler - reduces recalculations during typing
 */
export const createDebouncedSearch = (callback, delay = 300) => {
  let timeoutId;
  return (value) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      callback(value);
    }, delay);
  };
};

/**
 * Lightweight pagination component
 */
export const PaginationComponent = memo(({ currentPage, totalPages, onPageChange, lang }) => {
  const getItems = (current, total) => {
    const items = [];
    if (total <= 7) {
      for (let i = 1; i <= total; i++) items.push(i);
    } else {
      items.push(1);
      if (current > 4) items.push('...');
      let start = Math.max(2, current - 2);
      let end = Math.min(total - 1, current + 2);
      for (let i = start; i <= end; i++) items.push(i);
      if (current < total - 3) items.push('...');
      items.push(total);
    }
    return items;
  };

  const items = useMemo(() => getItems(currentPage, totalPages), [currentPage, totalPages]);

  return (
    <nav>
      <ul className="pagination justify-content-center" style={{ marginTop: '20px' }}>
        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
          <button className="page-link" onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}>
            {lang === 'ar' ? '«' : '‹'}
          </button>
        </li>
        {items.map((item, idx) => (
          <li key={idx} className={`page-item ${item === '...' ? 'disabled' : currentPage === item ? 'active' : ''}`}>
            <button
              className="page-link"
              onClick={() => typeof item === 'number' && onPageChange(item)}
              disabled={item === '...'}
            >
              {item}
            </button>
          </li>
        ))}
        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
          <button className="page-link" onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}>
            {lang === 'ar' ? '«' : '›'}
          </button>
        </li>
      </ul>
    </nav>
  );
});

PaginationComponent.displayName = 'PaginationComponent';

/**
 * Filter bar component - memoized to avoid re-renders
 */
export const FilterBar = memo(({ 
  search, 
  onSearchChange, 
  columnFilters, 
  onFilterChange, 
  onResetFilters, 
  hasActiveFilters,
  showFilters,
  onToggleFilters,
  lang 
}) => {
  return (
    <div className="filter-bar" style={{ marginBottom: '20px' }}>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder={lang === 'ar' ? 'بحث باسم أو رقم...' : 'Search by name or phone...'}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="form-control"
          style={{ minWidth: '200px', maxWidth: '300px' }}
        />
        <button 
          className="btn btn-sm btn-outline-secondary"
          onClick={onToggleFilters}
        >
          {showFilters ? (lang === 'ar' ? 'إخفاء المرشحات' : 'Hide Filters') : (lang === 'ar' ? 'عرض المرشحات' : 'Show Filters')}
        </button>
        {hasActiveFilters && (
          <button 
            className="btn btn-sm btn-outline-danger"
            onClick={onResetFilters}
          >
            {lang === 'ar' ? 'إعادة تعيين' : 'Reset'}
          </button>
        )}
      </div>
    </div>
  );
});

FilterBar.displayName = 'FilterBar';

/**
 * Load more button for pagination
 */
export const LoadMoreButton = memo(({ currentPage, totalPages, onLoadMore, lang, isLoading }) => {
  if (currentPage >= totalPages) return null;
  
  return (
    <div style={{ textAlign: 'center', marginTop: '20px' }}>
      <button 
        className="btn btn-outline-primary"
        onClick={onLoadMore}
        disabled={isLoading}
      >
        {isLoading ? (lang === 'ar' ? 'جاري التحميل...' : 'Loading...') : (lang === 'ar' ? 'تحميل المزيد' : 'Load More')}
      </button>
    </div>
  );
});

LoadMoreButton.displayName = 'LoadMoreButton';

/**
 * Optimized stats calculation - cached until dependencies change
 */
export const calculateTableStats = (data) => {
  return useMemo(() => ({
    total: data.length,
    visited: data.filter(d => d.isVisited).length,
    unvisited: data.filter(d => !d.isVisited).length,
    assigned: data.filter(d => d.Assignee).length,
  }), [data]);
};

/**
 * Batch process large datasets in chunks
 */
export const batchProcessData = async (items, processor, batchSize = 100, onProgress) => {
  const results = [];
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const processed = batch.map(processor);
    results.push(...processed);
    if (onProgress) onProgress((i + batchSize) / items.length);
    await new Promise(resolve => setTimeout(resolve, 0)); // Yield to browser
  }
  return results;
};

/**
 * Cache manager for API responses
 */
export class ResponseCache {
  constructor(ttl = 5 * 60 * 1000) { // 5 minutes default
    this.cache = new Map();
    this.ttl = ttl;
  }

  set(key, value) {
    this.cache.set(key, {
      value,
      timestamp: Date.now(),
    });
  }

  get(key) {
    const entry = this.cache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }
    return entry.value;
  }

  clear() {
    this.cache.clear();
  }
}

export default {
  MemoizedCustomerRow,
  VirtualizedCustomerList,
  createDebouncedSearch,
  PaginationComponent,
  FilterBar,
  LoadMoreButton,
  batchProcessData,
  ResponseCache,
};
