import React, { createContext, useContext, useState, useEffect } from 'react'
import { createHmrProvider } from './hmrSafeProvider'

// Simple SHA-256 hashing for frontend
export async function hashPassword(password) {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    try {
      const encoder = new TextEncoder()
      const data = encoder.encode(password)
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', data)
      return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
    } catch (error) {
      console.warn('Crypto API failed, using fallback:', error)
      return fallbackHash(password)
    }
  } else {
    console.warn('Crypto API not available, using fallback')
    return fallbackHash(password)
  }
}

// Fallback hash function for when crypto API is not available
function fallbackHash(password) {
  let hash = 0
  if (password.length === 0) return hash.toString()
  
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32-bit integer
  }
  
  return Math.abs(hash).toString(16)
}
export const USER_ROLES = ['admin', 'supervisor', 'manager', 'sales_agent', 'telesales']
const AuthContext = createContext(null)


import { fetchUsers, clearForceLogout } from '../views/dashboard/googleAppsScriptApi'
import { useLocation } from 'react-router-dom'

// Cache for users list to avoid repeated API calls
const usersCache = {
  data: null,
  timestamp: null,
  CACHE_DURATION: 5 * 60 * 1000 // 5 minutes
}

// Helper to get cached users or fetch if expired
function getCachedUsers() {
  if (usersCache.data && usersCache.timestamp && 
      Date.now() - usersCache.timestamp < usersCache.CACHE_DURATION) {
    return usersCache.data;
  }
  return null;
}

// Helper to set cached users
function setCachedUsers(users) {
  usersCache.data = users;
  usersCache.timestamp = Date.now();
}

