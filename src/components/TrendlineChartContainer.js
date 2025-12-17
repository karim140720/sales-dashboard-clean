import React, { useState, useMemo } from 'react';
import TrendlineChart from './TrendlineChart';
import ChartFilters from './ChartFilters';
import useChartData from '../hooks/useChartData';
import '../scss/TrendlineChartContainer.scss';

const toDate = (v) => {
  const d = new Date(v);
  if (!isNaN(d)) return d;
  // try replacing d/m with m/d if needed
  const parts = v && v.split && v.split(/[-/\s:]+/);
  if (!parts || parts.length < 3) return new Date(v);
  // assume dd/mm/yyyy -> mm/dd/yyyy
  const [p1, p2, p3, h = '0', m = '0', s = '0'] = parts;
  const mm = parseInt(p2, 10) > 12 ? p1 : p2;
  const dd = parseInt(p2, 10) > 12 ? p2 : p1;
  return new Date(`${mm}/${dd}/${p3} ${h}:${m}:${s}`);
};

const addDays = (d, days) => {
  const r = new Date(d);
  r.setDate(r.getDate() + days);
  return r;
};

const addMonths = (d, months) => {
  const r = new Date(d);
  r.setMonth(r.getMonth() + months);
  return r;
};

const buildBuckets = (start, end, groupBy) => {
  const buckets = [];
  const s = new Date(start);
  const e = new Date(end);
  if (groupBy === 'day') {
    let cur = new Date(s);
    while (cur <= e) {
      const label = cur.toISOString().split('T')[0];
      buckets.push({ start: new Date(cur), end: addDays(cur, 1), label });
      cur = addDays(cur, 1);
    }
  } else if (groupBy === 'week') {
    let cur = new Date(s);
    while (cur <= e) {
      const weekStart = new Date(cur);
      const weekEnd = addDays(weekStart, 7);
      const label = `${weekStart.toISOString().split('T')[0]} - ${new Date(weekEnd - 1).toISOString().split('T')[0]}`;
      buckets.push({ start: weekStart, end: weekEnd, label });
      cur = weekEnd;
    }
  } else { // month
    let cur = new Date(s);
    while (cur <= e) {
      const monthStart = new Date(cur.getFullYear(), cur.getMonth(), 1);
      const nextMonth = addMonths(monthStart, 1);
      const label = `${monthStart.getFullYear()}-${String(monthStart.getMonth() + 1).padStart(2, '0')}`;
      buckets.push({ start: monthStart, end: nextMonth, label });
      cur = nextMonth;
    }
  }
  return buckets;
};

const inBucket = (d, bucket) => {
  const t = toDate(d);
  return t >= bucket.start && t < bucket.end;
};

const aggregateForUser = (userStats, buckets) => {
  // sales: sum gmv amounts per bucket
  const sales = buckets.map(b => 0);
  userStats.salesByDate.forEach(s => {
    const idx = buckets.findIndex(b => inBucket(s.date, b));
    if (idx >= 0) sales[idx] += (s.amount || 0);
  });

  // visits: count visits per bucket
  const visits = buckets.map(b => 0);
  userStats.visitsByDate.forEach(v => {
    const idx = buckets.findIndex(b => inBucket(v.date, b));
    if (idx >= 0) visits[idx] += 1;
  });

  // activities per unique customers: for each bucket, collect unique customerId from visits+crm (we only have visits here in userStats)
  // userStats does not include crm activities per bucket; but fetchDataFromSheets built totalActivitiesPerUniqueCustomers across crm+visits.
  // We'll approximate per-bucket unique customers from visitsByDate
  const uniquePerBucket = buckets.map(b => new Set());
  userStats.visitsByDate.forEach(v => {
    const idx = buckets.findIndex(b => inBucket(v.date, b));
    if (idx >= 0 && v.customerId) uniquePerBucket[idx].add(v.customerId);
  });
  const activitiesUniqueCounts = uniquePerBucket.map(s => s.size);

  return { sales, visits, activitiesUniqueCounts };
};

const TrendlineChartContainer = () => {
  const [filters, setFilters] = useState({
    assignees: [{ value: 'all', label: 'All' }],
    groupBy: 'week',
    dateRange: [new Date(new Date().setDate(new Date().getDate() - 30)), new Date()],
  });

  const { chartData: stats, loading } = useChartData(filters);

  const handleFilterChange = (newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const assigneeOptions = useMemo(() => {
    if (!Array.isArray(stats)) return [];
    return stats.map((s) => ({ value: s.user, label: s.user }));
  }, [stats]);

  if (loading) {
    return (
      <div className="trendline-chart-container">
        <ChartFilters onFilterChange={handleFilterChange} assigneeOptions={assigneeOptions} initialFilters={filters} />
        <p>Loading...</p>
      </div>
    );
  }

  if (!Array.isArray(stats) || stats.length === 0) {
    return (
      <div className="trendline-chart-container">
        <ChartFilters onFilterChange={handleFilterChange} assigneeOptions={assigneeOptions} initialFilters={filters} />
        <p>No data matched the selected filters.</p>
      </div>
    );
  }

  // Build buckets once based on dateRange and groupBy
  const [start, end] = filters.dateRange;
  const buckets = buildBuckets(start || new Date(), end || new Date(), filters.groupBy || 'week');
  const labels = buckets.map(b => b.label);

  // Which users selected
  const selectedUsers = (filters.assignees && filters.assignees.length && filters.assignees.some(a => a.value === 'all'))
    ? stats
    : stats.filter(s => filters.assignees.some(a => a.label === s.user));

  return (
    <div className="trendline-chart-container">
      <ChartFilters onFilterChange={handleFilterChange} assigneeOptions={assigneeOptions} initialFilters={filters} />

      {selectedUsers.map((userStats) => {
        const agg = aggregateForUser(userStats, buckets);
        return (
          <TrendlineChart
            key={userStats.user}
            data={{
              labels,
              datasets: [
                {
                  label: 'Sales (GMV)',
                  data: agg.sales,
                  borderColor: 'green',
                  backgroundColor: 'rgba(0, 255, 0, 0.3)',
                },
                {
                  label: 'Visits',
                  data: agg.visits,
                  borderColor: 'blue',
                  backgroundColor: 'rgba(0, 0, 255, 0.3)',
                },
                {
                  label: 'Total Activities per Unique Customers',
                  data: agg.activitiesUniqueCounts,
                  borderColor: 'orange',
                  backgroundColor: 'rgba(255, 165, 0, 0.3)',
                },
              ],
            }}
            options={{ responsive: true, plugins: { legend: { position: 'top' } } }}
          />
        );
      })}
    </div>
  );
};

export default TrendlineChartContainer;