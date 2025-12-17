import React, { useState, useEffect, useMemo, useCallback, memo } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  CContainer,
  CRow,
  CCol,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilSearch,
  cilPlus,
  cilCheckCircle,
  cilClock,
  cilBan,
  cilUser,
  cilCalendar,
  cilChart,
  cilList,
  cilViewStream,
  cilPeople,
  cilStar,
} from '@coreui/icons'
import './TaskManagement.css'
import TaskModal from './TaskModal'
import ErrorModal from './ErrorModal'
import ConfirmModal from './ConfirmModal'
import TaskDashboard from './TaskDashboard'
import TeamView from './TeamView'
import {
  getTasks,
  saveTask,
  deleteTask,
  generateTaskId,
} from '../utils/tasksApi'
import { getTeamMembers } from '../utils/teamApi'
import { fetchData } from '../../../utils/unifiedDataService'
import { useAuth } from '../../../context/AuthContext'
import {
  notifyError,
  notifySuccess,
  notifyTaskAssignment,
  notifyApiError,
} from '../../../utils/notificationHelpers'
import { buildEmailToNameMapping, getUserDisplayNameSync } from '../utils/nameMapping'

const isDev = import.meta.env.MODE === 'development'

const TaskManagement = () => {
  // Use React Router's useSearchParams for URL parameter handling
  const [searchParams, setSearchParams] = useSearchParams()
  const initialViewMode = searchParams.get('view') || 'dashboard'
  
  // State Management
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [viewMode, setViewMode] = useState(initialViewMode) // 'dashboard', 'kanban', 'list', or 'team'
  
  // Update view mode when URL param changes
  useEffect(() => {
    const urlView = searchParams.get('view') || 'dashboard'
    if (urlView !== viewMode && ['dashboard', 'kanban', 'list', 'team'].includes(urlView)) {
      setViewMode(urlView)
    }
  }, [searchParams, viewMode])
  
  // Update URL when view mode changes
  const handleViewModeChange = useCallback((newMode) => {
    setViewMode(newMode)
    setSearchParams({ view: newMode }, { replace: true })
  }, [setSearchParams])
  const [teamMembers, setTeamMembers] = useState([])
  const [loadingTeam, setLoadingTeam] = useState(false)
  const [selectedTask, setSelectedTask] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [users, setUsers] = useState([])
  const [loadingUsers, setLoadingUsers] = useState(false)
  
  // Error Modal State
  const [errorModal, setErrorModal] = useState({
    isOpen: false,
    type: 'error',
    title: '',
    message: '',
  })

  const showError = (title, message, type = 'error') => {
    setErrorModal({
      isOpen: true,
      type,
      title,
      message,
    })
  }

  const closeError = () => {
    setErrorModal({
      ...errorModal,
      isOpen: false,
    })
  }

  // Confirm Modal State
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: null,
    isDangerous: false,
  })

  const showConfirm = (title, message, onConfirm, isDangerous = false) => {
    setConfirmModal({
      isOpen: true,
      title,
      message,
      onConfirm,
      isDangerous,
    })
  }

  const closeConfirm = () => {
    setConfirmModal({
      ...confirmModal,
      isOpen: false,
      onConfirm: null,
    })
  }

  const handleConfirm = () => {
    if (confirmModal.onConfirm) {
      confirmModal.onConfirm()
    }
    closeConfirm()
  }

  // Get current user from AuthContext
  const { user: authUser } = useAuth()
  const currentUser = useMemo(() => {
    if (authUser) {
      return {
        id: authUser.email || authUser.username || '',
        name: authUser.name || authUser.username || authUser.email || 'Current User',
        email: authUser.email || authUser.username || '',
        role: authUser.role || 'user',
      }
    }
    // Fallback to localStorage
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      try {
        const userObj = JSON.parse(storedUser)
        return {
          id: userObj.email || userObj.username || '',
          name: userObj.name || userObj.username || userObj.email || 'Current User',
          email: userObj.email || userObj.username || '',
          role: userObj.role || 'user',
        }
      } catch (e) {
        // Ignore parse errors
      }
    }
    return {
      id: '',
      name: 'Current User',
      email: '',
      role: 'user',
    }
  }, [authUser])

  // Check if user is admin
  const isAdmin = useMemo(() => {
    const role = currentUser.role || ''
    return role.toLowerCase() === 'admin' || role.toLowerCase() === 'administrator'
  }, [currentUser.role])

  // Email to name mapping
  const [emailToNameMapping, setEmailToNameMapping] = useState({})

  // Load tasks and users on mount
  useEffect(() => {
    loadTasks()
    loadUsers()
    // Load name mapping
    buildEmailToNameMapping().then(mapping => {
      setEmailToNameMapping(mapping)
    })
  }, [])

  // Load team members when switching to team view
  useEffect(() => {
    if (viewMode === 'team') {
      loadTeamMembers()
    }
  }, [viewMode, tasks])

  // Debug: Log users state changes
  useEffect(() => {
    if (isDev) {
      console.log('👥 Users state changed:', {
        count: users.length,
        users: users,
        loadingUsers,
        sample: users.slice(0, 2)
      })
    }
  }, [users, loadingUsers])

  const loadTeamMembers = async () => {
    setLoadingTeam(true)
    try {
      const members = await getTeamMembers()
      setTeamMembers(members)
    } catch (error) {
      if (isDev) console.error('❌ Error loading team members:', error)
      setTeamMembers([])
    } finally {
      setLoadingTeam(false)
    }
  }

  const loadUsers = async () => {
    setLoadingUsers(true)
    try {
      if (isDev) console.log('👥 Loading users via unified data service (Google Sheets PRIMARY)...')
      
      // Fetch users using unified data service (Google Sheets only)
      const usersData = await fetchData(
        'users',
        {
          select: '*',
          order: { column: 'email', ascending: true },
        },
        'fetchUsers' // Google Sheets fallback action
      )
      
      if (isDev) {
        console.log('👥 Users data from unified service:', usersData)
        if (usersData && usersData.length > 0) {
          console.log('📋 Sample user row:', usersData[0])
          console.log('📋 Available columns:', Object.keys(usersData[0] || {}))
        }
      }
      
      if (usersData && Array.isArray(usersData) && usersData.length > 0) {
        // Transform to match expected format
        // Handle both API format (username field) and CSV format (various field names)
        const transformedUsers = usersData
          .map((user) => {
            // Try multiple possible field names for email/username
            // GoogleAppsScript API returns 'username', CSV might have different column names
            const email = user.email || 
                         user.username || 
                         user.Email || 
                         user.Username || 
                         user.EMAIL || 
                         user.USERNAME ||
                         (user[0] && typeof user[0] === 'string' ? user[0] : '') || // First column if array-like
                         ''
            
            const role = user.role || user.Role || user.ROLE || 'user'
            const name = user.name || user.Name || user.NAME || ''
            
            // Skip if no email/username found
            if (!email || !email.trim()) {
              if (isDev) {
                console.warn('⚠️ Skipping user with no email/username:', user)
              }
              return null
            }
            
            // Use name from column E in Users sheet (PRIMARY), fallback to name mapping, then email split
            const displayName = name || getUserDisplayNameSync(email) || (email ? email.split('@')[0] : 'Unknown')
            
            return {
              id: user.id || email,
              username: email,
              name: displayName,
              email: email,
              role: role
            }
          })
          .filter(user => user !== null && user.username && user.username.trim()) // Filter out nulls and empty usernames
        
        if (isDev) {
          console.log('✅ Users loaded and transformed:', transformedUsers.length)
          if (transformedUsers.length > 0) {
            console.log('📋 First 3 users:')
            console.table(transformedUsers.slice(0, 3).map(u => ({ 
              username: u.username, 
              name: u.name,
              role: u.role 
            })))
          } else {
            console.warn('⚠️ Users array is empty after transformation. Raw data:', usersData.slice(0, 3))
          }
        }
        
        setUsers(transformedUsers)
      } else {
        if (isDev) {
          console.warn('⚠️ No users data received from unified service')
          console.log('Users data:', usersData)
        }
        setUsers([])
      }
    } catch (error) {
      if (isDev) {
        console.error('❌ Exception loading users from unified service:', error)
        console.error('Error details:', {
          name: error.name,
          message: error.message,
          stack: error.stack
        })
      }
      // Set empty array to prevent UI issues
      setUsers([])
    } finally {
      setLoadingUsers(false)
    }
  }

  const loadTasks = async () => {
    setLoading(true)
    try {
      // Use getTasks API from tasksApi.js
      const fetchedTasks = await getTasks()
      
      if (isDev) {
        console.log('📥 Fetched tasks from Google Sheets:', fetchedTasks?.length || 0)
        if (fetchedTasks && fetchedTasks.length > 0) {
          console.log('📋 Sample task from backend:', fetchedTasks[0])
        }
      }
      
      if (!fetchedTasks || !Array.isArray(fetchedTasks)) {
        if (isDev) console.warn('⚠️ No tasks data received')
        setTasks([])
        return
      }
      
      // Parse JSON strings in tasks - handle both string and already-parsed formats
      const parsedTasks = fetchedTasks
        .filter(task => task && (task.id || task.title)) // Filter out empty rows - allow tasks with just title
        .map((task) => {
          // Safely parse JSON strings
          const safeParse = (value, defaultValue = []) => {
            if (!value) return defaultValue
            if (Array.isArray(value)) return value
            if (typeof value === 'string') {
              try {
                const parsed = JSON.parse(value)
                return Array.isArray(parsed) ? parsed : defaultValue
              } catch (e) {
                // If parsing fails, try splitting if it looks like a list
                if (value.trim().startsWith('[') || value.trim().startsWith('{')) {
                  return defaultValue
                }
                return defaultValue
              }
            }
            return defaultValue
          }
          
          // Handle tags - can be string (comma-separated) or array
          let tags = []
          if (task.tags) {
            if (Array.isArray(task.tags)) {
              tags = task.tags
            } else if (typeof task.tags === 'string') {
              // Try JSON parse first, then fallback to comma-separated
              try {
                const parsed = JSON.parse(task.tags)
                tags = Array.isArray(parsed) ? parsed : task.tags.split(',').filter(Boolean).map(t => t.trim())
              } catch (e) {
                tags = task.tags.split(',').filter(Boolean).map(t => t.trim())
              }
            }
          }
          
          return {
        ...task,
            comments: safeParse(task.comments, []),
            activity_log: safeParse(task.activity_log, []),
            subtasks: safeParse(task.subtasks, []),
            dependencies: safeParse(task.dependencies, []),
            tags: tags,
          }
        })
      
      setTasks(parsedTasks)
      
      if (isDev) {
        console.log(`✅ Tasks loaded and parsed: ${parsedTasks.length} total`)
        console.table(parsedTasks.map(t => ({
          id: t.id?.substring(0, 12) + '...',
          title: t.title,
          status: t.status,
          assignee: t.assignee_name || 'Unassigned',
          priority: t.priority
        })))
        console.log(`   📊 By Status:`)
        console.log(`      • Pending: ${parsedTasks.filter(t => t.status === 'pending').length}`)
        console.log(`      • In Progress: ${parsedTasks.filter(t => t.status === 'in-progress').length}`)
        console.log(`      • Completed: ${parsedTasks.filter(t => t.status === 'completed').length}`)
        console.log(`      • Blocked: ${parsedTasks.filter(t => t.status === 'blocked').length}`)
      }
    } catch (error) {
      if (isDev) console.error('❌ Error loading tasks:', error)
      setTasks([])
    } finally {
      setLoading(false)
    }
  }

  // Filter and search tasks
  const filteredTasks = useMemo(() => {
    let filtered = tasks

    // Filter by user permissions: admin sees all, non-admin sees only their tasks
    if (!isAdmin) {
      const userEmail = currentUser.email?.toLowerCase() || ''
      const userName = currentUser.name?.toLowerCase() || ''
      filtered = filtered.filter((task) => {
        const assigneeId = task.assignee_id ? String(task.assignee_id).toLowerCase() : ''
        const assigneeName = task.assignee_name ? String(task.assignee_name).toLowerCase() : ''
        const createdBy = task.created_by ? String(task.created_by).toLowerCase() : ''
        
        // User can see tasks assigned to them or tasks they created
        return (
          assigneeId === userEmail ||
          assigneeName === userEmail ||
          assigneeName === userName ||
          createdBy === userEmail ||
          createdBy === userName
        )
      })
    }

    // Apply status filter
    if (activeFilter !== 'all') {
      filtered = filtered.filter((task) => task.status === activeFilter)
    }

    // Apply search
    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase()
      filtered = filtered.filter(
        (task) => {
          const assigneeDisplayName = getUserDisplayNameSync(task.assignee_name || task.assignee_id || '')
          return (
            task.title?.toLowerCase().includes(search) ||
            task.description?.toLowerCase().includes(search) ||
            assigneeDisplayName?.toLowerCase().includes(search) ||
            task.tags?.some((tag) => tag.toLowerCase().includes(search))
          )
        }
      )
    }

    return filtered
  }, [tasks, activeFilter, searchTerm, isAdmin, currentUser, emailToNameMapping])

  // Group tasks by status for Kanban view
  const tasksByStatus = useMemo(() => {
    const statuses = ['pending', 'in-progress', 'completed', 'blocked']
    return statuses.reduce((acc, status) => {
      acc[status] = filteredTasks.filter((task) => task.status === status)
      return acc
    }, {})
  }, [filteredTasks])

  // Status configuration
  const statusConfig = {
    pending: {
      label: 'Pending',
      icon: cilClock,
      color: 'rgb(99, 78, 155)', // Primary purple
    },
    'in-progress': {
      label: 'In Progress',
      icon: cilChart,
      color: 'rgb(99, 78, 155)', // Primary purple
    },
    completed: {
      label: 'Completed',
      icon: cilCheckCircle,
      color: 'rgb(16, 185, 129)', // Success green
    },
    blocked: {
      label: 'Blocked',
      icon: cilBan,
      color: 'rgb(239, 68, 68)', // Fail red
    },
  }

  // Open task modal
  const openTaskModal = (task = null) => {
    if (isDev) {
      console.log('📂 Opening task modal...', {
        hasTask: !!task,
        usersCount: users.length,
        users: users,
        loadingUsers,
        usersSample: users.slice(0, 3)
      })
    }
    
    if (task) {
      setSelectedTask(task)
      setIsCreating(false)
    } else {
      // Create new task template
      const newTask = {
        id: '',
        title: '',
        description: '',
        status: 'pending',
        priority: 'medium',
        assignee_id: '',
        assignee_name: '',
        due_date: '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        status_updated_at: new Date().toISOString(),
        estimated_duration: 0,
        actual_duration: 0,
        complexity: 3,
        customer_id: '',
        customer_name: '',
        subtasks: [],
        comments: [],
        activity_log: [],
        dependencies: [],
        tags: [],
      }
      setSelectedTask(newTask)
      setIsCreating(true)
    }
    setIsModalOpen(true)
  }

  const closeTaskModal = () => {
    setIsModalOpen(false)
    setSelectedTask(null)
  }

  // Save task
  const handleSaveTask = async () => {
    if (!selectedTask) return

    if (!selectedTask.title || !selectedTask.title.trim()) {
      showError('Missing Title', 'Please enter a task title before saving.', 'warning')
      await notifyError('Validation Error', 'Please enter a task title before saving.')
      return
    }

    try {
      // Track previous assignee to detect changes
      const previousTask = tasks.find(t => t.id === selectedTask.id)
      const previousAssigneeId = previousTask?.assignee_id
      const previousAssigneeName = previousTask?.assignee_name
      const newAssigneeId = selectedTask.assignee_id
      const newAssigneeName = selectedTask.assignee_name
      const assigneeChanged = previousAssigneeId !== newAssigneeId && newAssigneeId

      const taskToSave = {
        ...selectedTask,
        id: selectedTask.id || generateTaskId(),
        updated_at: new Date().toISOString(),
      }

      // Set created_by if creating new task
      if (isCreating && !taskToSave.created_by) {
        taskToSave.created_by = currentUser.email || currentUser.id || currentUser.name
      }

      // Add activity log entry
      const activityLog = [...(taskToSave.activity_log || [])]
      activityLog.push({
        id: `activity-${Date.now()}`,
        action: isCreating ? 'created' : 'updated',
        user: currentUser.name,
        details: isCreating ? 'Created task' : 'Updated task details',
        timestamp: new Date().toISOString(),
      })
      taskToSave.activity_log = activityLog

      if (isDev) {
        console.log('💾 Saving task...')
        console.log('📋 Task to save:', {
          id: taskToSave.id,
          title: taskToSave.title,
          status: taskToSave.status,
          assignee_id: taskToSave.assignee_id,
          assignee_name: taskToSave.assignee_name,
        })
      }

      const response = await saveTask(taskToSave)

      if (isDev) {
        console.log('💾 Save response:', response)
      }

      if (response.success) {
        // Show success notification
        await notifySuccess(
          'Task Saved',
          `Task "${taskToSave.title}" has been ${isCreating ? 'created' : 'updated'} successfully!`
        )
        
        // Send assignment notification if assignee changed
        if (assigneeChanged && newAssigneeId && newAssigneeName) {
          try {
            await notifyTaskAssignment(
              newAssigneeId,
              taskToSave.title,
              currentUser.name || currentUser.email || 'System',
              taskToSave.id
            )
          } catch (notifError) {
            if (isDev) console.warn('Failed to send assignment notification:', notifError)
          }
        }

        showError(
          'Task Saved',
          `Task "${taskToSave.title}" has been ${isCreating ? 'created' : 'updated'} successfully!`,
          'success'
        )
        await loadTasks()
        closeTaskModal()
      } else {
        const errorMsg = response.message || 'Failed to save task. Please check your connection and try again.'
        await notifyApiError(new Error(errorMsg), 'Saving task')
        showError(
          'Save Failed',
          errorMsg,
          'error'
        )
      }
    } catch (error) {
      if (isDev) console.error('❌ Error saving task:', error)
      await notifyApiError(error, 'Saving task')
      showError(
        'Save Error',
        'An unexpected error occurred while saving the task. Please try again.',
        'error'
      )
    }
  }

  // Delete task - show confirm modal first
  const handleDeleteTask = () => {
    if (!selectedTask?.id) return

    showConfirm(
      'Delete Task',
      `Are you sure you want to delete "${selectedTask.title}"? This action cannot be undone.`,
      async () => {
        try {
          if (isDev) console.log('🗑️ Deleting task:', selectedTask.id)
          
      const response = await deleteTask(selectedTask.id)
          
          if (isDev) {
            console.log('🗑️ Delete response:', response)
          }
          
      if (response.success) {
            await notifySuccess(
              'Task Deleted',
              `Task "${selectedTask.title}" has been deleted successfully.`
            )
            showError(
              'Task Deleted',
              `Task "${selectedTask.title}" has been deleted successfully.`,
              'success'
            )
        await loadTasks()
        closeTaskModal()
      } else {
            await notifyApiError(new Error(response.message || 'Delete failed'), 'Deleting task')
            showError(
              'Delete Failed',
              response.message || 'Failed to delete task. Please try again.',
              'error'
            )
      }
    } catch (error) {
      if (isDev) console.error('❌ Error deleting task:', error)
      await notifyApiError(error, 'Deleting task')
          showError(
            'Delete Error',
            'An unexpected error occurred while deleting the task.',
            'error'
          )
    }
      },
      true // isDangerous
    )
  }

  // Add comment
  const handleAddComment = async (commentText) => {
    if (!commentText || !commentText.trim() || !selectedTask) return

    const newComment = {
      id: `comment-${Date.now()}`,
      user: currentUser.name,
      text: commentText,
      timestamp: new Date().toISOString(),
    }

    const updatedComments = [...(selectedTask.comments || []), newComment]
    const updatedActivityLog = [...(selectedTask.activity_log || [])]
    updatedActivityLog.push({
      id: `activity-${Date.now()}`,
      action: 'comment',
      user: currentUser.name,
      details: `Added a comment: "${commentText.substring(0, 50)}${commentText.length > 50 ? '...' : ''}"`,
      timestamp: new Date().toISOString(),
    })

    const updatedTask = {
      ...selectedTask,
      comments: updatedComments,
      activity_log: updatedActivityLog,
      updated_at: new Date().toISOString(),
    }

    try {
      const response = await saveTask(updatedTask)
      if (response.success) {
        setSelectedTask(updatedTask)
        await loadTasks()
      }
    } catch (error) {
      if (isDev) console.error('❌ Error adding comment:', error)
    }
  }

  // Update task field
  const updateTaskField = useCallback((field, value) => {
    setSelectedTask((prev) => {
      if (!prev) return prev
      if (prev[field] === value) return prev // No change, skip update
      return {
        ...prev,
        [field]: value,
      }
    })
  }, [])

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'No date'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  // Format relative time
  const formatRelativeTime = (dateString) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    const now = new Date()
    const diff = now - date
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    if (days < 7) return `${days}d ago`
    return formatDate(dateString)
  }

  // Check if task is overdue
  const isOverdue = (dueDate, status) => {
    if (!dueDate || status === 'completed') return false
    return new Date(dueDate) < new Date()
  }

  // Get initials for avatar
  const getInitials = (name) => {
    if (!name) return '?'
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2)
  }

  // Render Task Card - memoized for performance (used in Kanban and mobile list)
  const TaskCard = memo(({ task }) => (
    <div className="task-card" onClick={() => openTaskModal(task)}>
      <div className={`task-card-priority ${task.priority || 'medium'}`}></div>
      <h3 className="task-card-title">{task.title || 'Untitled Task'}</h3>
      {task.description && (
        <p className="task-card-description">{task.description}</p>
      )}

      {task.tags && task.tags.length > 0 && (
        <div className="task-card-tags">
          {task.tags.slice(0, 3).map((tag, index) => (
            <span key={index} className="task-tag">
              {tag}
            </span>
          ))}
          {task.tags.length > 3 && (
            <span className="task-tag">+{task.tags.length - 3}</span>
          )}
        </div>
      )}

      <div className="task-card-meta">
        <div className="task-card-assignee">
          {task.assignee_name || task.assignee_id ? (
            <>
              <div className="task-assignee-avatar">
                {getInitials(getUserDisplayNameSync(task.assignee_name || task.assignee_id || ''))}
              </div>
              <span>{getUserDisplayNameSync(task.assignee_name || task.assignee_id || '')}</span>
            </>
          ) : (
            <>
              <CIcon icon={cilUser} size="sm" />
              <span>Unassigned</span>
            </>
          )}
        </div>
        <div
          className={`task-card-date ${
            isOverdue(task.due_date, task.status) ? 'overdue' : ''
          }`}
        >
          <CIcon icon={cilCalendar} size="sm" />
          {formatDate(task.due_date)}
        </div>
      </div>
    </div>
  ), (prevProps, nextProps) => {
    // Only re-render if task data actually changed
    return prevProps.task.id === nextProps.task.id &&
           prevProps.task.updated_at === nextProps.task.updated_at &&
           prevProps.task.status === nextProps.task.status &&
           prevProps.task.priority === nextProps.task.priority
  })

  // Render Kanban Column - memoized for performance
  const KanbanColumn = memo(({ status, tasks }) => {
    const config = statusConfig[status]
    return (
      <div className={`task-column ${status}`} style={{ '--column-index': Object.keys(statusConfig).indexOf(status) }}>
        <div className="task-column-header">
          <div className="task-column-title">
            <div className="task-column-icon">
              <CIcon icon={config.icon} />
            </div>
            <span>{config.label}</span>
          </div>
          <div className="task-column-count">{tasks.length}</div>
        </div>
        <div className="task-column-body">
          {tasks.length === 0 ? (
            <div className="task-empty-state">
              <div className="task-empty-icon">📋</div>
              <div className="task-empty-text">No {config.label.toLowerCase()} tasks</div>
            </div>
          ) : (
            tasks.map((task) => <TaskCard key={task.id} task={task} />)
          )}
        </div>
      </div>
    )
  }, (prevProps, nextProps) => {
    // Only re-render if tasks in this column changed
    return prevProps.status === nextProps.status &&
           prevProps.tasks.length === nextProps.tasks.length &&
           JSON.stringify(prevProps.tasks.map(t => t.id)) === JSON.stringify(nextProps.tasks.map(t => t.id))
  })


  return (
    <div className="task-management-container">
      <CContainer fluid>
        {/* Header */}
        <div className="task-header">
          <h1 className="task-header-title">Task Management</h1>
          <p className="task-header-subtitle">
            Organize, track, and manage your tasks efficiently
          </p>
        </div>

        {/* Controls - Mobile First */}
        <div className="task-controls">
          <CRow className="align-items-center g-3">
            <CCol xs={12} md={6}>
              <div className="task-search-wrapper">
                <CIcon icon={cilSearch} className="task-search-icon" />
                <input
                  type="text"
                  id="task-search-input"
                  name="taskSearch"
                  className="task-search-input"
                  placeholder="Search tasks..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  aria-label="Search tasks"
                />
              </div>
            </CCol>
            <CCol xs={12} md={6} className="d-flex justify-content-start justify-content-md-end">
              <div className="view-toggle-group">
                 <button
                   className={`view-toggle-btn ${viewMode === 'dashboard' ? 'active' : ''}`}
                   onClick={() => handleViewModeChange('dashboard')}
                   aria-label="Dashboard view"
                 >
                   <CIcon icon={cilChart} />
                   <span className="d-none d-sm-inline">Dashboard</span>
                 </button>
                <button
                  className={`view-toggle-btn ${viewMode === 'kanban' ? 'active' : ''}`}
                  onClick={() => handleViewModeChange('kanban')}
                  aria-label="Kanban view"
                >
                  <CIcon icon={cilViewStream} />
                  <span className="d-none d-sm-inline">Kanban</span>
                </button>
                <button
                  className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
                  onClick={() => handleViewModeChange('list')}
                  aria-label="List view"
                >
                  <CIcon icon={cilList} />
                  <span className="d-none d-sm-inline">List</span>
                </button>
                <button
                  className={`view-toggle-btn ${viewMode === 'team' ? 'active' : ''}`}
                  onClick={() => handleViewModeChange('team')}
                  aria-label="Team view"
                >
                  <CIcon icon={cilPeople} />
                  <span className="d-none d-sm-inline">Team</span>
                </button>
              </div>
            </CCol>
          </CRow>

          {/* Filter Tabs */}
          <div className="task-filter-tabs">
            <button
              className={`task-filter-tab ${activeFilter === 'all' ? 'active' : ''}`}
              onClick={() => setActiveFilter('all')}
            >
              All Tasks
              <span className="task-filter-count">{tasks.length}</span>
            </button>
            {Object.entries(statusConfig).map(([status, config]) => (
              <button
                key={status}
                className={`task-filter-tab ${activeFilter === status ? 'active' : ''}`}
                onClick={() => setActiveFilter(status)}
              >
                <CIcon icon={config.icon} className="me-2" />
                {config.label}
                <span className="task-filter-count">
                  {tasks.filter((t) => t.status === status).length}
                </span>
              </button>
            ))}
          </div>
        </div>

         {/* Task Dashboard / Board / List */}
        {loading ? (
          <div className="task-loading">
            <div className="task-spinner"></div>
          </div>
        ) : (
          <>
            {tasks.length === 0 ? (
              <div className="task-empty-state" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
                <div className="task-empty-icon" style={{ fontSize: '4rem', marginBottom: '1rem', opacity: 0.5 }}>
                  📋
                </div>
                <h3 style={{ color: '#64748b', marginBottom: '1rem' }}>No Tasks Yet</h3>
                <p style={{ color: '#94a3b8', marginBottom: '2rem' }}>
                  Get started by creating your first task!
                </p>
                <button 
                  className="task-action-btn primary" 
                  onClick={() => openTaskModal()}
                  style={{ display: 'inline-flex', padding: '0.875rem 2rem' }}
                >
                  <CIcon icon={cilPlus} className="me-2" />
                  Create Your First Task
                </button>
              </div>
             ) : viewMode === 'dashboard' ? (
               <TaskDashboard
                 tasks={tasks}
                 statusConfig={statusConfig}
                 onTaskClick={openTaskModal}
                 formatRelativeTime={formatRelativeTime}
                 formatDate={formatDate}
                 isOverdue={isOverdue}
               />
            ) : viewMode === 'kanban' ? (
              <div className="task-board">
                {Object.entries(statusConfig).map(([status]) => (
                  <KanbanColumn
                    key={status}
                    status={status}
                    tasks={tasksByStatus[status] || []}
                  />
                ))}
              </div>
            ) : viewMode === 'team' ? (
              <TeamView
                users={teamMembers.length > 0 ? teamMembers : users}
                tasks={tasks}
                loading={loadingTeam}
              />
            ) : (
              <div className="task-list-view">
                {/* List View Header - Desktop Only */}
                <div className="task-list-view-header d-none d-md-grid">
                  <div>Task</div>
                  <div>Assignee</div>
                  <div>Status</div>
                  <div>Priority</div>
                  <div>Due Date</div>
                  <div>Tags</div>
                </div>
                {/* List View Items */}
                {filteredTasks.map((task) => (
                  <div 
                    key={task.id} 
                    className="task-list-item"
                    onClick={() => openTaskModal(task)}
                  >
                    <div className="task-list-title">
                      <span className={`task-priority-indicator ${task.priority || 'medium'}`}></span>
                      <span>{task.title || 'Untitled Task'}</span>
                    </div>
                    <div className="task-list-assignee">
                      {task.assignee_name || task.assignee_id ? (
                        <>
                          <div className="task-assignee-avatar">
                            {getInitials(getUserDisplayNameSync(task.assignee_name || task.assignee_id || ''))}
                          </div>
                          <span className="d-none d-lg-inline">
                            {getUserDisplayNameSync(task.assignee_name || task.assignee_id || '')}
                          </span>
                        </>
                      ) : (
                        <>
                          <CIcon icon={cilUser} size="sm" />
                          <span className="d-none d-lg-inline">Unassigned</span>
                        </>
                      )}
                    </div>
                    <div className={`task-list-status ${task.status || 'pending'}`}>
                      <CIcon icon={statusConfig[task.status]?.icon || cilClock} size="sm" />
                      <span>{statusConfig[task.status]?.label || task.status}</span>
                    </div>
                    <div className={`task-list-priority ${task.priority || 'medium'}`}>
                      <CIcon icon={cilStar} size="sm" />
                      <span className="d-none d-lg-inline">{task.priority || 'medium'}</span>
                    </div>
                    <div className={`task-list-date ${isOverdue(task.due_date, task.status) ? 'overdue' : ''}`}>
                      <CIcon icon={cilCalendar} size="sm" />
                      <span>{formatDate(task.due_date)}</span>
                    </div>
                    <div className="task-list-tags">
                      {task.tags && task.tags.length > 0 ? (
                        <>
                          {task.tags.slice(0, 2).map((tag, idx) => (
                            <span key={idx} className="task-list-tag">{tag}</span>
                          ))}
                          {task.tags.length > 2 && (
                            <span className="task-list-tag">+{task.tags.length - 2}</span>
                          )}
                        </>
                      ) : (
                        <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>—</span>
                      )}
                    </div>
                    {/* Mobile Layout - Additional Info */}
                    <div className="d-md-none task-list-meta-row">
                      {task.description && (
                        <p style={{ 
                          fontSize: '0.8rem', 
                          color: '#64748b', 
                          margin: 0,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }}>
                          {task.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
                {filteredTasks.length === 0 && (
                  <div className="task-empty-state" style={{ padding: '3rem 1rem', textAlign: 'center' }}>
                    <div className="task-empty-icon" style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.5 }}>
                      📋
                    </div>
                    <div className="task-empty-text">No tasks found</div>
                    <p style={{ color: '#94a3b8', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                      Try adjusting your filters or search terms
                    </p>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* Create Task Button */}
        <button className="create-task-btn" onClick={() => openTaskModal()}>
          <CIcon icon={cilPlus} />
        </button>

        {/* Task Modal */}
        <TaskModal
          isOpen={isModalOpen}
          task={selectedTask}
          isCreating={isCreating}
          statusConfig={statusConfig}
          users={users || []}
          loadingUsers={loadingUsers}
          onClose={closeTaskModal}
          onSave={handleSaveTask}
          onDelete={handleDeleteTask}
          onUpdateField={updateTaskField}
          onAddComment={handleAddComment}
          formatRelativeTime={formatRelativeTime}
          currentUser={currentUser}
          isAdmin={isAdmin}
        />

        {/* Error Modal */}
        <ErrorModal
          isOpen={errorModal.isOpen}
          type={errorModal.type}
          title={errorModal.title}
          message={errorModal.message}
          onClose={closeError}
        />

        {/* Confirm Modal */}
        <ConfirmModal
          isOpen={confirmModal.isOpen}
          title={confirmModal.title}
          message={confirmModal.message}
          onConfirm={handleConfirm}
          onCancel={closeConfirm}
          isDangerous={confirmModal.isDangerous}
        />
      </CContainer>
    </div>
  )
}

export default TaskManagement

