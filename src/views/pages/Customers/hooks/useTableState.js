/**
 * Custom Hook: useTableState
 * Manages table pagination, search, sorting, and filtering
 */

import { useState } from 'react';

export function useTableState() {
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: null });
  const [showFilters, setShowFilters] = useState(false);
  const [columnFilters, setColumnFilters] = useState({
    status: [],
    lastVisitDays: null,
    assignee: null,
  });

  return {
    currentPage,
    setCurrentPage,
    search,
    setSearch,
    sortConfig,
    setSortConfig,
    showFilters,
    setShowFilters,
    columnFilters,
    setColumnFilters,
  };
}
