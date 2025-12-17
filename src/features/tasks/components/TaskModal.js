import React, { useMemo } from 'react'
import { CBadge } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilX,
  cilList,
  cilChart,
  cilPaperPlane,
  cilClock,
  cilCheckCircle,
  cilTrash,
  cilStar,
} from '@coreui/icons'
import './TaskModal.css'

const TaskModal = ({
  isOpen,
  task,
  isCreating,
  statusConfig,
  users = [],
  loadingUsers,
  onClose,
  onSave,
  onDelete,
  onUpdateField,
  onAddComment,
  formatRelativeTime,
  currentUser = null,
  isAdmin = false,
}) => {
  if (!isOpen || !task) return null

  // Determine permissions
  const isCreator = useMemo(() => {
    if (!currentUser || !task.created_by) return false
    const userEmail = currentUser.email?.toLowerCase() || ''
    const userName = currentUser.name?.toLowerCase() || ''
    const createdBy = String(task.created_by).toLowerCase()
    return createdBy === userEmail || createdBy === userName || createdBy === currentUser.id?.toLowerCase()
  }, [currentUser, task.created_by])

  const isAssignedToUser = useMemo(() => {
    if (!currentUser) return false
    const userEmail = currentUser.email?.toLowerCase() || ''
    const userName = currentUser.name?.toLowerCase() || ''
    const assigneeId = task.assignee_id ? String(task.assignee_id).toLowerCase() : ''
    const assigneeName = task.assignee_name ? String(task.assignee_name).toLowerCase() : ''
    return assigneeId === userEmail || assigneeName === userEmail || assigneeName === userName
  }, [currentUser, task.assignee_id, task.assignee_name])

  // Check if task was assigned by admin (not created by current user)
  const wasAssignedByAdmin = useMemo(() => {
    if (isCreator) return false // If user created it, they have full permissions
    if (isAdmin) return false // Admin always has full permissions
    // If task is assigned to user but not created by them, it was likely assigned by admin
    return isAssignedToUser && !isCreator
  }, [isCreator, isAssignedToUser, isAdmin])

  // Permissions:
  // - Admin: full access
  // - Creator: full access (delete, edit, reassign, edit due date)
  // - Assigned user (assigned by admin): can only update status, add comments, cannot delete, reassign, or edit due date
  const canDelete = isAdmin || isCreator
  const canReassign = isAdmin || isCreator
  const canEditDueDate = isAdmin || isCreator
  const canEditTitle = isAdmin || isCreator || isAssignedToUser
  const canEditDescription = isAdmin || isCreator || isAssignedToUser
  const canEditStatus = isAdmin || isCreator || isAssignedToUser
  const canEditPriority = isAdmin || isCreator || isAssignedToUser
  const canAddComment = isAdmin || isCreator || isAssignedToUser

  // Debug logging for users
  const isDev = import.meta.env.MODE === 'development'
  React.useEffect(() => {
    if (isDev && isOpen) {
      console.log('🔍 TaskModal - Users prop:', {
        users,
        usersType: typeof users,
        isArray: Array.isArray(users),
        length: users?.length,
        loadingUsers,
        sampleUser: users?.[0]
      })
    }
  }, [isOpen, users, loadingUsers])

  const [localTitle, setLocalTitle] = React.useState(task.title || '')
  const [localDescription, setLocalDescription] = React.useState(task.description || '')
  const [localComment, setLocalComment] = React.useState('')

  // Update local state when task prop changes
  React.useEffect(() => {
    setLocalTitle(task.title || '')
    setLocalDescription(task.description || '')
  }, [task.id]) // Only update when task ID changes

  // Handle title change with immediate update
  const handleTitleChange = (e) => {
    const newValue = e.target.value
    setLocalTitle(newValue)
    onUpdateField('title', newValue)
  }

  // Handle description change with immediate update
  const handleDescriptionChange = (e) => {
    const newValue = e.target.value
    setLocalDescription(newValue)
    onUpdateField('description', newValue)
  }

  // Handle comment change with immediate update
  const handleCommentChange = (e) => {
    setLocalComment(e.target.value)
  }

  // Handle comment submission
  const handleCommentSubmit = () => {
    if (localComment.trim() && canAddComment) {
      onAddComment(localComment)
      setLocalComment('')
    }
  }

  // Handle assignee change
  const handleAssigneeChange = (e) => {
    const selectedId = e.target.value
    if (!Array.isArray(users) || users.length === 0) {
      if (isDev) console.warn('⚠️ TaskModal - Cannot find user, users array is empty')
      onUpdateField('assignee_id', selectedId)
      onUpdateField('assignee_name', selectedId || '')
      return
    }
    
    const selectedUser = users.find(u => {
      const userId = u.id || u.username
      return userId === selectedId
    })
    
    if (isDev) {
      console.log('👤 TaskModal - Assignee changed:', {
        selectedId,
        selectedUser,
        availableUsers: users.map(u => ({ id: u.id || u.username, name: u.name || u.username }))
      })
    }
    
    onUpdateField('assignee_id', selectedId)
    onUpdateField('assignee_name', selectedUser ? (selectedUser.name || selectedUser.username || selectedId) : selectedId)
  }

  return (
    <div className="task-modal-overlay" onClick={onClose}>
      <div className="task-modal" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="task-modal-header">
          <button className="task-modal-close" onClick={onClose}>
            <CIcon icon={cilX} />
          </button>
          <input
            type="text"
            className="task-modal-title-input"
            placeholder="Task Title"
            value={localTitle}
            onChange={handleTitleChange}
            disabled={!canEditTitle}
            aria-label="Task Title"
          />
          <div className="d-flex gap-2 align-items-center">
            <CBadge color={task.priority === 'high' ? 'danger' : task.priority === 'medium' ? 'warning' : 'success'}>
              <CIcon icon={cilStar} size="sm" className="me-1" />
              {task.priority} priority
            </CBadge>
            <CBadge color={task.status === 'completed' ? 'success' : task.status === 'in-progress' ? 'info' : 'secondary'}>
              {statusConfig[task.status]?.label || task.status}
            </CBadge>
          </div>
        </div>

        {/* Modal Body */}
        <div className="task-modal-body">
          {/* Description Section */}
          <div className="task-modal-section">
            <label htmlFor="task-description-input" className="task-modal-section-title">
              <CIcon icon={cilList} />
              Description
            </label>
            <textarea
              id="task-description-input"
              className="task-description-textarea"
              placeholder="Enter description..."
              value={localDescription}
              onChange={handleDescriptionChange}
              disabled={!canEditDescription}
              rows={4}
            />
          </div>

          {/* Task Details Grid */}
          <div className="task-modal-section">
            <div className="task-modal-section-title">
              <CIcon icon={cilChart} />
              Task Details
            </div>
            <div className="task-form-grid">
              <div>
                <label htmlFor="task-status-select" className="task-field-label">
                  Status
                </label>
                <select
                  id="task-status-select"
                  className="task-select"
                  value={task.status || 'pending'}
                  onChange={(e) => onUpdateField('status', e.target.value)}
                  disabled={!canEditStatus}
                >
                  {Object.entries(statusConfig).map(([value, config]) => (
                    <option key={value} value={value}>
                      {config.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="task-priority-select" className="task-field-label">
                  Priority
                </label>
                <select
                  id="task-priority-select"
                  className="task-select"
                  value={task.priority || 'medium'}
                  onChange={(e) => onUpdateField('priority', e.target.value)}
                  disabled={!canEditPriority}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div>
                <label htmlFor="task-assignee-select" className="task-field-label">
                  Assignee
                  {loadingUsers && <span className="ms-2 text-muted" style={{ fontSize: '0.75rem' }}>(Loading...)</span>}
                  {!loadingUsers && Array.isArray(users) && users.length === 0 && (
                    <span className="ms-2 text-warning" style={{ fontSize: '0.75rem' }}>(No users available)</span>
                  )}
                </label>
                <select
                  id="task-assignee-select"
                  className="task-select"
                  value={task.assignee_id || ''}
                  onChange={handleAssigneeChange}
                  disabled={loadingUsers || !canReassign}
                >
                  <option value="">Unassigned</option>
                  {Array.isArray(users) && users.length > 0 ? (
                    users.map((user) => {
                      const userId = user.id || user.username || ''
                      const userName = user.name || user.username || 'Unknown'
                      const userRole = user.role || ''
                      return (
                        <option key={userId} value={userId}>
                          {userName}{userRole ? ` (${userRole})` : ''}
                        </option>
                      )
                    })
                  ) : (
                    !loadingUsers && (
                      <option value="" disabled>
                        No users available
                      </option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label htmlFor="task-due-date-input" className="task-field-label">
                  Due Date
                </label>
                <input
                  type="date"
                  id="task-due-date-input"
                  className="task-input"
                  value={task.due_date ? task.due_date.split('T')[0] : ''}
                  onChange={(e) => onUpdateField('due_date', e.target.value)}
                  disabled={!canEditDueDate}
                />
              </div>
            </div>
          </div>

          {/* Comments Section */}
          <div className="task-modal-section">
            <div className="task-modal-section-title">
              <CIcon icon={cilPaperPlane} />
              Comments ({task.comments?.length || 0})
            </div>
            <div className="comments-list">
              {task.comments && task.comments.length > 0 ? (
                task.comments.map((comment) => (
                  <div key={comment.id} className="comment-item">
                    <div className="comment-header">
                      <span className="comment-user">{comment.user}</span>
                      <span className="comment-time">
                        {formatRelativeTime(comment.timestamp)}
                      </span>
                    </div>
                    <div className="comment-text">{comment.text}</div>
                  </div>
                ))
              ) : (
                <div className="text-muted text-center py-3">No comments yet</div>
              )}
            </div>
            <div className="comment-input-wrapper">
              <input
                type="text"
                className="comment-input"
                placeholder={canAddComment ? "Add a comment..." : "You don't have permission to add comments"}
                value={localComment}
                onChange={handleCommentChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && canAddComment) {
                    handleCommentSubmit()
                    e.preventDefault()
                  }
                }}
                disabled={!canAddComment}
                aria-label="Add a comment"
              />
              <button 
                className="comment-submit-btn" 
                onClick={handleCommentSubmit} 
                disabled={!canAddComment}
                aria-label="Submit comment"
              >
                <CIcon icon={cilPaperPlane} />
              </button>
            </div>
          </div>

          {/* Activity Log Section */}
          <div className="task-modal-section">
            <div className="task-modal-section-title">
              <CIcon icon={cilClock} />
              Activity Log ({task.activity_log?.length || 0})
            </div>
            <div className="activity-timeline">
              {task.activity_log && task.activity_log.length > 0 ? (
                task.activity_log
                  .slice()
                  .reverse()
                  .map((activity, index) => (
                    <div key={activity.id} className="activity-item" style={{ '--activity-index': index }}>
                      <div className="activity-content">
                        <div className="activity-header">
                          <span className="activity-user">{activity.user}</span>
                          <span className="activity-time">
                            {formatRelativeTime(activity.timestamp)}
                          </span>
                        </div>
                        <div className="activity-details">{activity.details}</div>
                      </div>
                    </div>
                  ))
              ) : (
                <div className="text-muted text-center py-3">No activity yet</div>
              )}
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="task-actions">
          {!isCreating && canDelete && (
            <button className="task-action-btn danger" onClick={onDelete}>
              <CIcon icon={cilTrash} />
              Delete
            </button>
          )}
          {!isCreating && !canDelete && wasAssignedByAdmin && (
            <div className="text-muted" style={{ fontSize: '0.875rem', padding: '0.5rem' }}>
              This task was assigned to you. You can update it and add comments, but cannot delete, reassign, or edit the due date.
            </div>
          )}
          <button className="task-action-btn secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="task-action-btn primary" onClick={onSave}>
            <CIcon icon={cilCheckCircle} />
            {isCreating ? 'Create Task' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default TaskModal

