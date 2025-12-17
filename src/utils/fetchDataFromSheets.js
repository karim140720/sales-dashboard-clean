import googleSheets from '../views/dashboard/googleSheets';

// Helper to check if a date is in range
const isInDateRange = (date, dateRange) => {
    const d = new Date(date);
    if (!dateRange || !dateRange[0] || !dateRange[1]) return true; // if no range provided, accept all
    return d >= new Date(dateRange[0]) && d <= new Date(dateRange[1]);
};

const normalizeRow = (row) => {
    // create normalized fields: assignee, date, gmv, type, customerId
    const normalized = {};
    const keys = Object.keys(row);
    keys.forEach(k => {
        const key = k.trim().toLowerCase();
        const val = row[k];
        if (['assignee', 'assigned to', 'assigned', 'owner', 'salesrep', 'rep'].includes(key)) normalized.assignee = val;
        else if (['date', 'created at', 'created_at', 'timestamp', 'time'].includes(key)) normalized.date = val;
        else if (['gmv', 'amount', 'value', 'total'].includes(key)) normalized.gmv = val;
        else if (['type', 'activity type', 'activity', 'kind'].includes(key)) normalized.type = val;
        else if (['customerid', 'customer_id', 'customer', 'client id'].includes(key)) normalized.customerId = val;
        else normalized[key] = val;
    });
    return normalized;
}

const safeParseFloat = (v) => {
    const n = parseFloat((v || '').toString().replace(/[^0-9\.\-]/g, ''));
    return Number.isNaN(n) ? 0 : n;
}

const fetchDataFromSheets = async (filters) => {
    const { assignees, dateRange } = filters;

    // Fetch data from Google Sheets
    const rawForms = await googleSheets.getSheetData(null, 'Forms');
    const rawVisits = await googleSheets.getSheetData(null, 'Visits');
    const rawCrm = await googleSheets.getSheetData(null, 'CRM');

    const formsData = rawForms.map(normalizeRow);
    const visitsData = rawVisits.map(normalizeRow);
    const crmData = rawCrm.map(normalizeRow);

    // Get unique users (assignees)
    const users = Array.from(
        new Set([
            ...formsData.map(f => f.assignee),
            ...visitsData.map(v => v.assignee),
            ...crmData.map(c => c.assignee),
        ].filter(Boolean))
    );

    // Filter users if assignees filter is set
    const filteredUsers = !assignees?.length || assignees.some(a => a.value === 'all')
        ? users
        : users.filter(u => assignees.some(a => a.label === u));

    // Build stats per user
    const stats = filteredUsers.map(user => {
        // Sales (GMV)
        const salesByDate = formsData
            .filter(f => f.assignee === user && f.gmv && isInDateRange(f.date, dateRange))
            .map(f => ({ date: f.date, amount: safeParseFloat(f.gmv) }));

        const totalSales = formsData
            .filter(f => f.assignee === user && f.gmv)
            .reduce((sum, f) => sum + safeParseFloat(f.gmv), 0);

        // Visits
        const visitsByDate = visitsData
            .filter(v => v.assignee === user && isInDateRange(v.date, dateRange));

        const totalVisits = visitsData.filter(v => v.assignee === user).length;

        // Quotations (assuming CRM sheet has quotations)
        const quotationsByDate = crmData
            .filter(c => c.assignee === user && c.type && c.type.toString().toLowerCase().includes('quotation') && isInDateRange(c.date, dateRange));

        const quotationsCount = crmData.filter(c => c.assignee === user && c.type && c.type.toString().toLowerCase().includes('quotation')).length;

        // Calls (assuming CRM sheet has calls/tickets)
        const callsByDate = crmData
            .filter(c => c.assignee === user && c.type && c.type.toString().toLowerCase().includes('call') && isInDateRange(c.date, dateRange));

        const totalTickets = crmData.filter(c => c.assignee === user && c.type && c.type.toString().toLowerCase().includes('call')).length;

        // Orders (assuming Forms sheet has orders)
        const ordersByDate = formsData
            .filter(f => f.assignee === user && f.type && f.type.toString().toLowerCase().includes('order') && isInDateRange(f.date, dateRange));

        const totalOrders = formsData.filter(f => f.assignee === user && f.type && f.type.toString().toLowerCase().includes('order')).length;

        // Total activities per unique customers
        const activitiesConcat = crmData.concat(visitsData).filter(a => a.assignee === user && isInDateRange(a.date, dateRange));
        const uniqueCustomers = new Set(activitiesConcat.map(a => a.customerId).filter(Boolean));

        return {
            user,
            salesByDate,
            totalSales,
            visitsByDate,
            totalVisits,
            quotationsByDate,
            quotationsCount,
            callsByDate,
            totalTickets,
            ordersByDate,
            totalOrders,
            totalActivitiesPerUniqueCustomers: uniqueCustomers.size,
        };
    });

    return stats;
};

export default fetchDataFromSheets;