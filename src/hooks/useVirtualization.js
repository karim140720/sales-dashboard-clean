import { useEffect, useState } from 'react'

/**
 * Hook for virtualizing large lists
 * Returns pagination info and sliced data for rendering
 * 
 * Use this to render only visible rows when you have 1000+ items
 * Manually if you can't use react-window for some reason
 */
export function useVirtualList(items, itemHeight = 50, containerHeight = 600) {
  const [scrollTop, setScrollTop] = useState(0)
  
  const visibleCount = Math.ceil(containerHeight / itemHeight)
  const startIndex = Math.floor(scrollTop / itemHeight)
  const endIndex = Math.min(startIndex + visibleCount, items.length)
  
  const visibleItems = items.slice(startIndex, endIndex)
  const offsetY = startIndex * itemHeight
  
  return {
    visibleItems,
    startIndex,
    endIndex,
    offsetY,
    scrollTop,
    setScrollTop,
    visibleCount,
  }
}

/**
 * Hook for pagination
 * Simpler than virtualization but requires rendering all visible pages
 */
export function usePagination(items, pageSize = 20) {
  const [currentPage, setCurrentPage] = useState(1)
  
  const totalPages = Math.ceil(items.length / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const endIndex = Math.min(startIndex + pageSize, items.length)
  const pageItems = items.slice(startIndex, endIndex)
  
  const goToPage = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)))
  }
  
  const nextPage = () => goToPage(currentPage + 1)
  const prevPage = () => goToPage(currentPage - 1)
  
  return {
    currentPage,
    totalPages,
    pageItems,
    startIndex,
    endIndex,
    goToPage,
    nextPage,
    prevPage,
    hasNextPage: currentPage < totalPages,
    hasPrevPage: currentPage > 1,
  }
}

/**
 * Hook for lazy loading data
 * Loads more items as user scrolls
 */
export function useInfiniteScroll(
  items,
  hasMore,
  onLoadMore,
  threshold = 200
) {
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      if (!hasMore || isLoading) return

      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight
      const windowHeight = window.innerHeight

      if (docHeight - (scrollTop + windowHeight) < threshold) {
        setIsLoading(true)
        onLoadMore?.().finally(() => setIsLoading(false))
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [hasMore, isLoading, threshold, onLoadMore])

  return { isLoading, hasMore }
}

export default {
  useVirtualList,
  usePagination,
  useInfiniteScroll,
}
