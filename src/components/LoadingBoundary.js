import React from 'react'

const LoadingBoundary = ({ children }) => {
  // COMPLETELY NON-BLOCKING: Always show children immediately
  // Homepage renders right after purple loading screen closes
  return children
};

export default LoadingBoundary;