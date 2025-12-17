import React from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { logoutUser } from './views/dashboard/googleAppsScriptApi'

// Smart polyfill loading - only load what's needed
const loadPolyfills = async () => {
  const needsPromise = !window.Promise
  const needsObjectAssign = !Object.assign
  const needsArrayFrom = !Array.from
  const needsSymbol = !window.Symbol

  const polyfillPromises = []
  
  if (needsPromise) polyfillPromises.push(import('core-js/modules/es.promise'))
  if (needsObjectAssign) polyfillPromises.push(import('core-js/modules/es.object.assign'))
  if (needsArrayFrom) polyfillPromises.push(import('core-js/modules/es.array.from'))
  if (needsSymbol) polyfillPromises.push(import('core-js/modules/es.symbol'))

  if (polyfillPromises.length > 0) {
    await Promise.all(polyfillPromises)
  }
}

// Global safe reload guard
;(function installSafeReloadGuard() {
  try {
    if (typeof window === 'undefined') return

    const KEY = '__safe_reload_attempts__'
    const MAX_ATTEMPTS = 3
    const WINDOW_MS = 30 * 1000 // 30 seconds window

    function getState() {
      try {
        const raw = sessionStorage.getItem(KEY)
        return raw ? JSON.parse(raw) : { count: 0, ts: 0 }
      } catch (e) {
        return { count: 0, ts: 0 }
      }
    }

    function setState(state) {
      try { sessionStorage.setItem(KEY, JSON.stringify(state)) } catch (e) {}
    }

    const originalReload = window.location && window.location.reload.bind(window.location)

    async function safeReload(force = false, opts = {}) {
      const now = Date.now()
      const state = getState()

      if (now - state.ts > WINDOW_MS) {
        state.count = 0
        state.ts = now
      }

      state.count += 1
      setState(state)

      if (force || state.count <= MAX_ATTEMPTS) {
        console.debug(`[safeReload] attempt ${state.count}/${MAX_ATTEMPTS} (force=${force})`)

        // If caller requested a forced safe reload, attempt to clear client caches
        // and unregister service workers so we get the newest assets. These operations
        // are best-effort and will never prevent the reload — errors are caught.
        if (force) {
          let unregisteredSW = 0
          let deletedCaches = 0
          try {
            // Unregister any service workers
            if (navigator && navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
              console.debug('[safeReload] attempting to unregister service workers')
              const regs = await navigator.serviceWorker.getRegistrations()
              for (const r of regs) {
                try {
                  const ok = await r.unregister()
                  if (ok) unregisteredSW += 1
                } catch (e) {
                  console.warn('[safeReload] failed to unregister SW', e)
                }
              }
            }

            // Clear CacheStorage entries
            if (window && window.caches && window.caches.keys) {
              console.debug('[safeReload] attempting to clear CacheStorage entries')
              const keys = await caches.keys()
              for (const key of keys) {
                try {
                  const ok = await caches.delete(key)
                  if (ok) deletedCaches += 1
                } catch (e) {
                  console.warn('[safeReload] failed to delete cache', key, e)
                }
              }
            }

            // Optional: clear auth state if requested by the caller
            if (opts && opts.clearAuth) {
              try {
                // Call server API to invalidate the session if possible
                const stored = localStorage.getItem('user') || sessionStorage.getItem('user')
                if (stored) {
                  try {
                    const parsed = JSON.parse(stored)
                    const email = parsed && parsed.username ? parsed.username : parsed && parsed.email ? parsed.email : null
                    if (email && logoutUser) {
                      console.debug('[safeReload] calling server-side logout for', email)
                      // Best-effort; don't await too long
                      try { await Promise.race([logoutUser(email), new Promise((_, reject) => setTimeout(() => reject(new Error('logout timeout')), 3000))]) } catch (e) { console.warn('[safeReload] server logout failed or timed out', e) }
                    }
                  } catch (e) { /* parsing might fail; ignore*/ }
                }
              } catch (e) { console.warn('[safeReload] failed server logout attempt', e) }
              try {
                console.debug('[safeReload] clearing auth state from storage')
                localStorage.removeItem('user')
                sessionStorage.removeItem('user')
                // Keep a lightweight flag so debugging can detect that we intentionally cleared auth
                try { localStorage.setItem('__safeReload_clearedAuth__', String(Date.now())) } catch (e) {}
              } catch (e) { console.warn('[safeReload] failed to clear auth storage', e) }
            }

            // Record a lightweight verification object globally so automated checks
            // or local development tooling can confirm the forced reload attempted
            // to clear caches/service-workers and optionally auth.
            try {
              window.__LAST_SAFE_RELOAD__ = { ts: Date.now(), force: true, unregisteredSW, deletedCaches, clearedAuth: !!(opts && opts.clearAuth) }
            } catch (ee) {}
            console.debug('[safeReload] completed clearing actions', { unregisteredSW, deletedCaches })
          } catch (e) {
            console.warn('[safeReload] error while clearing caches / unregistering SW', e)
          }
        }

        // If clearAuth option is present, prefer navigating to the login route
        // instead of a full hard reload to avoid reload loops in the login flow.
        if (opts && opts.clearAuth) {
          try {
            // If we're already at the login route, don't navigate again
            const onLoginRoute = (window.location.hash && window.location.hash.includes('/login')) || window.location.pathname === '/login' || window.location.href.includes('#/login')
            if (onLoginRoute) {
              console.debug('[safeReload] already on login route; skipping navigation')
              return
            }
            // Give the browser a short delay to process Cache/Service Worker unregister
            // then perform a soft navigation to the login route.
            setTimeout(() => {
              try {
                if (window.location.hash) {
                  // If using hash routing, set the hash
                  window.location.hash = '/login'
                } else {
                  // Otherwise use path navigation
                  window.location.href = '/#/login'
                }
              } catch (navErr) {
                console.warn('[safeReload] failed to navigate to login route', navErr)
                if (originalReload) originalReload()
                else window.location.href = window.location.href
              }
            }, 100)
          } catch (err) {
            console.warn('[safeReload] navigation to login failed, falling back to reload', err)
            if (originalReload) originalReload()
            else window.location.href = window.location.href
          }
        } else {
          if (originalReload) originalReload()
          else window.location.href = window.location.href
        }
      } else {
        console.warn('[safeReload] reload suppressed to prevent loop — exceed attempts in short time window')
        // Optionally show a user-friendly message in the UI; don't force reload
      }
    }

    // Attach to window for explicit use
    window.safeReload = safeReload

    // Try to override default reload so existing calls are protected.
    // Some browser environments make `location.reload` non-writable/non-configurable
    // which causes a TypeError when assigning to it — detect that and skip override.
    if (originalReload) {
      try {
        // Look for property descriptor either on the instance or on the prototype
        const proto = Object.getPrototypeOf(window.location) || window.Location?.prototype || null;
        const desc = Object.getOwnPropertyDescriptor(window.location, 'reload') || (proto && Object.getOwnPropertyDescriptor(proto, 'reload'));

        if (!desc || desc.writable || desc.configurable) {
          // Writable/configurable -> safe to override
          window.location.reload = function (_force) {
            // Respect force param if provided by callers
            safeReload(Boolean(_force))
          }
        } else {
          // Not writable/configurable — do not attempt assignment to avoid TypeError.
          // Keep window.safeReload available for explicit callers.
          console.debug('[safeReload] location.reload is not writable/configurable; skipping override')
        }
      } catch (assignErr) {
        // If anything goes wrong, we skip overriding reload and keep window.safeReload as the safe entry point.
        console.warn('[safeReload] skipped overriding location.reload due to error', assignErr)
      }
    }
  } catch (e) {
    // Silently ignore — we don't want this to break app startup
    console.warn('safeReload guard failed to install', e)
  }
})()

