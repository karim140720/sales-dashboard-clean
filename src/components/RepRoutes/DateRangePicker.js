// Enhanced Date Range Picker Component
import React, { useState, useEffect } from 'react';
import { DateRange } from 'react-date-range';
import { CButton, CFormLabel } from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilCalendar, cilX } from '@coreui/icons';
import { getDateRange, formatDate } from '../../utils/dateUtils';
import './DateRangePicker.css';

const DateRangePicker = ({ 
  dateRange, 
  onDateRangeChange, 
  onClear 
}) => {
  const [showRange, setShowRange] = useState(false);
  const [range, setRange] = useState([{
    startDate: new Date(),
    endDate: new Date(),
    key: 'selection'
  }]);

  // Initialize with default range
  useEffect(() => {
    const defaultRange = getDateRange(30);
    setRange([{
      startDate: defaultRange.start,
      endDate: defaultRange.end,
      key: 'selection'
    }]);
  }, []);

  const handleDateRangeChange = (item) => {
    const { startDate, endDate } = item.selection;
    if (!(startDate instanceof Date) || isNaN(startDate)) return;
    if (!(endDate instanceof Date) || isNaN(endDate)) return;

    const toLocalDateOnly = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const startLocal = toLocalDateOnly(startDate);
    const endLocal = toLocalDateOnly(endDate);

    setRange([{ startDate: startLocal, endDate: endLocal, key: 'selection' }]);

    onDateRangeChange({ start: startLocal, end: endLocal });

    setTimeout(() => setShowRange(false), 100);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    const defaultRange = getDateRange(30);
    setRange([{
      startDate: new Date(defaultRange.start),
      endDate: new Date(defaultRange.end),
      key: 'selection'
    }]);
    onClear();
  };

  // Close on outside click
  useEffect(() => {
    if (!showRange) return;
    
    const close = () => setShowRange(false);
    const handleClickOutside = (event) => {
      if (!event.target.closest('.date-range-picker')) {
        close();
      }
    };
    
    window.addEventListener('resize', close);
    window.addEventListener('scroll', close);
    document.addEventListener('mousedown', handleClickOutside);
    
    return () => {
      window.removeEventListener('resize', close);
      window.removeEventListener('scroll', close);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showRange]);

  return (
    <div className="date-range-picker" style={{ position: 'relative' }}>
      <CFormLabel className="date-picker-label">Select Date Range</CFormLabel>
      
      <div
        className="date-range-box"
        onClick={() => setShowRange(v => !v)}
        role="button"
        tabIndex={0}
        aria-label="Open date range picker"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setShowRange(v => !v);
          }
        }}
      >
        <CIcon icon={cilCalendar} className="calendar-icon" />
        <span className="date-range-text">
          {dateRange.start && dateRange.end
            ? `${formatDate(dateRange.start)} to ${formatDate(dateRange.end)}`
            : 'Select date range'}
        </span>
        {(dateRange.start || dateRange.end) && (
          <CButton
            color="light"
            size="sm"
            className="clear-button"
            onClick={handleClear}
            aria-label="Clear date range"
          >
            <CIcon icon={cilX} />
          </CButton>
        )}
      </div>

      {showRange && (
        <div className="date-range-dropdown">
          <DateRange
            editableDateInputs={true}
            onChange={handleDateRangeChange}
            moveRangeOnFirstSelection={false}
            ranges={range}
            rangeColors={['#321fdb']}
            showPreview={false}
            retainEndDateOnFirstSelection={false}
            showDateDisplay={false}
            showMonthAndYearPickers={true}
            direction="horizontal"
          />
        </div>
      )}
    </div>
  );
};

export default DateRangePicker;