// Helper to fetch a single user by email (with caching)
async function fetchUserByEmail(email) {
  // Try cache first
  const cachedUsers = getCachedUsers();
  if (cachedUsers && Array.isArray(cachedUsers)) {
    return cachedUsers.find(u => u.username.trim().toLowerCase() === email.trim().toLowerCase());
  }
  
  // If not in cache, fetch (but don't block)
  try {
    const res = await fetchUsers();
    if (res.success && Array.isArray(res.users)) {
      setCachedUsers(res.users);
      return res.users.find(u => u.username.trim().toLowerCase() === email.trim().toLowerCase());
    }
  } catch (error) {
    console.warn('Failed to fetch user by email:', error);
  }
  return null;
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [usersList, setUsersList] = useState([])

  const location = useLocation();
  useEffect(() => {
    let intervalId;
    
    // NON-BLOCKING: Set user from localStorage immediately, then check in background
    const initializeUser = () => {
      try {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
          setLoading(false);
          return;
        }
        const userObj = JSON.parse(storedUser);
        // Set user immediately from cache - don't wait for API
        setUser(userObj);
        setLoading(false); // Unblock the app immediately
        
        // Check force logout in background (non-blocking)
        checkForceLogoutInBackground(userObj.username);
      } catch (error) {
        console.error('Error initializing user:', error);
        setLoading(false);
      }
    };

    // Background check for force logout (doesn't block app render)
    const checkForceLogoutInBackground = async (email) => {
      try {
        // Use a shorter timeout for background check
        const userRow = await Promise.race([
          fetchUserByEmail(email),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Background check timeout')), 3000)
          )
        ]).catch(() => null);
        
        if (userRow && (userRow.forceLogout === 'forceLogout' || userRow["forceLogout"] === 'forceLogout' || userRow["logout"] === 'forceLogout')) {
          setUser(null);
          localStorage.removeItem('user');
          window.location.href = '/';
          return;
        }
      } catch (fetchError) {
        // Silent fail - user can continue with cached data
        console.debug('Background force logout check failed (non-critical):', fetchError.message);
      }
    };

    // Initialize user immediately (non-blocking)
    initializeUser();

    // Periodic check every 1 hour (3600000 ms) - non-blocking
    intervalId = setInterval(() => {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const userObj = JSON.parse(storedUser);
          checkForceLogoutInBackground(userObj.username);
        } catch (e) {
          // Ignore
        }
      }
    }, 3600000);

    // Fetch users for context (non-blocking, uses cache if available)
    const loadUsersList = async () => {
      // Check cache first
      const cachedUsers = getCachedUsers();
      if (cachedUsers && Array.isArray(cachedUsers)) {
        setUsersList(cachedUsers.filter(u => u.role !== 'admin' && u.role !== 'manager'));
        return;
      }
      
      // If not cached, fetch in background
      fetchUsers()
        .then((res) => {
          if (res && res.success && Array.isArray(res.users)) {
            setCachedUsers(res.users);
            setUsersList(res.users.filter(u => u.role !== 'admin' && u.role !== 'manager'))
          } else {
            console.warn('Failed to fetch users:', res?.message || 'Unknown error')
            setUsersList([])
          }
        })
        .catch((error) => {
          console.warn('Error fetching users (working offline):', error.message)
          setUsersList([])
        })
    };
    
    // Load users list in background (non-blocking)
    loadUsersList();

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  // Run force logout check on every route change (non-blocking with short timeout)
  // SKIP check on login/register pages to prevent refresh loops
  useEffect(() => {
    // Don't check on login or register pages
    if (location.pathname === '/login' || location.pathname === '/register' || 
        window.location.hash === '#/login' || window.location.hash === '#/register') {
      return;
    }
    
    const checkForceLogout = async () => {
      try {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) return;
        const userObj = JSON.parse(storedUser);
        
        try {
          // Use race to timeout after 2 seconds - don't block route changes
          const userRow = await Promise.race([
            fetchUserByEmail(userObj.username),
            new Promise((_, reject) => 
              setTimeout(() => reject(new Error('Route check timeout')), 2000)
            )
          ]).catch(() => null);
          
          if (userRow && (userRow.forceLogout === 'forceLogout' || userRow["forceLogout"] === 'forceLogout' || userRow["logout"] === 'forceLogout')) {
            setUser(null);
            localStorage.removeItem('user');
            // Use navigate instead of window.location.href to prevent full page reload
            if (window.location.hash) {
              window.location.hash = '/login';
            } else {
              window.location.href = '/#/login';
            }
            return;
          }
        } catch (fetchError) {
          // Silent fail - user can continue working offline
          console.debug('Route change logout check failed (non-critical):', fetchError.message);
        }
      } catch (error) {
        console.error('Error in route change check:', error);
      }
    };
    // Run in background, don't await
    checkForceLogout();
  }, [location]);

  // ✅ This version calls your Google Apps Script instead of local users
  // Modified login to detect new user (no password set)
  const login = async (email, password, options = {}) => {
    try {
      if (options.setPassword) {
        // This is a new user setting their password
        return await setPassword(email, password)
      }
      const passwordHash = await hashPassword(password)

      const params = new URLSearchParams({
        action: 'login',
        email,
        passwordHash,
      })

      const response = await fetch(
        `https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec?${params}`,
      )
      const result = await response.json()

      if (result.success) {
        // Clear forceLogout flag after successful login
        await clearForceLogout(email);
        // Always store both username and email for consistency
        const userData = { username: email, email: email, role: result.role }
        setUser(userData)
        localStorage.setItem('user', JSON.stringify(userData))
        return true
      } else if (result && result.error === 'no_password_set') {
        // Backend should return this error for new users
        return { status: 'new_user' }
      } else {
        ('Login failed:', result.message)
        return false
      }
    } catch (err) {
      console.error('Login error:', err)
      return false
    }
  }

  // New: setPassword for new users
  const setPassword = async (email, password) => {
    try {
      const passwordHash = await hashPassword(password)
      const params = new URLSearchParams({
        action: 'setPassword',
        email,
        passwordHash,
      })
      const response = await fetch(
        `https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec?${params}`,
        {
          method: 'GET',
          mode: 'cors',
          headers: {
            'Accept': 'application/json',
          }
        }
      )
      const result = await response.json()
      if (result.success) {
        // After setting password, log in the user
        const userData = { username: email, email: email, role: result.role || 'user' }
        setUser(userData)
        localStorage.setItem('user', JSON.stringify(userData))
        return true
      } else {
        return false
      }
    } catch (err) {
      console.error('Set password error:', err)
      return false
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('user')
    window.location.href = '/'; // Redirect to login or home on logout
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, usersList }}>
      {/* Render children immediately - don't block on loading */}
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export default AuthContext;