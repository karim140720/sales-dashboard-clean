import React, { useState, useEffect, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CContainer, CRow, CCol } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilArrowLeft,
  cilUser,
  cilCheckCircle,
  cilClock,
  cilWarning,
  cilBan,
  cilChart,
  cilSpeedometer,
  cilStar,
  cilX,
  cilInfo,
  cilTask,
  cilList,
} from '@coreui/icons'
import { getUserDetails, getActionsNeeded } from '../utils/teamApi'
import { getTasks } from '../utils/tasksApi'
import './UserDetailPage.css'

const UserDetailPage = () => {
  const { userId } = useParams()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionsNeeded, setActionsNeeded] = useState([])

  useEffect(() => {
    loadUserData()
  }, [userId])

  const loadUserData = async () => {
    setLoading(true)
    try {
      // Load tasks first
      const fetchedTasks = await getTasks()
      setTasks(fetchedTasks || [])

      // Get user details with performance metrics
      const userDetails = await getUserDetails(userId, fetchedTasks || [])
      setUser(userDetails)

      // Get actions needed
      if (userDetails) {
        const actions = getActionsNeeded(userDetails.email || userDetails.id, fetchedTasks || [])
        setActionsNeeded(actions)
      }
    } catch (error) {
      console.error('Error loading user data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getInitials = (name) => {
    if (!name) return '?'
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2)
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      excellent: { label: 'Excellent', color: 'rgb(16, 185, 129)', bg: 'rgba(16, 185, 129, 0.1)' }, // Success green
      good: { label: 'Good', color: 'rgb(99, 78, 155)', bg: 'rgba(99, 78, 155, 0.1)' }, // Primary purple
      needs_improvement: { label: 'Needs Improvement', color: 'rgb(99, 78, 155)', bg: 'rgba(99, 78, 155, 0.1)' }, // Primary purple
      has_issues: { label: 'Has Issues', color: 'rgb(239, 68, 68)', bg: 'rgba(239, 68, 68, 0.1)' }, // Fail red
      active: { label: 'Active', color: 'rgb(16, 185, 129)', bg: 'rgba(16, 185, 129, 0.1)' }, // Success green
      not_active: { label: 'Not Active', color: 'rgb(99, 78, 155)', bg: 'rgba(99, 78, 155, 0.1)' }, // Primary purple
    }

    const config = statusConfig[status] || statusConfig.not_active
    return (
      <span className="status-badge" style={{ color: config.color, backgroundColor: config.bg }}>
        {config.label}
      </span>
    )
  }

  const getActivityLevelBadge = (level) => {
    const levelConfig = {
      very_active: { label: 'Very Active', color: '#10b981' },
      active: { label: 'Active', color: '#3b82f6' },
      moderate: { label: 'Moderate', color: '#f59e0b' },
      inactive: { label: 'Inactive', color: '#6c757d' },
    }

    const config = levelConfig[level] || levelConfig.inactive
    return (
      <span className="activity-badge" style={{ color: config.color }}>
        {config.label}
      </span>
    )
  }

  const formatTime = (hours) => {
    if (hours === null || hours === undefined) return 'N/A'
    if (hours < 24) return `${Math.round(hours)}h`
    return `${Math.round(hours / 24)}d`
  }

  if (loading) {
    return (
      <div className="user-detail-page">
        <CContainer>
          <div className="user-detail-loading">
            <div className="spinner"></div>
            <p>Loading user details...</p>
          </div>
        </CContainer>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="user-detail-page">
        <CContainer>
          <div className="user-detail-empty">
            <CIcon icon={cilUser} size="xl" />
            <h3>User Not Found</h3>
            <p>The user you're looking for doesn't exist or has no tasks.</p>
            <button className="back-button" onClick={() => navigate('/tasks')}>
              <CIcon icon={cilArrowLeft} />
              Back to Tasks
            </button>
          </div>
        </CContainer>
      </div>
    )
  }

  return (
    <div className="user-detail-page">
      <CContainer>
        {/* Header */}
        <div className="user-detail-header">
          <button className="back-button" onClick={() => navigate('/tasks')}>
            <CIcon icon={cilArrowLeft} />
            Back
          </button>
          <div className="user-detail-profile">
            <div className="user-detail-avatar">
              {getInitials(user.name)}
            </div>
            <div className="user-detail-info">
              <h1 className="user-detail-name">{user.name}</h1>
              <p className="user-detail-email">{user.email}</p>
              <div className="user-detail-badges">
                <span className="position-badge">{user.position}</span>
                {getStatusBadge(user.status)}
                {getActivityLevelBadge(user.activityLevel)}
              </div>
            </div>
          </div>
        </div>

        {/* Performance Score */}
        <div className="user-detail-section">
          <div className="performance-score-card">
            <div className="performance-score-circle">
              <div className="performance-score-value">{user.performanceScore || 0}</div>
              <div className="performance-score-label">Performance Score</div>
            </div>
            <div className="performance-metrics">
              <div className="performance-metric">
                <div className="metric-label">Completion Rate</div>
                <div className="metric-value">{user.completionRate || 0}%</div>
              </div>
              <div className="performance-metric">
                <div className="metric-label">On-Time Delivery</div>
                <div className="metric-value">{user.onTimeCompletionRate || 0}%</div>
              </div>
              <div className="performance-metric">
                <div className="metric-label">Avg Response</div>
                <div className="metric-value">{formatTime(user.averageResponseTime)}</div>
              </div>
              <div className="performance-metric">
                <div className="metric-label">Avg Completion</div>
                <div className="metric-value">{formatTime(user.averageCompletionTime)}</div>
              </div>
            </div>
          </div>
        </div>

        <CRow className="g-4">
          {/* Task Statistics */}
          <CCol lg={6}>
            <div className="user-detail-card">
              <div className="card-header">
                <CIcon icon={cilTask} />
                <h3>Task Statistics</h3>
              </div>
              <div className="card-body">
                <div className="stats-grid">
                  <div className="stat-item">
                    <div className="stat-icon" style={{ background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
                      <CIcon icon={cilUser} />
                    </div>
                    <div className="stat-content">
                      <div className="stat-label">Total Tasks</div>
                      <div className="stat-value">{user.taskStats?.total || 0}</div>
                    </div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-icon" style={{ background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
                      <CIcon icon={cilClock} />
                    </div>
                    <div className="stat-content">
                      <div className="stat-label">Open</div>
                      <div className="stat-value">{user.taskStats?.open || 0}</div>
                    </div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-icon" style={{ background: 'linear-gradient(135deg, rgb(16, 185, 129) 0%, rgb(5, 150, 105) 100%)' }}>
                      <CIcon icon={cilCheckCircle} />
                    </div>
                    <div className="stat-content">
                      <div className="stat-label">Completed</div>
                      <div className="stat-value">{user.taskStats?.completed || 0}</div>
                    </div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-icon" style={{ background: 'linear-gradient(135deg, rgb(239, 68, 68) 0%, rgb(220, 38, 38) 100%)' }}>
                      <CIcon icon={cilWarning} />
                    </div>
                    <div className="stat-content">
                      <div className="stat-label">Late</div>
                      <div className="stat-value">{user.taskStats?.late || 0}</div>
                    </div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-icon" style={{ background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
                      <CIcon icon={cilBan} />
                    </div>
                    <div className="stat-content">
                      <div className="stat-label">Blocked</div>
                      <div className="stat-value">{user.taskStats?.blocked || 0}</div>
                    </div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-icon" style={{ background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
                      <CIcon icon={cilChart} />
                    </div>
                    <div className="stat-content">
                      <div className="stat-label">In Progress</div>
                      <div className="stat-value">{user.taskStats?.inProgress || 0}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CCol>

          {/* Actions Needed */}
          <CCol lg={6}>
            <div className="user-detail-card">
              <div className="card-header">
                <CIcon icon={cilList} />
                <h3>Actions Needed</h3>
                {actionsNeeded.length > 0 && (
                  <span className="card-badge">{actionsNeeded.length}</span>
                )}
              </div>
              <div className="card-body">
                {actionsNeeded.length > 0 ? (
                  <div className="actions-list">
                    {actionsNeeded.map((action, index) => (
                      <div key={index} className={`action-item priority-${action.priority}`}>
                        <div className="action-icon">
                          {action.priority === 'high' && <CIcon icon={cilWarning} />}
                          {action.priority === 'medium' && <CIcon icon={cilInfo} />}
                          {action.priority === 'low' && <CIcon icon={cilClock} />}
                        </div>
                        <div className="action-content">
                          <div className="action-title">{action.title}</div>
                          <div className="action-description">{action.description}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <CIcon icon={cilCheckCircle} size="xl" />
                    <p>No actions needed. All tasks are on track!</p>
                  </div>
                )}
              </div>
            </div>
          </CCol>

          {/* Issues & Strengths */}
          <CCol lg={6}>
            {user.issues && user.issues.length > 0 && (
              <div className="user-detail-card">
                <div className="card-header">
                  <CIcon icon={cilWarning} />
                  <h3>Issues</h3>
                  <span className="card-badge warning">{user.issues.length}</span>
                </div>
                <div className="card-body">
                  <div className="issues-list">
                    {user.issues.map((issue, index) => (
                      <div key={index} className={`issue-item severity-${issue.severity}`}>
                        <div className="issue-icon">
                          {issue.severity === 'high' && <CIcon icon={cilX} />}
                          {issue.severity === 'medium' && <CIcon icon={cilWarning} />}
                          {issue.severity === 'low' && <CIcon icon={cilInfo} />}
                        </div>
                        <div className="issue-content">
                          <div className="issue-message">{issue.message}</div>
                          <div className="issue-type">{issue.type.replace('_', ' ')}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </CCol>

          <CCol lg={6}>
            {user.strengths && user.strengths.length > 0 && (
              <div className="user-detail-card">
                <div className="card-header">
                  <CIcon icon={cilStar} />
                  <h3>Strengths</h3>
                </div>
                <div className="card-body">
                  <div className="strengths-list">
                    {user.strengths.map((strength, index) => (
                      <div key={index} className="strength-item">
                        <CIcon icon={cilCheckCircle} />
                        <span>{strength}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </CCol>

          {/* Performance History */}
          <CCol lg={12}>
            <div className="user-detail-card">
              <div className="card-header">
                <CIcon icon={cilSpeedometer} />
                <h3>Performance Overview</h3>
              </div>
              <div className="card-body">
                <div className="performance-overview">
                  <div className="overview-item">
                    <div className="overview-label">Total Tasks Handled</div>
                    <div className="overview-value">{user.totalTasks || 0}</div>
                  </div>
                  <div className="overview-item">
                    <div className="overview-label">Tasks Completed</div>
                    <div className="overview-value">{user.completedTasks || 0}</div>
                  </div>
                  <div className="overview-item">
                    <div className="overview-label">Open Tasks</div>
                    <div className="overview-value">{user.openTasks || 0}</div>
                  </div>
                  <div className="overview-item">
                    <div className="overview-label">Overdue Tasks</div>
                    <div className="overview-value">{user.lateTasks || 0}</div>
                  </div>
                  <div className="overview-item">
                    <div className="overview-label">Recent Activity (7 days)</div>
                    <div className="overview-value">{user.recentActivity || 0}</div>
                  </div>
                  {user.created_at && (
                    <div className="overview-item">
                      <div className="overview-label">Member Since</div>
                      <div className="overview-value">
                        {new Date(user.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CCol>
        </CRow>
      </CContainer>
    </div>
  )
}

export default UserDetailPage

