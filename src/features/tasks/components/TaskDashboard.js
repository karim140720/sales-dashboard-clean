import React, { useMemo } from 'react'
import { CRow, CCol } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilCheckCircle,
  cilClock,
  cilChart,
  cilUser,
  cilPaperPlane,
  cilWarning,
  cilList,
  cilStar,
  cilSpeedometer,
  cilPeople,
} from '@coreui/icons'
import './TaskDashboard.css'
import { getUserDisplayNameSync } from '../utils/nameMapping'

const TaskDashboard = ({
  tasks,
  statusConfig,
  onTaskClick,
  formatRelativeTime,
  formatDate,
  isOverdue,
}) => {
  // Calculate statistics
  const stats = useMemo(() => {
    const total = tasks.length
    const byStatus = {
      pending: tasks.filter(t => t.status === 'pending').length,
      'in-progress': tasks.filter(t => t.status === 'in-progress').length,
      completed: tasks.filter(t => t.status === 'completed').length,
      blocked: tasks.filter(t => t.status === 'blocked').length,
    }
    const byPriority = {
      high: tasks.filter(t => t.priority === 'high').length,
      medium: tasks.filter(t => t.priority === 'medium').length,
      low: tasks.filter(t => t.priority === 'low').length,
    }
    const overdue = tasks.filter(t => isOverdue(t.due_date, t.status)).length
    const assigned = tasks.filter(t => t.assignee_name || t.assigneeName || t.assignee_id).length
    const unassigned = total - assigned
    
    // Calculate completion rate
    const completionRate = total > 0 ? Math.round((byStatus.completed / total) * 100) : 0
    
    // Get all comments and activities
    const allComments = tasks.flatMap((task, taskIndex) => 
      (task.comments || []).map((comment, commentIndex) => ({
        ...comment,
        taskId: task.id,
        taskTitle: task.title,
        uniqueKey: `${task.id}-comment-${comment.id || commentIndex}`, // Unique key for React
      }))
    )
    
    const allActivities = tasks.flatMap((task, taskIndex) =>
      (task.activity_log || []).map((activity, activityIndex) => ({
        ...activity,
        taskId: task.id,
        taskTitle: task.title,
        uniqueKey: `${task.id}-activity-${activity.id || activityIndex}`, // Unique key for React
      }))
    )
    
    // Sort by timestamp (newest first)
    const recentComments = allComments
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 10)
    
    const recentActivities = allActivities
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 15)
    
    // Assignee workload - handle both assignee_name and assigneeName
    const assigneeWorkload = tasks
      .filter(t => t.assignee_name || t.assigneeName || t.assignee_id)
      .reduce((acc, task) => {
        const rawName = task.assignee_name || task.assigneeName || task.assignee_id || 'Unknown'
        const name = getUserDisplayNameSync(rawName)
        if (!acc[name]) {
          acc[name] = {
            name,
            total: 0,
            pending: 0,
            'in-progress': 0,
            completed: 0,
            blocked: 0,
            high: 0,
            medium: 0,
            low: 0,
            overdue: 0,
            comments: 0,
            activities: 0,
          }
        }
        acc[name].total++
        if (acc[name][task.status] !== undefined) {
          acc[name][task.status]++
        }
        if (acc[name][task.priority] !== undefined) {
          acc[name][task.priority]++
        }
        if (isOverdue(task.due_date, task.status)) {
          acc[name].overdue++
        }
        acc[name].comments += (task.comments || []).length
        acc[name].activities += (task.activity_log || []).length
        return acc
      }, {})
    
    const assigneeStats = Object.values(assigneeWorkload)
      .map(assignee => ({
        ...assignee,
        completionRate: assignee.total > 0 ? Math.round((assignee.completed / assignee.total) * 100) : 0,
        productivity: assignee.completed + assignee.activities + assignee.comments,
      }))
      .sort((a, b) => b.total - a.total)
    
    // User performance metrics
    const userPerformance = assigneeStats
      .sort((a, b) => b.completionRate - a.completionRate)
      .slice(0, 10)
    
    // User productivity (most active)
    const userProductivity = [...assigneeStats]
      .sort((a, b) => b.productivity - a.productivity)
      .slice(0, 10)
    
    // User overdue tasks
    const userOverdue = assigneeStats
      .filter(u => u.overdue > 0)
      .sort((a, b) => b.overdue - a.overdue)
    
    // User priority breakdown
    const userPriorityBreakdown = assigneeStats.map(user => ({
      ...user,
      priorityBreakdown: {
        high: user.high,
        medium: user.medium,
        low: user.low,
      }
    }))
    
    return {
      total,
      byStatus,
      byPriority,
      overdue,
      assigned,
      unassigned,
      completionRate,
      recentComments,
      recentActivities,
      assigneeStats,
      userPerformance,
      userProductivity,
      userOverdue,
      userPriorityBreakdown,
    }
  }, [tasks, isOverdue])

  // Get status color
  const getStatusColor = (status) => {
    return statusConfig[status]?.color || 'rgb(99, 78, 155)' // Default to primary
  }

  // Get priority color
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'rgb(239, 68, 68)' // Red for high priority (fail/urgent)
      case 'medium': return 'rgb(99, 78, 155)' // Purple for medium (primary)
      case 'low': return 'rgb(16, 185, 129)' // Green for low (success)
      default: return 'rgb(99, 78, 155)' // Default to primary
    }
  }

  return (
    <div className="task-dashboard">
      {/* Statistics Cards - Mobile First Grid */}
      <CRow className="g-3 mb-3">
        <CCol xs={6} sm={6} md={3}>
          <div className="dashboard-stat-card">
            <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
              <CIcon icon={cilChart} />
            </div>
            <div className="stat-card-content">
              <div className="stat-card-label">Total Tasks</div>
              <div className="stat-card-value">{stats.total}</div>
            </div>
          </div>
        </CCol>
        <CCol xs={6} sm={6} md={3}>
          <div className="dashboard-stat-card">
            <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, rgb(16, 185, 129) 0%, rgb(5, 150, 105) 100%)' }}>
              <CIcon icon={cilCheckCircle} />
            </div>
            <div className="stat-card-content">
              <div className="stat-card-label">Completed</div>
              <div className="stat-card-value">{stats.byStatus.completed}</div>
              <div className="stat-card-subtext">{stats.completionRate}% completion rate</div>
            </div>
          </div>
        </CCol>
        <CCol xs={6} sm={6} md={3}>
          <div className="dashboard-stat-card">
            <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
              <CIcon icon={cilClock} />
            </div>
            <div className="stat-card-content">
              <div className="stat-card-label">In Progress</div>
              <div className="stat-card-value">{stats.byStatus['in-progress']}</div>
            </div>
          </div>
        </CCol>
        <CCol xs={6} sm={6} md={3}>
          <div className="dashboard-stat-card">
            <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, rgb(239, 68, 68) 0%, rgb(220, 38, 38) 100%)' }}>
              <CIcon icon={cilWarning} />
            </div>
            <div className="stat-card-content">
              <div className="stat-card-label">Overdue</div>
              <div className="stat-card-value">{stats.overdue}</div>
            </div>
          </div>
        </CCol>
      </CRow>

      <CRow className="g-3">
        {/* Status Distribution */}
        <CCol xs={12} lg={6}>
          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <CIcon icon={cilChart} />
              <h3>Status Distribution</h3>
            </div>
            <div className="dashboard-card-body">
              {Object.entries(stats.byStatus).map(([status, count]) => {
                const percentage = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0
                const color = getStatusColor(status)
                return (
                  <div key={status} className="distribution-item">
                    <div className="distribution-header">
                      <div className="distribution-label">
                        <div className="distribution-color" style={{ backgroundColor: color }}></div>
                        <span>{statusConfig[status]?.label || status}</span>
                      </div>
                      <div className="distribution-value">
                        <span className="count">{count}</span>
                        <span className="percentage">({percentage}%)</span>
                      </div>
                    </div>
                    <div className="distribution-bar">
                      <div 
                        className="distribution-bar-fill" 
                        style={{ 
                          width: `${percentage}%`,
                          backgroundColor: color,
                        }}
                      ></div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </CCol>

        {/* Priority Distribution */}
        <CCol xs={12} lg={6}>
          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <CIcon icon={cilChart} />
              <h3>Priority Distribution</h3>
            </div>
            <div className="dashboard-card-body">
              {Object.entries(stats.byPriority).map(([priority, count]) => {
                const percentage = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0
                const color = getPriorityColor(priority)
                return (
                  <div key={priority} className="distribution-item">
                    <div className="distribution-header">
                      <div className="distribution-label">
                        <div className="distribution-color" style={{ backgroundColor: color }}></div>
                        <span className="capitalize">{priority}</span>
                      </div>
                      <div className="distribution-value">
                        <span className="count">{count}</span>
                        <span className="percentage">({percentage}%)</span>
                      </div>
                    </div>
                    <div className="distribution-bar">
                      <div 
                        className="distribution-bar-fill" 
                        style={{ 
                          width: `${percentage}%`,
                          backgroundColor: color,
                        }}
                      ></div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </CCol>

        {/* Recent Comments */}
        <CCol xs={12} lg={6}>
          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <CIcon icon={cilPaperPlane} />
              <h3>Recent Comments</h3>
              <span className="dashboard-card-badge">{stats.recentComments.length}</span>
            </div>
            <div className="dashboard-card-body">
              {stats.recentComments.length > 0 ? (
                <div className="comments-timeline">
                  {stats.recentComments.map((comment) => (
                    <div 
                      key={comment.uniqueKey || `${comment.taskId}-comment-${comment.id}`} 
                      className="comment-timeline-item"
                      onClick={() => {
                        const task = tasks.find(t => t.id === comment.taskId)
                        if (task) onTaskClick(task)
                      }}
                    >
                      <div className="comment-timeline-avatar">
                        {comment.user?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                      <div className="comment-timeline-content">
                        <div className="comment-timeline-header">
                          <span className="comment-timeline-user">{comment.user}</span>
                          <span className="comment-timeline-time">
                            {formatRelativeTime(comment.timestamp)}
                          </span>
                        </div>
                        <div className="comment-timeline-text">{comment.text}</div>
                        <div className="comment-timeline-task">
                          <CIcon icon={cilList} size="sm" />
                          {comment.taskTitle}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="dashboard-empty-state">
                  <CIcon icon={cilPaperPlane} size="xl" />
                  <p>No comments yet</p>
                </div>
              )}
            </div>
          </div>
        </CCol>

        {/* Recent Activity */}
        <CCol xs={12} lg={6}>
          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <CIcon icon={cilClock} />
              <h3>Recent Activity</h3>
              <span className="dashboard-card-badge">{stats.recentActivities.length}</span>
            </div>
            <div className="dashboard-card-body">
              {stats.recentActivities.length > 0 ? (
                <div className="activity-timeline">
                  {stats.recentActivities.map((activity) => (
                    <div 
                      key={activity.uniqueKey || `${activity.taskId}-activity-${activity.id}`} 
                      className="activity-timeline-item"
                      onClick={() => {
                        const task = tasks.find(t => t.id === activity.taskId)
                        if (task) onTaskClick(task)
                      }}
                    >
                      <div className="activity-timeline-dot" style={{ 
                        backgroundColor: getStatusColor(activity.action === 'created' ? 'pending' : activity.action === 'comment' ? 'in-progress' : 'completed')
                      }}></div>
                      <div className="activity-timeline-content">
                        <div className="activity-timeline-header">
                          <span className="activity-timeline-user">{activity.user}</span>
                          <span className="activity-timeline-time">
                            {formatRelativeTime(activity.timestamp)}
                          </span>
                        </div>
                        <div className="activity-timeline-details">{activity.details}</div>
                        <div className="activity-timeline-task">
                          <CIcon icon={cilList} size="sm" />
                          {activity.taskTitle}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="dashboard-empty-state">
                  <CIcon icon={cilClock} size="xl" />
                  <p>No activity yet</p>
                </div>
              )}
            </div>
          </div>
        </CCol>

        {/* User Performance Leaderboard */}
        <CCol xs={12} lg={6}>
          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <CIcon icon={cilStar} />
              <h3>Top Performers</h3>
              <span className="dashboard-card-badge">Completion Rate</span>
            </div>
            <div className="dashboard-card-body">
              {stats.userPerformance.length > 0 ? (
                <div className="user-performance-list">
                  {stats.userPerformance.map((user, index) => (
                    <div key={user.name} className="user-performance-item">
                      <div className="user-performance-rank">#{index + 1}</div>
                      <div className="user-performance-avatar">
                        {user.name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                      <div className="user-performance-info">
                        <div className="user-performance-name">{user.name}</div>
                        <div className="user-performance-stats">
                          {user.completed} / {user.total} completed
                        </div>
                      </div>
                      <div className="user-performance-rate">
                        <div className="user-performance-rate-value">{user.completionRate}%</div>
                        <div className="user-performance-rate-bar">
                          <div 
                            className="user-performance-rate-fill"
                            style={{ width: `${user.completionRate}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="dashboard-empty-state">
                  <CIcon icon={cilStar} size="xl" />
                  <p>No user data available</p>
                </div>
              )}
            </div>
          </div>
        </CCol>

        {/* User Productivity */}
        <CCol xs={12} lg={6}>
          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <CIcon icon={cilSpeedometer} />
              <h3>Most Active Users</h3>
              <span className="dashboard-card-badge">Productivity</span>
            </div>
            <div className="dashboard-card-body">
              {stats.userProductivity.length > 0 ? (
                <div className="user-productivity-list">
                  {stats.userProductivity.map((user, index) => (
                    <div key={user.name} className="user-productivity-item">
                      <div className="user-productivity-rank">#{index + 1}</div>
                      <div className="user-productivity-avatar">
                        {user.name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                      <div className="user-productivity-info">
                        <div className="user-productivity-name">{user.name}</div>
                        <div className="user-productivity-details">
                          <span>{user.completed} completed</span>
                          <span>•</span>
                          <span>{user.activities} activities</span>
                          <span>•</span>
                          <span>{user.comments} comments</span>
                        </div>
                      </div>
                      <div className="user-productivity-score">
                        <CIcon icon={cilChart} size="sm" />
                        {user.productivity}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="dashboard-empty-state">
                  <CIcon icon={cilSpeedometer} size="xl" />
                  <p>No user data available</p>
                </div>
              )}
            </div>
          </div>
        </CCol>

        {/* User Overdue Tasks */}
        {stats.userOverdue.length > 0 && (
          <CCol xs={12}>
            <div className="dashboard-card">
              <div className="dashboard-card-header">
                <CIcon icon={cilWarning} />
                <h3>Users with Overdue Tasks</h3>
                <span className="dashboard-card-badge warning">{stats.userOverdue.length}</span>
              </div>
              <div className="dashboard-card-body">
                <div className="user-overdue-list">
                  {stats.userOverdue.map((user) => (
                    <div key={user.name} className="user-overdue-item">
                      <div className="user-overdue-avatar">
                        {user.name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                      <div className="user-overdue-info">
                        <div className="user-overdue-name">{user.name}</div>
                        <div className="user-overdue-stats">
                          {user.overdue} overdue task{user.overdue !== 1 ? 's' : ''} out of {user.total} total
                        </div>
                      </div>
                      <div className="user-overdue-badge">
                        <CIcon icon={cilWarning} size="sm" />
                        {user.overdue}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CCol>
        )}

        {/* User Priority Breakdown */}
        <CCol xs={12}>
          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <CIcon icon={cilPeople} />
              <h3>User Task Priority Distribution</h3>
            </div>
            <div className="dashboard-card-body">
              {stats.assigneeStats.length > 0 ? (
                <div className="user-priority-grid">
                  {stats.assigneeStats.slice(0, 8).map((user) => (
                    <div key={user.name} className="user-priority-card">
                      <div className="user-priority-header">
                        <div className="user-priority-avatar">
                          {user.name?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <div className="user-priority-name">{user.name}</div>
                      </div>
                      <div className="user-priority-bars">
                        <div className="priority-bar-item">
                          <span className="priority-bar-label">High</span>
                          <div className="priority-bar">
                            <div 
                              className="priority-bar-fill high" 
                              style={{ width: `${user.total > 0 ? (user.high / user.total) * 100 : 0}%` }}
                            ></div>
                          </div>
                          <span className="priority-bar-count">{user.high}</span>
                        </div>
                        <div className="priority-bar-item">
                          <span className="priority-bar-label">Medium</span>
                          <div className="priority-bar">
                            <div 
                              className="priority-bar-fill medium" 
                              style={{ width: `${user.total > 0 ? (user.medium / user.total) * 100 : 0}%` }}
                            ></div>
                          </div>
                          <span className="priority-bar-count">{user.medium}</span>
                        </div>
                        <div className="priority-bar-item">
                          <span className="priority-bar-label">Low</span>
                          <div className="priority-bar">
                            <div 
                              className="priority-bar-fill low" 
                              style={{ width: `${user.total > 0 ? (user.low / user.total) * 100 : 0}%` }}
                            ></div>
                          </div>
                          <span className="priority-bar-count">{user.low}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="dashboard-empty-state">
                  <CIcon icon={cilPeople} size="xl" />
                  <p>No user data available</p>
                </div>
              )}
            </div>
          </div>
        </CCol>

        {/* Assignee Workload - Detailed */}
        <CCol xs={12}>
          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <CIcon icon={cilUser} />
              <h3>Complete User Workload Overview</h3>
            </div>
            <div className="dashboard-card-body">
              {stats.assigneeStats.length > 0 ? (
                <div className="assignee-workload">
                  {stats.assigneeStats.map((assignee) => (
                    <div key={assignee.name} className="assignee-item">
                      <div className="assignee-header">
                        <div className="assignee-info">
                          <div className="assignee-avatar">
                            {assignee.name?.charAt(0)?.toUpperCase() || '?'}
                          </div>
                          <div>
                            <div className="assignee-name">{assignee.name}</div>
                            <div className="assignee-total">
                              {assignee.total} tasks • {assignee.completionRate}% complete
                              {assignee.overdue > 0 && (
                                <span className="assignee-overdue"> • {assignee.overdue} overdue</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="assignee-status-bars">
                        <div className="status-bar-item">
                          <span className="status-bar-label">Pending</span>
                          <div className="status-bar">
                            <div 
                              className="status-bar-fill pending" 
                              style={{ width: `${assignee.total > 0 ? (assignee.pending / assignee.total) * 100 : 0}%` }}
                            ></div>
                          </div>
                          <span className="status-bar-count">{assignee.pending}</span>
                        </div>
                        <div className="status-bar-item">
                          <span className="status-bar-label">In Progress</span>
                          <div className="status-bar">
                            <div 
                              className="status-bar-fill in-progress" 
                              style={{ width: `${assignee.total > 0 ? (assignee['in-progress'] / assignee.total) * 100 : 0}%` }}
                            ></div>
                          </div>
                          <span className="status-bar-count">{assignee['in-progress']}</span>
                        </div>
                        <div className="status-bar-item">
                          <span className="status-bar-label">Completed</span>
                          <div className="status-bar">
                            <div 
                              className="status-bar-fill completed" 
                              style={{ width: `${assignee.total > 0 ? (assignee.completed / assignee.total) * 100 : 0}%` }}
                            ></div>
                          </div>
                          <span className="status-bar-count">{assignee.completed}</span>
                        </div>
                        <div className="status-bar-item">
                          <span className="status-bar-label">Blocked</span>
                          <div className="status-bar">
                            <div 
                              className="status-bar-fill blocked" 
                              style={{ width: `${assignee.total > 0 ? (assignee.blocked / assignee.total) * 100 : 0}%` }}
                            ></div>
                          </div>
                          <span className="status-bar-count">{assignee.blocked}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="dashboard-empty-state">
                  <CIcon icon={cilUser} size="xl" />
                  <p>No assigned tasks</p>
                </div>
              )}
            </div>
          </div>
        </CCol>
      </CRow>
    </div>
  )
}

export default TaskDashboard

