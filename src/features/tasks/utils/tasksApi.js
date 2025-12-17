// Tasks API - Google Sheets only
import { fetchData, saveData, deleteData } from '../../../utils/unifiedDataService'

const isDev = import.meta.env.MODE === 'development'

/**
 * Fetch all tasks
 * Uses Google Sheets only
 * @returns {Promise<Array>} Array of task objects
 */
export async function getTasks() {
  try {
    if (isDev) {
      console.log('📥 Fetching tasks from Google Sheets...')
    }

    // Use Google Sheets only
    const tasks = await fetchData(
      'tasks',
      {
        select: '*',
        order: { column: 'created_at', ascending: false },
      },
      'getTasks' // Google Sheets action
    )

    if (isDev) {
      console.log(`✅ Tasks fetched successfully: ${tasks?.length || 0}`)
      if (tasks && tasks.length > 0) {
        console.log('📋 First task:', tasks[0])
        console.log('📋 Task field keys:', Object.keys(tasks[0]))
      }
    }

    return tasks || []
  } catch (error) {
    if (isDev) {
      console.error('❌ Error in getTasks:', error)
    }
    return []
  }
}

/**
 * Save a task (create or update)
 * Uses Google Sheets only
 * @param {Object} taskData - Task data object (can be snake_case or camelCase)
 * @returns {Promise<Object>} Response object
 */
export async function saveTask(taskData) {
  try {
    if (isDev) {
      console.log('💾 Saving task to Google Sheets...')
    }

    // Get assignee and customer identifiers
    const assigneeIdOrEmail = taskData.assignee_id || taskData.assigneeId || taskData.assignee_name || taskData.assigneeName || ''
    const customerIdOrName = taskData.customer_id || taskData.customerId || taskData.customer_name || taskData.customerName || ''

    // Prepare data for Google Sheets (camelCase)
    const googleSheetsData = {
      id: taskData.id || '',
      title: taskData.title || '',
      description: taskData.description || '',
      status: taskData.status || 'pending',
      priority: taskData.priority || 'medium',
      assigneeId: assigneeIdOrEmail,
      assigneeName: taskData.assignee_name || taskData.assigneeName || assigneeIdOrEmail || '',
      dueDate: taskData.due_date || taskData.dueDate || null,
      createdAt: taskData.created_at || taskData.createdAt || new Date().toISOString(),
      updatedAt: taskData.updated_at || taskData.updatedAt || new Date().toISOString(),
      statusUpdatedAt: taskData.status_updated_at || taskData.statusUpdatedAt || new Date().toISOString(),
      estimatedDuration: taskData.estimated_duration || taskData.estimatedDuration || 0,
      actualDuration: taskData.actual_duration || taskData.actualDuration || 0,
      complexity: taskData.complexity || 3,
      customerId: customerIdOrName,
      customerName: taskData.customer_name || taskData.customerName || customerIdOrName || '',
      createdBy: taskData.created_by || taskData.createdBy || '', // Track who created the task
      subtasks: taskData.subtasks || [],
      comments: taskData.comments || [],
      activityLog: taskData.activity_log || taskData.activityLog || [],
      dependencies: taskData.dependencies || [],
      tags: Array.isArray(taskData.tags) ? taskData.tags : (taskData.tags || []),
    }

    // Save to Google Sheets
    const result = await saveData('tasks', googleSheetsData, 'saveTask', googleSheetsData)

    if (isDev) {
      if (result.success) {
        console.log(`✅ Task saved successfully (${result.source})`)
      } else {
        console.error('❌ Task save failed:', result.error)
      }
    }

    return {
      success: result.success,
      message: result.success ? 'Task saved successfully' : (result.error || 'Failed to save task'),
      source: result.source,
      data: result.data,
    }
  } catch (error) {
    if (isDev) {
      console.error('❌ Error in saveTask:', error)
    }
    return { success: false, message: error.message || 'Failed to save task. Please try again.' }
  }
}

/**
 * Delete a task by ID
 * Uses Google Sheets only
 * @param {string} taskId - Task ID to delete
 * @returns {Promise<Object>} Response object
 */
export async function deleteTask(taskId) {
  try {
    if (isDev) {
      console.log('🗑️ Deleting task from Google Sheets...')
      console.log('Task ID:', taskId)
    }

    const result = await deleteData('tasks', taskId, 'deleteTask')

    if (isDev) {
      if (result.success) {
        console.log(`✅ Task deleted successfully (${result.source})`)
      } else {
        console.error('❌ Task delete failed:', result.error)
      }
    }

    return {
      success: result.success,
      message: result.success ? 'Task deleted successfully' : (result.error || 'Failed to delete task'),
      source: result.source,
    }
  } catch (error) {
    if (isDev) {
      console.error('❌ Error in deleteTask:', error)
    }
    return { success: false, message: error.message || 'Failed to delete task' }
  }
}

