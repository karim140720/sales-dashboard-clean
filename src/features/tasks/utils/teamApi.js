// Team API - Unified data service with Google Sheets only
import { fetchData } from '../../../utils/unifiedDataService'

const isDev = import.meta.env.MODE === 'development'

/**
 * Get all team members with their task statistics
 * Uses unified data service: Google Sheets only
 * @returns {Promise<Array>} Array of team member objects with stats
 */
export async function getTeamMembers() {
  try {
    if (isDev) {
      console.log('👥 Fetching team members from Google Sheets (PRIMARY)...')
    }

    // Fetch users using unified data service
    const users = await fetchData(
      'users',
      {
        select: 'id, email, role',
        order: { column: 'email', ascending: true },
        limit: 100,
      },
      'fetchUsers' // Google Sheets fallback action
    )

    if (!users || users.length === 0) {
      if (isDev) {
        console.warn('⚠️ No users found, will use task-based users')
      }
      return []
    }

    if (isDev) {
      console.log(`✅ Found ${users.length} team members`)
    }

    // Map to consistent format (Google Sheets format)
    return users.map(user => ({
      id: user.id || user.email,
      email: user.email || user.username || '',
      name: (user.email || user.username || '').split('@')[0] || user.email || 'Unknown',
      position: user.role || 'User',
      role: user.role || 'User',
      created_at: user.created_at || null,
      updated_at: user.updated_at || null,
    }))
  } catch (error) {
    if (isDev) {
      console.error('❌ Error fetching team members:', error)
    }
    return []
  }
}

/**
 * Calculate task statistics for a user
 * @param {string} userEmail - User email
 * @param {Array} tasks - All tasks array
 * @returns {Object} Task statistics
 */
export function calculateUserTaskStats(userEmail, tasks) {
  if (!tasks || !Array.isArray(tasks) || !userEmail) {
    return {
      total: 0,
      open: 0,
      completed: 0,
      late: 0,
      inProgress: 0,
      blocked: 0,
    }
  }

  const userEmailLower = String(userEmail).toLowerCase()
  const userTasks = tasks.filter(
    task => {
      const assigneeId = task.assignee_id ? String(task.assignee_id).toLowerCase() : null
      const assigneeName = task.assignee_name ? String(task.assignee_name).toLowerCase() : null
      return (assigneeId === userEmailLower) || (assigneeName === userEmailLower)
    }
  )

  const now = new Date()
  const open = userTasks.filter(t => t.status === 'pending' || t.status === 'in-progress').length
  const completed = userTasks.filter(t => t.status === 'completed').length
  const late = userTasks.filter(t => {
    if (t.status === 'completed' || !t.due_date) return false
    return new Date(t.due_date) < now
  }).length
  const inProgress = userTasks.filter(t => t.status === 'in-progress').length
  const blocked = userTasks.filter(t => t.status === 'blocked').length

  return {
    total: userTasks.length,
    open,
    completed,
    late,
    inProgress,
    blocked,
  }
}

/**
 * Get comprehensive user details including performance metrics
 * @param {string} userId - User ID or email
 * @param {Array} tasks - All tasks array
 * @returns {Promise<Object>} User details with performance metrics
 */
