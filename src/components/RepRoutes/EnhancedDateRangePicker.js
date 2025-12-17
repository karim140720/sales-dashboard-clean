// Enhanced Date Range Picker with Orders.js style
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CFormInput } from '@coreui/react';
import { format, startOfDay, endOfDay, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subMonths, parseISO } from 'date-fns';
import './EnhancedDateRangePicker.css';

const DateRangePicker = ({ 
  dateRange, 
  onDateRangeChange, 
  onClear 
}) => {
  // Helper to check if date range matches yesterday
  const isYesterdayRange = (range) => {
    if (!range.start || !range.end) return false;
    const yesterday = subDays(new Date(), 1);
    const yesterdayStart = startOfDay(yesterday);
    const yesterdayEnd = endOfDay(yesterday);
    return (
      range.start.getTime() === yesterdayStart.getTime() &&
      range.end.getTime() === yesterdayEnd.getTime()
    );
  };

  // Helper to detect which preset matches the current date range
  const detectPreset = (range) => {
    if (!range.start || !range.end) return 'all';
    if (isYesterdayRange(range)) return 'yesterday';
    
    // Check other presets
    const todayStart = startOfDay(new Date());
    const todayEnd = endOfDay(new Date());
    if (range.start.getTime() === todayStart.getTime() && 
        range.end.getTime() === todayEnd.getTime()) {
      return 'today';
    }
    
    // Check if it matches other presets (thisWeek, lastWeek, etc.)
    // For now, default to 'custom' if it doesn't match known presets
    return 'custom';
  };

  const [selectedPreset, setSelectedPreset] = useState(() => detectPreset(dateRange));

  // Sync selectedPreset when dateRange changes from outside
  useEffect(() => {
    const detected = detectPreset(dateRange);
    setSelectedPreset(prev => {
      // Only update if it actually changed to avoid unnecessary re-renders
      return detected !== prev ? detected : prev;
    });
  }, [dateRange]);

  // Date range presets (same as Orders.js)
  const datePresets = {
    all: { label: 'All Time', range: () => ({ start: null, end: null }) },
    // keep an internal custom entry so the toggle can display when users
    // pick dates manually, but we'll intentionally not render it in the menu
    // so the "Custom Range" option does not appear in the presets list.
    custom: { label: 'Custom Range', range: () => dateRange },
    today: { 
      label: 'Today',
      range: () => ({
        start: startOfDay(new Date()),
        end: endOfDay(new Date())
      })
    },
    yesterday: {
      label: 'Yesterday',
      range: () => ({
        start: startOfDay(subDays(new Date(), 1)),
        end: endOfDay(subDays(new Date(), 1))
      })
    },
    thisWeek: {
      label: 'This Week',
      range: () => ({
        start: startOfWeek(new Date(), { weekStartsOn: 1 }),
        end: endOfWeek(new Date(), { weekStartsOn: 1 })
      })
    },
    lastWeek: {
      label: 'Last Week',
      range: () => ({
        start: startOfWeek(subDays(new Date(), 7), { weekStartsOn: 1 }),
        end: endOfWeek(subDays(new Date(), 7), { weekStartsOn: 1 })
      })
    },
    thisMonth: {
      label: 'This Month',
      range: () => ({
        start: startOfMonth(new Date()),
        end: endOfMonth(new Date())
      })
    },
    lastMonth: {
      label: 'Last Month',
      range: () => ({
        start: startOfMonth(subMonths(new Date(), 1)),
        end: endOfMonth(subMonths(new Date(), 1))
      })
    }
  };

  // Handle preset selection
  const handlePresetSelect = (presetKey) => {
    setSelectedPreset(presetKey);
    const newRange = datePresets[presetKey].range();
    onDateRangeChange(newRange);
  };

  return (
    <div className="enhanced-date-range-picker">
      <div className="d-flex align-items-center gap-3 flex-wrap justify-content-center">
        {/* Portal-backed dropdown to avoid stacking/context clipping */}
        <PortalDropdown
          label={datePresets[selectedPreset].label}
          items={Object.entries(datePresets).filter(([key]) => key !== 'custom')}
          onSelect={(key) => handlePresetSelect(key)}
          activeKey={selectedPreset}
        />
        
        <div className="d-flex align-items-center gap-2">
          <CFormInput
            type="date"
            value={dateRange.start ? format(dateRange.start, 'yyyy-MM-dd') : ''}
            onChange={(e) => {
              setSelectedPreset('custom');
              onDateRangeChange({
                ...dateRange,
                start: e.target.value ? startOfDay(parseISO(e.target.value)) : null
              });
            }}
          />
          <span>to</span>
          <CFormInput
            type="date"
            value={dateRange.end ? format(dateRange.end, 'yyyy-MM-dd') : ''}
            onChange={(e) => {
              setSelectedPreset('custom');
              onDateRangeChange({
                ...dateRange,
                end: e.target.value ? endOfDay(parseISO(e.target.value)) : null
              });
            }}
          />
        </div>
      </div>
    </div>
  );
};

/* Small portal dropdown component: renders menu into document.body to avoid
   clipping caused by ancestor overflow/stacking contexts. */
const PortalDropdown = ({ label, items, onSelect, activeKey }) => {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState({});
  const btnRef = useRef(null);

  useEffect(() => {
    const handleDocClick = (e) => {
      if (!btnRef.current) return;
      // If click is on the button, ignore
      if (btnRef.current.contains(e.target)) return;
      // If click is inside the portalled menu, ignore (menuRef attached to portalled div)
      if (menuRef.current && menuRef.current.contains(e.target)) return;
      // otherwise close
      setOpen(false);
    };
    document.addEventListener('mousedown', handleDocClick);
    return () => document.removeEventListener('mousedown', handleDocClick);
  }, []);

  const menuRef = useRef(null);

  useEffect(() => {
    if (!open || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    setMenuStyle({
      position: 'absolute',
      top: rect.bottom + window.scrollY + 6,
      left: rect.left + window.scrollX,
      minWidth: Math.max(160, rect.width),
      zIndex: 100000,
      background: 'white',
      borderRadius: 6,
      boxShadow: '0 8px 24px rgba(0,0,0,0.12)'
    });
  }, [open]);

  const menu = (
    <div ref={menuRef} style={menuStyle} role="menu">
      {items.map(([key, preset]) => (
        <div
          key={key}
          onClick={() => { onSelect(key); setOpen(false); }}
          role="menuitem"
          style={{
            padding: '8px 12px',
            cursor: 'pointer',
            background: activeKey === key ? '#f0f0f0' : 'transparent'
          }}
        >
          {preset.label}
        </div>
      ))}
    </div>
  );

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button
        ref={btnRef}
        className="btn btn-primary"
        onClick={() => setOpen(s => !s)}
        aria-haspopup="menu"
        aria-expanded={open}
        style={{ minWidth: 140 }}
      >
        {label} <span style={{ marginLeft: 6 }}>▾</span>
      </button>
      {open && createPortal(menu, document.body)}
    </div>
  );
};

export default DateRangePicker;
