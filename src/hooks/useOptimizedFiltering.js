import { useMemo } from 'react';

export const useOptimizedFiltering = (data, filters, deps) => {
  return useMemo(() => {
    if (!data || !data.length) return [];
    
    return data.filter(item => {
      let matches = true;
      
      // Apply each filter
      Object.entries(filters).forEach(([key, value]) => {
        if (value && item[key] !== value) {
          matches = false;
        }
      });
      
      return matches;
    });
  }, [data, ...deps]);
};

export const usePaginatedData = (data, pageSize = 10) => {
  const [page, setPage] = useState(1);
  
  const paginatedData = useMemo(() => {
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    return data.slice(start, end);
  }, [data, page, pageSize]);
  
  return {
    paginatedData,
    page,
    setPage,
    totalPages: Math.ceil(data.length / pageSize)
  };
};