export async function getUserDetails(userId, tasks) {
  try {
    if (isDev) {
      console.log('👤 Fetching user details for:', userId)
    }

    // First, try to get user tasks to determine the email
    if (!userId) return null
    const userIdLower = String(userId).toLowerCase()
    const userTasks = tasks.filter(
      t => {
        const assigneeId = t.assignee_id ? String(t.assignee_id).toLowerCase() : null
        const assigneeName = t.assignee_name ? String(t.assignee_name).toLowerCase() : null
        return (assigneeId === userIdLower) || (assigneeName === userIdLower)
      }
    )
    
    if (userTasks.length === 0) {
      // Try to find user using unified data service even if no tasks
      try {
        const users = await fetchData(
          'users',
          {
            filters: { email: userId },
            limit: 1,
          },
          'fetchUsers'
        )

        if (users && users.length > 0) {
          const user = users[0]
          return {
            ...user,
            name: (user.email || '').split('@')[0] || user.email || userId,
            position: user.role || 'User',
            ...calculateUserPerformance([]),
          }
        }
      } catch (error) {
        if (isDev) {
          console.warn('⚠️ User fetch failed, using fallback:', error)
        }
      }
      
      return null
    }

    const firstTask = userTasks[0]
    const email = firstTask.assignee_id || firstTask.assignee_name || userId

    // Try to fetch user using unified data service
    let user = null
    try {
      const users = await fetchData(
        'users',
        {
          filters: { email },
          limit: 1,
        },
        'fetchUsers'
      )

      if (users && users.length > 0) {
        user = users[0]
      }
    } catch (error) {
      if (isDev) {
        console.warn('⚠️ User fetch failed, using task-based profile:', error)
      }
      // Continue with task-based profile
    }

    // Calculate performance metrics from tasks
    const performance = calculateUserPerformance(userTasks)

    // If user found, merge with performance data
    if (user) {
      return {
        ...user,
        name: user.email.split('@')[0] || user.email,
        position: user.role || 'User',
        ...performance,
      }
    }

    // Otherwise, create profile from tasks
    return {
      id: email,
      email: email,
      name: email.split('@')[0] || email,
      position: 'User',
      role: 'User',
      created_at: null,
      updated_at: null,
      ...performance,
    }
  } catch (error) {
    if (isDev) {
      console.error('❌ Error fetching user details:', error)
    }
    
    // Fallback: try to create profile from tasks only
    try {
      if (!userId) return null
      const userIdLower = String(userId).toLowerCase()
      const userTasks = tasks.filter(
        t => {
          const assigneeId = t.assignee_id ? String(t.assignee_id).toLowerCase() : null
          const assigneeName = t.assignee_name ? String(t.assignee_name).toLowerCase() : null
          return (assigneeId === userIdLower) || (assigneeName === userIdLower)
        }
      )
      
      if (userTasks.length > 0) {
        const firstTask = userTasks[0]
        const email = firstTask.assignee_id || firstTask.assignee_name || userId
        const performance = calculateUserPerformance(userTasks)
        
        return {
          id: email,
          email: email,
          name: email.split('@')[0] || email,
          position: 'User',
          role: 'User',
          created_at: null,
          updated_at: null,
          ...performance,
        }
      }
    } catch (fallbackError) {
      if (isDev) {
        console.error('❌ Fallback also failed:', fallbackError)
      }
    }
    
    return null
  }
}

/**
 * Calculate comprehensive performance metrics for a user
 * @param {Array} tasks - User's tasks
 * @returns {Object} Performance metrics
 */