// Force light mode (migrated from force-light-mode.js)
;(function () {
  document.documentElement.classList.remove('dark')
  document.body.classList.remove('dark')
  document.documentElement.style.setProperty('color-scheme', 'light')
  const metaTheme = document.querySelector('meta[name="color-scheme"]')
  if (metaTheme) metaTheme.setAttribute('content', 'light')
  if (window.matchMedia) {
    try {
      Object.defineProperty(window, 'matchMedia', {
        value: (query) => {
          if (query.includes('prefers-color-scheme')) {
            const mql = {
              matches: query.includes('light'),
              media: query,
              onchange: null,
              addListener: () => {},
              removeListener: () => {},
              addEventListener: () => {},
              removeEventListener: () => {},
            }
            return mql
          }
          return window.matchMedia(query)
        },
        configurable: true,
      })
    } catch (e) {}
  }
})()

// Smart React mount detection with multiple strategies
const hideInitialLoader = () => {
  const loader = document.getElementById('initial-loader')
  if (loader) {
    loader.classList.add('hidden')
    setTimeout(() => {
      if (loader.parentNode) {
        loader.parentNode.removeChild(loader)
      }
    }, 500)
  }
}

// Fast React mount detection - close loading screen immediately when React renders
const detectReactMount = () => {
  // Strategy 1: Immediate check
  const checkRootContent = () => {
    const root = document.getElementById('root')
    if (root && root.children.length > 0) {
      hideInitialLoader()
      return true
    }
    return false
  }

  // Strategy 2: Fast MutationObserver - closes loading screen as soon as React renders
  const observeRootChanges = () => {
    const root = document.getElementById('root')
    if (!root) return

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
          hideInitialLoader()
          observer.disconnect()
        }
      })
    })

    observer.observe(root, { childList: true, subtree: true })
    
    // Cleanup after 3 seconds (reduced from 10s)
    setTimeout(() => observer.disconnect(), 3000)
  }

  // Strategy 3: Fast timeout fallback - reduced from 5s to 1s
  const timeoutFallback = setTimeout(() => {
    hideInitialLoader()
  }, 1000)

  // Start detection immediately
  if (!checkRootContent()) {
    observeRootChanges()
    
    // Fast RAF polling - check every 50ms (reduced from 100ms)
    const pollInterval = setInterval(() => {
      if (checkRootContent()) {
        clearInterval(pollInterval)
        clearTimeout(timeoutFallback)
      }
    }, 50)
    
    // Cleanup polling after 3 seconds (reduced from 10s)
    setTimeout(() => {
      clearInterval(pollInterval)
      clearTimeout(timeoutFallback)
    }, 3000)
  } else {
    clearTimeout(timeoutFallback)
  }
}

// Performance tracking: Mark app start (JavaScript execution start)
if (typeof window !== 'undefined' && window.performance && window.performance.mark) {
  window.performance.mark('app-start')
  // Store start time for manual calculations
  window.__APP_START_TIME__ = performance.now()
  
  // Also log time from PWA open if available
  if (window.__PWA_START_TIME__) {
    const timeFromPWAOpen = performance.now() - window.__PWA_START_TIME__
    console.log(`⏱️ Time from PWA open to JS start: ${timeFromPWAOpen.toFixed(2)}ms`)
  }
}

// Initialize app with polyfills and mount detection
let appInitialized = false;
const initializeApp = async () => {
  if (appInitialized) return; // Prevent double initialization during HMR
  appInitialized = true;
  
  try {
    // Load polyfills first
    await loadPolyfills()
    
    // Start mount detection
    detectReactMount()
    
    // Import and render app
    const { default: App } = await import('./App')
    const { default: store } = await import('./store')
    
    createRoot(document.getElementById('root')).render(
      <Provider store={store}>
        <App />
      </Provider>,
    )
  } catch (error) {
    console.error('Failed to initialize app:', error)
    hideInitialLoader()
  }
}

// Start the app
initializeApp()
