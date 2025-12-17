import React, { useState } from 'react'
import '../styles/row-action-menu.css'

/**
 * Row Action Menu Component
 * Groups actions into a collapsible menu to reduce visual clutter
 * Provides a better mobile experience with grouped actions
 */
export function RowActionMenu({ 
  actions = [],
  size = 'md',
  position = 'right'
}) {
  const [isOpen, setIsOpen] = useState(false)

  if (!actions || actions.length === 0) {
    return null
  }

  // Separate danger actions from regular ones
  const regularActions = actions.filter(a => !a.danger)
  const dangerActions = actions.filter(a => a.danger)

  return (
    <div className={`action-menu action-menu--${size} action-menu--${position}`}>
      {/* Menu trigger button */}
      <button
        className="action-menu-trigger"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="More actions"
        aria-expanded={isOpen}
        aria-haspopup="menu"
      >
        <span className="trigger-icon">⋯</span>
      </button>

      {/* Dropdown menu */}
      {isOpen && (
        <div className="action-menu-dropdown" role="menu">
          {/* Regular actions */}
          {regularActions.map((action, idx) => (
            <button
              key={idx}
              className="action-menu-item"
              onClick={() => {
                action.onClick?.()
                setIsOpen(false)
              }}
              role="menuitem"
              title={action.title}
            >
              {action.icon && <span className="action-icon">{action.icon}</span>}
              <span className="action-label">{action.label}</span>
            </button>
          ))}

          {/* Divider if there are danger actions */}
          {dangerActions.length > 0 && regularActions.length > 0 && (
            <hr className="action-menu-divider" />
          )}

          {/* Danger actions */}
          {dangerActions.map((action, idx) => (
            <button
              key={idx}
              className="action-menu-item action-menu-item--danger"
              onClick={() => {
                action.onClick?.()
                setIsOpen(false)
              }}
              role="menuitem"
              title={action.title}
            >
              {action.icon && <span className="action-icon">{action.icon}</span>}
              <span className="action-label">{action.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Backdrop to close menu on outside click */}
      {isOpen && (
        <div 
          className="action-menu-backdrop" 
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  )
}

export default RowActionMenu