/**
 * Add a comment to a task
 * @param {Object} task - The task object
 * @param {Object} comment - Comment data { user, text, timestamp }
 * @returns {Promise<Object>} Updated task
 */
export async function addTaskComment(task, comment) {
  try {
    const comments = task.comments ? JSON.parse(task.comments) : []
    comments.push({
      id: `comment-${Date.now()}`,
      user: comment.user,
      text: comment.text,
      timestamp: comment.timestamp || new Date().toISOString(),
    })
    
    const updatedTask = {
      ...task,
      comments: comments,
      updated_at: new Date().toISOString(),
    }
    
    return await saveTask(updatedTask)
  } catch (error) {
    if (isDev) console.error('❌ Error adding comment:', error)
    return { success: false, message: error.message }
  }
}

/**
 * Add an activity log entry to a task
 * @param {Object} task - The task object
 * @param {Object} activity - Activity data { action, user, details, timestamp }
 * @returns {Promise<Object>} Updated task
 */
export async function addTaskActivity(task, activity) {
  try {
    const activityLog = task.activity_log ? JSON.parse(task.activity_log) : []
    activityLog.push({
      id: `activity-${Date.now()}`,
      action: activity.action,
      user: activity.user,
      details: activity.details,
      timestamp: activity.timestamp || new Date().toISOString(),
    })
    
    const updatedTask = {
      ...task,
      activity_log: activityLog,
      updated_at: new Date().toISOString(),
    }
    
    return await saveTask(updatedTask)
  } catch (error) {
    if (isDev) console.error('❌ Error adding activity:', error)
    return { success: false, message: error.message }
  }
}

/**
 * Update task status and log activity
 * @param {Object} task - The task object
 * @param {string} newStatus - New status value
 * @param {string} userName - User making the change
 * @returns {Promise<Object>} Updated task
 */
export async function updateTaskStatus(task, newStatus, userName) {
  try {
    const activityLog = task.activity_log ? JSON.parse(task.activity_log) : []
    activityLog.push({
      id: `activity-${Date.now()}`,
      action: 'status_change',
      user: userName,
      details: `Changed status from "${task.status}" to "${newStatus}"`,
      timestamp: new Date().toISOString(),
    })
    
    const updatedTask = {
      ...task,
      status: newStatus,
      status_updated_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      activity_log: activityLog,
    }
    
    return await saveTask(updatedTask)
  } catch (error) {
    if (isDev) console.error('❌ Error updating status:', error)
    return { success: false, message: error.message }
  }
}

/**
 * Assign task to a user
 * @param {Object} task - The task object
 * @param {string} assigneeId - Assignee user ID
 * @param {string} assigneeName - Assignee name
 * @param {string} assignedBy - User making the assignment
 * @returns {Promise<Object>} Updated task
 */
export async function assignTask(task, assigneeId, assigneeName, assignedBy) {
  try {
    const activityLog = task.activity_log ? JSON.parse(task.activity_log) : []
    activityLog.push({
      id: `activity-${Date.now()}`,
      action: 'assignment',
      user: assignedBy,
      details: `Assigned task to ${assigneeName}`,
      timestamp: new Date().toISOString(),
    })
    
    const updatedTask = {
      ...task,
      assignee_id: assigneeId,
      assignee_name: assigneeName,
      updated_at: new Date().toISOString(),
      activity_log: activityLog,
    }
    
    const result = await saveTask(updatedTask)
    
    // Send notification to assignee if assignment was successful
    if (result.success && assigneeId && assigneeName) {
      try {
        // Dynamically import notification helpers to avoid circular dependencies
        const { notifyTaskAssignment } = await import('../../../utils/notificationHelpers')
        await notifyTaskAssignment(assigneeId, task.title || 'Untitled Task', assignedBy, task.id)
      } catch (notifError) {
        // Don't fail the assignment if notification fails
        if (isDev) console.warn('Failed to send assignment notification:', notifError)
      }
    }
    
    return result
  } catch (error) {
    if (isDev) console.error('❌ Error assigning task:', error)
    return { success: false, message: error.message }
  }
}

/**
 * Generate a unique task ID
 * @returns {string} Unique ID
 */
export function generateTaskId() {
  return `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export default {
  getTasks,
  saveTask,
  deleteTask,
  addTaskComment,
  addTaskActivity,
  updateTaskStatus,
  assignTask,
  generateTaskId,
}