function calculateUserPerformance(tasks) {
  if (!tasks || tasks.length === 0) {
    return {
      taskStats: {
        total: 0,
        open: 0,
        completed: 0,
        late: 0,
        inProgress: 0,
        blocked: 0,
      },
      performanceScore: 0,
      completionRate: 0,
      averageResponseTime: null,
      averageCompletionTime: null,
      onTimeCompletionRate: 0,
      activityLevel: 'inactive',
      status: 'not_active',
      issues: [],
      strengths: [],
    }
  }

  const now = new Date()
  const firstTask = tasks[0]
  const userIdentifier = firstTask?.assignee_id || firstTask?.assignee_name || ''
  const stats = calculateUserTaskStats(userIdentifier, tasks)

  // Calculate completion rate
  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0

  // Calculate on-time completion rate
  const completedTasks = tasks.filter(t => t.status === 'completed')
  const onTimeCompleted = completedTasks.filter(t => {
    if (!t.due_date) return true
    const completedAt = t.status_updated_at ? new Date(t.status_updated_at) : new Date(t.updated_at)
    return completedAt <= new Date(t.due_date)
  }).length
  const onTimeCompletionRate = completedTasks.length > 0 
    ? Math.round((onTimeCompleted / completedTasks.length) * 100) 
    : 0

  // Calculate average response time (time from creation to first activity)
  const responseTimes = tasks
    .filter(t => t.activity_log && t.activity_log.length > 0)
    .map(t => {
      const created = new Date(t.created_at)
      const firstActivity = new Date(t.activity_log[0].timestamp)
      return firstActivity - created
    })
    .filter(rt => rt > 0)

  const averageResponseTime = responseTimes.length > 0
    ? Math.round(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length / (1000 * 60 * 60)) // in hours
    : null

  // Calculate average completion time
  const completionTimes = completedTasks
    .filter(t => t.created_at && t.status_updated_at)
    .map(t => {
      const created = new Date(t.created_at)
      const completed = new Date(t.status_updated_at)
      return completed - created
    })
    .filter(ct => ct > 0)

  const averageCompletionTime = completionTimes.length > 0
    ? Math.round(completionTimes.reduce((a, b) => a + b, 0) / completionTimes.length / (1000 * 60 * 60 * 24)) // in days
    : null

  // Calculate performance score (0-100)
  let performanceScore = 0
  if (stats.total > 0) {
    performanceScore += (completionRate * 0.4) // 40% weight on completion rate
    performanceScore += (onTimeCompletionRate * 0.3) // 30% weight on on-time completion
    performanceScore += (stats.late === 0 ? 20 : Math.max(0, 20 - (stats.late / stats.total * 20))) // 20% weight on avoiding late tasks
    performanceScore += (stats.blocked === 0 ? 10 : Math.max(0, 10 - (stats.blocked / stats.total * 10))) // 10% weight on avoiding blocked tasks
  }

  // Determine activity level
  const recentActivity = tasks.filter(t => {
    if (!t.updated_at) return false
    const updated = new Date(t.updated_at)
    const daysSinceUpdate = (now - updated) / (1000 * 60 * 60 * 24)
    return daysSinceUpdate <= 7
  }).length

  let activityLevel = 'inactive'
  let status = 'not_active'
  if (recentActivity > 5) {
    activityLevel = 'very_active'
    status = 'active'
  } else if (recentActivity > 2) {
    activityLevel = 'active'
    status = 'active'
  } else if (recentActivity > 0) {
    activityLevel = 'moderate'
    status = 'active'
  }

  // Identify issues
  const issues = []
  if (stats.late > 0) {
    issues.push({
      type: 'late_tasks',
      severity: stats.late > 3 ? 'high' : 'medium',
      message: `${stats.late} overdue task${stats.late > 1 ? 's' : ''}`,
    })
  }
  if (stats.blocked > 0) {
    issues.push({
      type: 'blocked_tasks',
      severity: 'medium',
      message: `${stats.blocked} blocked task${stats.blocked > 1 ? 's' : ''}`,
    })
  }
  if (completionRate < 50 && stats.total > 5) {
    issues.push({
      type: 'low_completion',
      severity: 'medium',
      message: `Low completion rate: ${completionRate}%`,
    })
  }
  if (onTimeCompletionRate < 70 && completedTasks.length > 3) {
    issues.push({
      type: 'late_completion',
      severity: 'low',
      message: `Only ${onTimeCompletionRate}% of tasks completed on time`,
    })
  }
  if (averageResponseTime === null && stats.open > 0) {
    issues.push({
      type: 'no_response',
      severity: 'medium',
      message: 'No response to assigned tasks',
    })
  } else if (averageResponseTime !== null && averageResponseTime > 48) {
    issues.push({
      type: 'late_response',
      severity: 'low',
      message: `Slow response time: ${averageResponseTime}h average`,
    })
  }

  // Identify strengths
  const strengths = []
  if (completionRate >= 80) {
    strengths.push('High completion rate')
  }
  if (onTimeCompletionRate >= 90) {
    strengths.push('Excellent on-time delivery')
  }
  if (stats.late === 0 && stats.total > 0) {
    strengths.push('No overdue tasks')
  }
  if (averageResponseTime !== null && averageResponseTime < 24) {
    strengths.push('Quick response time')
  }
  if (activityLevel === 'very_active') {
    strengths.push('Very active and engaged')
  }

  // Determine overall status
  if (performanceScore >= 80 && issues.length === 0) {
    status = 'excellent'
  } else if (performanceScore >= 70 && issues.length <= 1) {
    status = 'good'
  } else if (performanceScore >= 50 || issues.length <= 2) {
    status = 'needs_improvement'
  } else {
    status = 'has_issues'
  }

  return {
    taskStats: stats,
    performanceScore: Math.round(performanceScore),
    completionRate,
    onTimeCompletionRate,
    averageResponseTime,
    averageCompletionTime,
    activityLevel,
    status,
    issues,
    strengths,
    recentActivity,
    totalTasks: stats.total,
    completedTasks: stats.completed,
    openTasks: stats.open,
    lateTasks: stats.late,
  }
}

