// src/utils/notification.js
// Utility for in-app notifications integrated with Google Sheets backend

const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec'

let subscribers = []

export function subscribeToNotifications(callback) {
  subscribers.push(callback)
  return () => {
    subscribers = subscribers.filter((cb) => cb !== callback)
  }
}

// Send notification to Google Sheets backend
export async function sendNotificationToUsers({
  title,
  content,
  sender,
  importance = 'Normal',
  users,
  destination,
}) {
  try {
    // Ensure receivedUsers is a string (comma-separated) for Google Sheets
    const receivedUsersStr = Array.isArray(users) 
      ? users.join(', ') 
      : (typeof users === 'string' ? users : String(users))
    
    const response = await fetch(GOOGLE_APPS_SCRIPT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        action: 'addNotification',
        timestamp: new Date().toISOString(),
        sender: sender,
        header: title,
        importance: importance,
        content: content,
        receivedUsers: receivedUsersStr,
        destination: destination || ''
      })
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const result = await response.json()
    
    // Notify subscribers (for real-time)
    // Ensure users is an array for the notification data
    const usersArray = Array.isArray(users) ? users : (typeof users === 'string' ? users.split(',').map(u => u.trim()) : [users])
    
    const notificationData = {
      id: Date.now() + Math.random(),
      title,
      content,
      sender,
      time: new Date().toISOString(),
      importance,
      users: usersArray, // Always pass as array
      receivedUsers: usersArray, // Also include for compatibility
      destination,
      read: false,
    }
    
    subscribers.forEach((cb) => cb(notificationData))
    
    return result
  } catch (error) {
    console.error('Error sending notification:', error)
    throw error
  }
}

// Get notifications from Google Sheets backend
export async function getNotifications() {
  try {
    const response = await fetch(`${GOOGLE_APPS_SCRIPT_URL}?action=getNotifications`)
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const result = await response.json()
    return result
  } catch (error) {
    console.error('Error fetching notifications:', error)
    throw error
  }
}

// Get user notifications from Google Sheets backend
export async function getUserNotifications(username) {
  try {
    if (!username) {
      return { success: false, message: 'Username is required' }
    }

    const response = await fetch(`${GOOGLE_APPS_SCRIPT_URL}?action=getUserNotifications&username=${encodeURIComponent(username)}`)
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const result = await response.json()
    
    // Process notifications to add unique IDs and read status
    if (result.success && result.notifications) {
      result.notifications = result.notifications.map(notification => {
        // Normalize receivedUsers - handle both string and array formats
        let users = notification.receivedUsers || notification.users || []
        if (typeof users === 'string') {
          // Split comma-separated string into array
          users = users.split(',').map(u => u.trim()).filter(u => u)
        }
        if (!Array.isArray(users)) {
          users = []
        }
        
        return {
          ...notification,
          id: notification.id || `${notification.timestamp}-${notification.Header}-${notification.Sender}`,
          read: false, // Default to unread
          // Normalize field names for consistency
          title: notification.Header || notification.title,
          content: notification.Content || notification.content,
          sender: notification.Sender || notification.sender,
          importance: notification.Importance || notification.importance,
          time: notification.timestamp || notification.time,
          destination: notification.Destination || notification.destination || '',
          // Ensure users is always an array
          users: users,
          receivedUsers: users, // Also include for compatibility
        }
      })
    }
    
    return result
  } catch (error) {
    console.error('Error fetching user notifications:', error)
    return { success: false, message: error.message }
  }
}

// Fetch users from Google Sheets backend instead of localStorage
export async function fetchUsersFromBackend() {
  try {
    const response = await fetch(`${GOOGLE_APPS_SCRIPT_URL}?action=fetchUsers`)
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const result = await response.json()
    
    if (result.success && result.users) {
      // Store in localStorage as cache, but always fetch fresh from backend
      localStorage.setItem('users_cache', JSON.stringify({
        users: result.users,
        timestamp: new Date().toISOString()
      }))
      return result.users
    } else {
      throw new Error(result.message || 'Failed to fetch users')
    }
  } catch (error) {
    console.error('Error fetching users from backend:', error)
    
    // Fallback to cached users if backend fails
    const cached = localStorage.getItem('users_cache')
    if (cached) {
      const cacheData = JSON.parse(cached)
      const cacheAge = new Date() - new Date(cacheData.timestamp)
      
      // Use cache if  it is less than 1 hour old
      if (cacheAge < 60 * 60 * 1000) {
        return cacheData.users
      }
    }
    
    // Final fallback to sample users
    return getSampleUsers()
  }
}

