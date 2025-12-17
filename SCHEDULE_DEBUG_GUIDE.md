# Schedule Save Debug Guide

## How to View Google Apps Script Logs

### Step 1: Open the Apps Script Editor
1. Go to your Google Sheet with the sales dashboard
2. Click **Extensions** → **Apps Script** (in the menu bar)
3. A new tab will open with the Apps Script editor

### Step 2: View the Logs
1. In the Apps Script editor, click **View** → **Logs** (or press `Ctrl+Enter`)
2. A panel will appear showing all recent logs

### What to Look For

The logging will show you the complete flow:

```
=== SAVE SCHEDULES START ===
Request parameters: {...}
Request postData: {...}
Sheet found: Schedules
Got schedulesData from POST body
Schedules data received: YES
Parsed schedules count: 3
Existing data rows: 2
Processing schedule 1 of 3
Schedule data: {"scheduleDate":"2025-12-20",...}
Schedule date: 2025-12-20T00:00:00.000Z, Today: 2025-12-17T00:00:00.000Z
Adding row with ID: abc-123-def-456
SUCCESS: Row added. Total added so far: 1
...
=== SAVE SCHEDULES COMPLETE - Total Added: 3 ===
```

## Common Issues & Solutions

### 1. **"No schedules data provided"**
- **Cause**: Data not being sent from frontend
- **Fix**: Check browser console (F12) for errors in scheduleService.js
- **Action**: Verify the API URL is correct in googleSheetsConfig.js

### 2. **"Schedules sheet not found"**
- **Cause**: Sheet creation failed or sheet was deleted
- **Fix**: Delete 'Schedules' sheet and let system recreate it
- **Action**: Clear browser cache and try again

### 3. **No data appearing in sheet**
- **Cause**: Data added but not visible
- **Fix**: Refresh the Google Sheet (F5 or Cmd+R)
- **Action**: Check if data is in a hidden row or off-screen

### 4. **Duplicate detection working (no data added)**
- **Cause**: Schedule already exists for that date/assignee/customer
- **Fix**: Change date or assignee
- **Action**: Check existing data in Schedules sheet

## Frontend Debugging

### Check Browser Console
1. Press **F12** to open Developer Tools
2. Click the **Console** tab
3. Look for logs like:
   - `=== SAVE SCHEDULES CLIENT START ===`
   - `Schedules to save: [...]`
   - `Response result: {...}`

### Verify Data Format
The frontend should send data in this format:
```javascript
{
  action: 'saveSchedules',
  schedulesData: [
    {
      scheduleDate: '2025-12-20',      // YYYY-MM-DD format
      assignee: 'John Doe',
      customerId: 'CUST-001',
      customerName: 'Acme Corp',
      district: 'Riyadh',
      grade: 'A',
      visitOrder: '1',
      latitude: '24.7762228',
      longitude: '46.5773151'
    }
  ]
}
```

### Verify API URL
Check that the API URL is being generated correctly:
- Open Console in DevTools
- Search for: `API URL:`
- You should see the full endpoint URL

## Test the Endpoint Manually

### Using cURL (from Terminal)
```bash
curl -X POST "YOUR_APPS_SCRIPT_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "saveSchedules",
    "schedulesData": [
      {
        "scheduleDate": "2025-12-20",
        "assignee": "Test User",
        "customerId": "CUST-001",
        "customerName": "Test Company",
        "district": "Riyadh",
        "grade": "A",
        "visitOrder": "1",
        "latitude": "24.7762228",
        "longitude": "46.5773151"
      }
    ]
  }'
```

## Verification Checklist

- [ ] Google Apps Script logs show `=== SAVE SCHEDULES START ===`
- [ ] Logs show `Got schedulesData from POST body` (not errors)
- [ ] Logs show `Sheet found: Schedules`
- [ ] Logs show `Processing schedule 1 of X`
- [ ] Logs show `SUCCESS: Row added`
- [ ] Browser console shows `Response result: {success: true, addedCount: X}`
- [ ] Data appears in Google Sheet after refresh
- [ ] Date validation prevents past dates (logs show SKIP messages)
- [ ] Duplicate detection works (logs show DUPLICATE FOUND messages)

## If Data Still Not Saving

### Nuclear Option: Manual Testing
1. Go to Google Sheet
2. Right-click on **Schedules** sheet tab
3. Click **Delete sheet**
4. Try saving schedules again (sheet will be recreated)
5. Check logs and data

### Check Sheet Permissions
1. Make sure the account running Apps Script owns the sheet
2. Verify sheet is not read-only
3. Try running a simple test function in Apps Script console

### Review Recent Changes
1. In Apps Script editor, click **View** → **Version history**
2. Check when the last successful change was made
3. Revert if needed

## Example: Call saveSchedules from Frontend

```javascript
import { saveSchedules } from './services/scheduleService.js';

// Prepare schedule data
const schedulesToSave = [
  {
    scheduleDate: new Date().toISOString().split('T')[0], // Today's date
    assignee: 'Ahmed Al-Mansouri',
    customerId: 'CUST-2025',
    customerName: 'ARAMCO Trading',
    district: 'Riyadh North',
    grade: 'A+',
    visitOrder: '1',
    latitude: '24.8244',
    longitude: '46.6742'
  }
];

// Save to Google Sheets
try {
  const result = await saveSchedules(schedulesToSave);
  console.log('Saved successfully:', result);
  console.log(`Added ${result.addedCount} schedules`);
} catch (error) {
  console.error('Failed to save:', error);
}
```

## Getting Help

If schedules still aren't saving:
1. **Share the Google Apps Script logs** (View → Logs)
2. **Share the browser console errors** (F12 → Console)
3. **Verify the Apps Script URL** is set correctly in code
4. **Check sheet is shared** with the right permissions
