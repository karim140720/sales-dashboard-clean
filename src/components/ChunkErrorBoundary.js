import React from 'react'
import { CAlert, CButton, CSpinner } from '@coreui/react'

class ChunkErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null,
      retryCount: 0,
      isRetrying: false,
      isHMRUpdate: false
    }
    this.hmrUpdateInProgress = false
  }

  componentDidMount() {
    // Listen for Vite HMR updates to prevent reload loops during development
    if (import.meta.hot) {
      import.meta.hot.on('vite:beforeUpdate', () => {
        this.hmrUpdateInProgress = true
        this.setState({ isHMRUpdate: true })
      })
      import.meta.hot.on('vite:afterUpdate', () => {
        this.hmrUpdateInProgress = false
        this.setState({ isHMRUpdate: false })
        // Clear any errors that occurred during HMR
        if (this.state.hasError) {
          this.setState({ hasError: false, error: null, errorInfo: null })
        }
      })
    }
  }

  static getDerivedStateFromError(error) {
    // Check if it is a chunk loading error
    const isChunkError = error.message && (
      error.message.includes('Loading chunk') ||
      error.message.includes('Loading CSS chunk') ||
      error.message.includes('ChunkLoadError') ||
      error.message.includes('Loading module')
    )
    
    return { 
      hasError: true, 
      isChunkError,
      retryCount: 0
    }
  }

  componentDidCatch(error, errorInfo) {
    // Don't log errors during HMR updates - they're expected and temporary
    if (this.hmrUpdateInProgress) {
      console.log('HMR update in progress, skipping error handling')
      this.setState({ hasError: false, error: null, errorInfo: null })
      return
    }
    
    console.error('ChunkErrorBoundary caught an error:', error, errorInfo)
    this.setState({
      error,
      errorInfo
    })

    // Log chunk loading errors for debugging
    if (error.message && error.message.includes('Loading chunk')) {
      console.warn('Chunk loading failed, this might be due to a new deployment')
    }
  }

  handleRetry = async () => {
    // Prevent infinite retry loops
    const retryKey = 'chunk_error_retry_count';
    const retryTimeKey = 'chunk_error_retry_time';
    const maxRetries = 3;
    const timeWindow = 30000; // 30 seconds
    
    const now = Date.now();
    const lastRetryTime = parseInt(sessionStorage.getItem(retryTimeKey) || '0');
    const retryCount = parseInt(sessionStorage.getItem(retryKey) || '0');
    
    // Reset counter if enough time has passed
    if (now - lastRetryTime > timeWindow) {
      sessionStorage.setItem(retryKey, '0');
      sessionStorage.setItem(retryTimeKey, now.toString());
    }
    
    // Prevent retry if we've exceeded the limit
    if (retryCount >= maxRetries) {
      console.warn('Chunk error retry limit reached. Please refresh manually.');
      this.setState({ isRetrying: false });
      alert('Too many retry attempts. Please refresh the page manually or contact support.');
      return;
    }
    
    this.setState({ isRetrying: true })
    
    try {
      // Increment retry counter
      const currentCount = parseInt(sessionStorage.getItem(retryKey) || '0');
      sessionStorage.setItem(retryKey, (currentCount + 1).toString());
      sessionStorage.setItem(retryTimeKey, Date.now().toString());
      
      // Clear module cache and reload
      if (window.location.hash) {
        if (window.safeReload) window.safeReload(true)
        else console.warn('safeReload not available — manual refresh required')
      } else {
        // For chunk errors, try to reload the specific chunk
        const { retryCount: stateRetryCount } = this.state
        if (stateRetryCount < 3) {
          this.setState({ retryCount: stateRetryCount + 1 })
          setTimeout(() => {
            if (window.safeReload) window.safeReload(true)
            else console.warn('safeReload not available — manual refresh required')
          }, 2000) // Fixed 2 second delay instead of exponential
        } else {
          if (window.safeReload) window.safeReload(true)
          else console.warn('safeReload not available — manual refresh required')
        }
      }
    } catch (retryError) {
      console.error('Retry failed:', retryError)
      this.setState({ isRetrying: false })
    }
  }

  handleReload = () => {
    if (window.safeReload) window.safeReload(true)
    else console.warn('safeReload not available — manual refresh required')
  }

  render() {
    if (this.state.hasError) {
      const { isChunkError, retryCount, isRetrying } = this.state
      
      if (isChunkError) {
        return (
          <div className="d-flex align-items-center justify-content-center min-vh-100">
            <div className="text-center p-4" style={{ maxWidth: '500px' }}>
              <div className="mb-4">
                <i className="cil-warning text-warning" style={{ fontSize: '4rem' }}></i>
              </div>
              
              <h4 className="mb-3">Update Available</h4>
              <p className="text-muted mb-4">
                A new version of the application is available. Please refresh to get the latest features and improvements.
              </p>
              
              <div className="d-flex gap-2 justify-content-center">
                <CButton 
                  color="primary" 
                  onClick={this.handleRetry}
                  disabled={isRetrying}
                >
                  {isRetrying ? (
                    <>
                      <CSpinner size="sm" className="me-2" />
                      Updating...
                    </>
                  ) : (
                    'Update Now'
                  )}
                </CButton>
                
                {retryCount > 0 && (
                  <CButton 
                    color="secondary" 
                    variant="outline" 
                    onClick={this.handleReload}
                  >
                    Force Reload
                  </CButton>
                )}
              </div>
              
              {retryCount > 0 && (
                <p className="text-muted mt-3 small">
                  Retry attempt: {retryCount}/3
                </p>
              )}
            </div>
          </div>
        )
      }

      // Generic error fallback
      return (
        <div className="d-flex align-items-center justify-content-center min-vh-100">
          <div className="text-center p-4" style={{ maxWidth: '500px' }}>
            <div className="mb-4">
              <i className="cil-warning text-danger" style={{ fontSize: '4rem' }}></i>
            </div>
            
            <h4 className="mb-3">Something went wrong</h4>
            <p className="text-muted mb-4">
              We encountered an unexpected error. Please try refreshing the page.
            </p>
            
            <CButton color="primary" onClick={this.handleReload}>
              Refresh Page
            </CButton>
            
            {process.env.NODE_ENV === 'development' && (
              <details className="mt-4 text-start">
                <summary className="text-muted small">Error Details</summary>
                <pre className="mt-2 p-3 bg-light rounded small" style={{ fontSize: '0.75rem' }}>
                  {this.state.error && this.state.error.toString()}
                  {this.state.errorInfo && this.state.errorInfo.componentStack}
                </pre>
              </details>
            )}
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ChunkErrorBoundary