// Get users with fallback strategy
export async function getUsers() {
  try {
    return await fetchUsersFromBackend()
  } catch (error) {
    console.error('Error getting users:', error)
    return getSampleUsers()
  }
}

// Initialize sample users for the frontend (keep this for UI purposes and fallback)
export function initializeSampleUsers() {
  const existing = localStorage.getItem('users_cache')
  if (existing) {
    const cacheData = JSON.parse(existing)
    const cacheAge = new Date() - new Date(cacheData.timestamp)
    
    // Only initialize if cache is older than 1 hour
    if (cacheAge < 60 * 60 * 1000) {
      return // Use cached data
    }
  }
  
  // Initialize with sample users as fallback
  const realUsers = getSampleUsers()
  localStorage.setItem('users_cache', JSON.stringify({
    users: realUsers,
    timestamp: new Date().toISOString()
  }))
}

// Sample users for fallback (moved to separate function)
function getSampleUsers() {
  return [
    {
      username: 'a.albatea@horizonsventure.com',
      role: 'sales_agent',
      email: 'a.albatea@horizonsventure.com',
      fullName: 'A. Albatea'
    },
    {
      username: 'd.saud@dhyafatech.com',
      role: 'sales_agent',
      email: 'd.saud@dhyafatech.com',
      fullName: 'D. Saud'
    },
    {
      username: 'k.said@dhyafatech.com',
      role: 'admin',
      email: 'k.said@dhyafatech.com',
      fullName: 'K. Said'
    },
    {
      username: 'm.abdallah@dhyafatech.com',
      role: 'sales_agent',
      email: 'm.abdallah@dhyafatech.com',
      fullName: 'M. Abdallah'
    },
    {
      username: 'm.shaaban@dhyafatech.com',
      role: 'supervisor',
      email: 'm.shaaban@dhyafatech.com',
      fullName: 'M. Shaaban'
    },
    {
      username: 'salmaismail4211@gmail.com',
      role: 'telesales',
      email: 'salmaismail4211@gmail.com',
      fullName: 'Salma Ismail'
    },
    {
      username: 's.mursi@dhyafatech.com',
      role: 'supervisor',
      email: 's.mursi@dhyafatech.com',
      fullName: 'S. Mursi'
    },
    {
      username: 'S.abdelhamid@dhyafatech.com',
      role: 'telesales',
      email: 'S.abdelhamid@dhyafatech.com',
      fullName: 'S. Abdelhamid'
    },
    {
      username: 'ahmed@innvotra.com',
      role: 'admin',
      email: 'ahmed@innvotra.com',
      fullName: 'Ahmed'
    },
    {
      username: 'm.aljebreen@innvotra.com',
      role: 'admin',
      email: 'm.aljebreen@innvotra.com',
      fullName: 'M. Aljebreen'
    },
    {
      username: 'a.dahab@horizonsventure.com',
      role: 'admin',
      email: 'a.dahab@horizonsventure.com',
      fullName: 'A. Dahab'
    },
    {
      username: 'test.sales@thv.com',
      role: 'manager',
      email: 'test.sales@thv.com',
      fullName: 'Test Sales'
    },
    {
      username: 'a.rashwan@horizonventure.com',
      role: 'admin',
      email: 'a.rashwan@horizonventure.com',
      fullName: 'A. Rashwan'
    }
  ]
}

// Utility functions - now use backend data
export async function getUsersByRole(role) {
  try {
    const users = await getUsers()
    return users.filter(user => user.role === role)
  } catch (error) {
    console.error('Error getting users by role:', error)
    return []
  }
}

export async function getAllUsers() {
  try {
    return await getUsers()
  } catch (error) {
    console.error('Error getting all users:', error)
    return getSampleUsers()
  }
}

export function clearAndReinitializeUsers() {
  localStorage.removeItem('users_cache')
  initializeSampleUsers()
}

// Add a function to check if notifications are working
export async function testNotificationSystem() {
  try {
    const response = await fetch(`${GOOGLE_APPS_SCRIPT_URL}?action=getNotifications`)
    return response.ok
  } catch (error) {
    console.error('Notification system test failed:', error)
    return false
  }
}
