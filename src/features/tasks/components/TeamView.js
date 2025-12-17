import React, { useMemo, useState, useEffect } from 'react'
import { CRow, CCol } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilUser,
  cilCheckCircle,
  cilClock,
  cilWarning,
  cilPeople,
} from '@coreui/icons'
import { useNavigate } from 'react-router-dom'
import { calculateUserTaskStats } from '../utils/teamApi'
import { getUserDisplayNameSync, buildEmailToNameMapping } from '../utils/nameMapping'
import './TeamView.css'

const TeamView = ({ users, tasks, onUserClick, loading, compact = false }) => {
  const navigate = useNavigate()
  const [nameMapping, setNameMapping] = useState({})

  // Load name mapping on mount
  useEffect(() => {
    buildEmailToNameMapping().then(mapping => {
      setNameMapping(mapping)
    })
  }, [])

  // Calculate stats for each user with proper name mapping
  const teamMembersWithStats = useMemo(() => {
    if (!users || !Array.isArray(users) || !tasks || !Array.isArray(tasks)) {
      return []
    }

    return users.map(user => {
      const email = user.email || user.id || user.username || ''
      const stats = calculateUserTaskStats(email, tasks)
      
      // Use name from column E in Users sheet (PRIMARY), fallback to name mapping, then email split
      const displayName = user.name || getUserDisplayNameSync(email) || (email ? email.split('@')[0] : 'Unknown')
      
      return {
        ...user,
        // avoid using literal 'unknown' as an email key (causes duplicate React keys)
        email: email || null,
        name: displayName,
        position: user.position || user.role || 'User',
        stats,
      }
    }).filter(user => user.stats.total > 0 || user.email || user.id) // Show users with tasks or identifiable users
  }, [users, tasks, nameMapping])

  const handleUserClick = (user) => {
    if (onUserClick) {
      onUserClick(user)
    } else {
      navigate(`/tasks/team/${encodeURIComponent(user.email || user.id)}`)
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

  const getStatusColor = (stats) => {
    if (stats.late > 0) return '#ef4444'
    if (stats.completed / stats.total >= 0.8) return '#10b981'
    if (stats.open > 0) return '#3b82f6'
    return '#6c757d'
  }

  return (
    <div className="team-view">
      <div className="team-header">
        <div className="team-header-content">
          <CIcon icon={cilPeople} className="team-header-icon" />
          <div>
            <h2 className="team-header-title">Team Overview</h2>
            <p className="team-header-subtitle">
              {teamMembersWithStats.length} team member{teamMembersWithStats.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="team-empty-state">
          <div className="spinner"></div>
          <p>Loading team members...</p>
        </div>
      ) : teamMembersWithStats.length === 0 ? (
        <div className="team-empty-state">
          <CIcon icon={cilPeople} size="xl" />
          <p>No team members found</p>
        </div>
      ) : (
        <CRow className="g-4">
          {teamMembersWithStats.map((member, index) => (
            <CCol key={member.id || member.email || `user-${index}-${member.name}`} xs={compact ? 6 : 12} sm={compact ? 4 : 6} md={compact ? 3 : 4} lg={compact ? 2 : 3}>
              <div 
                className="team-member-card"
                onClick={() => handleUserClick(member)}
                style={{ borderLeftColor: getStatusColor(member.stats) }}
              >
                <div className="team-member-header">
                  <div className="team-member-avatar">
                    {getInitials(member.name)}
                  </div>
                  <div className="team-member-info">
                    <h3 className="team-member-name">{member.name}</h3>
                    <p className="team-member-position">{member.position}</p>
                  </div>
                </div>

                <div className="team-member-stats">
                  <div className="team-stat-item">
                    <div className="team-stat-label">
                      <CIcon icon={cilUser} size="sm" />
                      <span>Total</span>
                    </div>
                    <div className="team-stat-value">{member.stats.total}</div>
                  </div>

                  <div className="team-stat-item">
                    <div className="team-stat-label">
                      <CIcon icon={cilClock} size="sm" />
                      <span>Open</span>
                    </div>
                    <div className="team-stat-value open">{member.stats.open}</div>
                  </div>

                  <div className="team-stat-item">
                    <div className="team-stat-label">
                      <CIcon icon={cilCheckCircle} size="sm" />
                      <span>Complete</span>
                    </div>
                    <div className="team-stat-value completed">{member.stats.completed}</div>
                  </div>

                  {member.stats.late > 0 && (
                    <div className="team-stat-item">
                      <div className="team-stat-label">
                        <CIcon icon={cilWarning} size="sm" />
                        <span>Late</span>
                      </div>
                      <div className="team-stat-value late">{member.stats.late}</div>
                    </div>
                  )}
                </div>

                {member.stats.total > 0 && (
                  <div className="team-member-progress">
                    <div className="team-progress-bar">
                      <div 
                        className="team-progress-fill"
                        style={{ 
                          width: `${(member.stats.completed / member.stats.total) * 100}%`,
                          backgroundColor: member.stats.completed / member.stats.total >= 0.8 ? '#10b981' : '#3b82f6'
                        }}
                      ></div>
                    </div>
                    <span className="team-progress-text">
                      {Math.round((member.stats.completed / member.stats.total) * 100)}% complete
                    </span>
                  </div>
                )}
              </div>
            </CCol>
          ))}
        </CRow>
      )}
    </div>
  )
}

export default TeamView

