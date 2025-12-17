import React, { useEffect, useState } from 'react';
import Select from 'react-select';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const ChartFilters = ({ onFilterChange, assigneeOptions = [], initialFilters = {} }) => {
  const [assignees, setAssignees] = useState(initialFilters.assignees || [{ value: 'all', label: 'All' }]);
  const [groupBy, setGroupBy] = useState(initialFilters.groupBy || 'week');
  const [dateRange, setDateRange] = useState(initialFilters.dateRange || [null, null]);
  const [startDate, endDate] = dateRange;

  useEffect(() => {
    // when initialFilters change (from container), update local state
    if (initialFilters) {
      if (initialFilters.assignees) setAssignees(initialFilters.assignees);
      if (initialFilters.groupBy) setGroupBy(initialFilters.groupBy);
      if (initialFilters.dateRange) setDateRange(initialFilters.dateRange);
    }
  }, [initialFilters]);

  const options = [
    { value: 'all', label: 'All' },
    ...assigneeOptions,
  ];

  const handleChange = (next) => {
    // normalize undefined
    const nextAssignees = next || [];
    setAssignees(nextAssignees);
    onFilterChange({ assignees: nextAssignees, groupBy, dateRange });
  };

  const handleGroupChange = (selected) => {
    const nextGroup = selected?.value || 'week';
    setGroupBy(nextGroup);
    onFilterChange({ assignees, groupBy: nextGroup, dateRange });
  };

  const handleDateChange = (update) => {
    setDateRange(update);
    onFilterChange({ assignees, groupBy, dateRange: update });
  };

  return (
    <div className="chart-filters">
      <div>
        <label>Assignees</label>
        <Select
          isMulti
          options={options}
          value={assignees}
          onChange={handleChange}
        />
      </div>
      <div>
        <label>Group By</label>
        <Select
          options={[
            { value: 'day', label: 'Day' },
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' },
          ]}
          value={[{ value: groupBy, label: groupBy.charAt(0).toUpperCase() + groupBy.slice(1) }]}
          onChange={handleGroupChange}
        />
      </div>
      <div>
        <label>Date Range</label>
        <DatePicker
          selectsRange
          startDate={startDate}
          endDate={endDate}
          onChange={handleDateChange}
          isClearable
        />
      </div>
    </div>
  );
};

export default ChartFilters;