/**
 * Get actions needed from a user
 * @param {string} userId - User ID or email
 * @param {Array} tasks - All tasks array
 * @returns {Array} Array of actions needed
 */
export function getActionsNeeded(userId, tasks) {
  if (!tasks || !Array.isArray(tasks) || !userId) {
    return []
  }

  const userIdLower = String(userId).toLowerCase()
  const userTasks = tasks.filter(
    t => {
      const assigneeId = t.assignee_id ? String(t.assignee_id).toLowerCase() : null
      const assigneeName = t.assignee_name ? String(t.assignee_name).toLowerCase() : null
      return (assigneeId === userIdLower) || (assigneeName === userIdLower)
    }
  )

  const now = new Date()
  const actions = []

  // Overdue tasks
  const overdue = userTasks.filter(t => {
    if (t.status === 'completed' || !t.due_date) return false
    return new Date(t.due_date) < now
  })

  overdue.forEach(task => {
    actions.push({
      type: 'overdue_task',
      priority: 'high',
      title: `Complete overdue task: ${task.title}`,
      description: `Due: ${new Date(task.due_date).toLocaleDateString()}`,
      taskId: task.id,
      dueDate: task.due_date,
    })
  })

  // Tasks due soon (within 2 days)
  const dueSoon = userTasks.filter(t => {
    if (t.status === 'completed' || !t.due_date) return false
    const due = new Date(t.due_date)
    const daysUntilDue = (due - now) / (1000 * 60 * 60 * 24)
    return daysUntilDue > 0 && daysUntilDue <= 2
  })

  dueSoon.forEach(task => {
    actions.push({
      type: 'due_soon',
      priority: 'medium',
      title: `Task due soon: ${task.title}`,
      description: `Due: ${new Date(task.due_date).toLocaleDateString()}`,
      taskId: task.id,
      dueDate: task.due_date,
    })
  })

  // Blocked tasks
  const blocked = userTasks.filter(t => t.status === 'blocked')
  blocked.forEach(task => {
    actions.push({
      type: 'blocked_task',
      priority: 'medium',
      title: `Resolve blocked task: ${task.title}`,
      description: task.description || 'Task is currently blocked',
      taskId: task.id,
    })
  })

  // Tasks with no activity for 3+ days
  const stale = userTasks.filter(t => {
    if (t.status === 'completed') return false
    if (!t.updated_at) return true
    const updated = new Date(t.updated_at)
    const daysSinceUpdate = (now - updated) / (1000 * 60 * 60 * 24)
    return daysSinceUpdate >= 3
  })

  stale.forEach(task => {
    actions.push({
      type: 'stale_task',
      priority: 'low',
      title: `Update task: ${task.title}`,
      description: 'No activity for 3+ days',
      taskId: task.id,
    })
  })

  return actions.sort((a, b) => {
    const priorityOrder = { high: 3, medium: 2, low: 1 }
    return priorityOrder[b.priority] - priorityOrder[a.priority]
  })
}

