# 🧪 Schedule Save - Testing & Debugging

## What Was Fixed

### 1. **Backend (Google Apps Script)**
✅ Fixed data reception from POST body (not just parameters)
✅ Added comprehensive logging at every step
✅ Proper error handling with stack traces

### 2. **Frontend Configuration**
✅ Added 'schedules' to sheet name mapping in googleSheetsConfig.js
✅ Configured proper Apps Script URL routing

### 3. **VisitScheduler Integration**
✅ **AUTO-SAVE on Schedule Generation**: Now automatically saves all generated schedules to the Schedules sheet
✅ Added `saveSchedules` import
✅ Converts schedule format to flat array
✅ Saves immediately after generating schedule
✅ Shows success/failure message to user

## How It Works Now

### Before (Old Flow)
```
Generate Schedule → Display on screen
                 ↛ (data not saved)
```

### After (New Flow)
```
Generate Schedule 
    ↓
Optimize routes
    ↓
Convert to flat array
    ↓
Call saveSchedules()
    ↓
Auto-save to Google Sheets
    ↓
Show success message
```

## Testing Steps

### Step 1: Generate a Schedule
1. Go to `/visit-scheduler`
2. Select a team member
3. Click "Auto-Assign"
4. Click "Schedule (Auto)" or "Schedule (Current)"

### Step 2: Check Browser Console (F12)
Look for these logs:
```
Auto-saving schedules to Google Sheets...
Saving 47 schedules...
=== SAVE SCHEDULES CLIENT START ===
Schedules to save: [...]
API URL: https://script.google.com/macros/s/.../exec
Valid schedules count: 47
Sending payload: {...}
Response status: 200
Response result: {success: true, addedCount: 47, message: "..."}
=== SAVE SCHEDULES CLIENT SUCCESS ===
✅ Schedules saved successfully: {success: true, addedCount: 47}
```

### Step 3: Check Google Apps Script Logs
1. Open your Google Sheet
2. Click **Extensions** → **Apps Script**
3. In Apps Script editor, click **View** → **Logs**
4. Look for:
```
=== SAVE SCHEDULES START ===
Request parameters: {...}
Request postData: {...}
Sheet found: Schedules
Got schedulesData from POST body
Schedules data received: YES
Parsed schedules count: 47
Existing data rows: 2
Processing schedule 1 of 47
Schedule data: {...}
Adding row with ID: abc-123-def
SUCCESS: Row added. Total added so far: 1
...
=== SAVE SCHEDULES COMPLETE - Total Added: 47 ===
```

### Step 4: Verify Data in Sheet
1. Go to your Google Sheet
2. Click on the **Schedules** tab
3. Scroll right to see all data
4. You should see rows like:
```
| ScheduleID | ScheduleDate | Assignee | CustomerID | CustomerName | District | Grade | VisitOrder | Latitude | Longitude | CreatedAt | UpdatedAt |
|------------|--------------|----------|-----------|--------------|----------|-------|-----------|----------|-----------|-----------|-----------|
| uuid-1     | 2025-12-18   | Ali      | CUST-001  | Company A    | Riyadh   | A     | 1         | 24.77    | 46.57     | ...       | ...       |
```

## If It's Still Not Working

### Check 1: Schedule Generation
- Do you see the schedule displayed on screen after clicking generate?
- If NO: Check browser console for errors in schedule generation
- If YES: Proceed to Check 2

### Check 2: Browser Console
- Press F12 and go to **Console** tab
- Generate a schedule
- Do you see `Auto-saving schedules to Google Sheets...` message?
- If NO: Check VisitScheduler.js was updated correctly
- If YES: Check browser console for error messages

### Check 3: Apps Script Logs
1. Open Google Apps Script (Extensions → Apps Script)
2. Go to **View** → **Logs**
3. Do you see `=== SAVE SCHEDULES START ===`?
- If NO: Schedule data didn't reach the backend
  - Check browser console for fetch errors
  - Verify API URL is correct
- If YES: Check if it shows `Got schedulesData from POST body`
  - If showing POST body error: Data format issue
  - If showing duplicate messages: Data already exists

### Check 4: Sheet Creation
1. Go to your Google Sheet
2. Look for a **Schedules** tab
- If NOT FOUND: Sheet hasn't been created yet
  - Try deleting any existing Schedules sheet
  - Generate a schedule again
  - Should auto-create the sheet
- If FOUND: Check data was added
  - Scroll to see rows
  - Check CreatedAt timestamp

## Debug Mode: Add a Test Function

If you want to manually test, add this to VisitScheduler.js temporarily:

```javascript
// Add this button to test schedule saving
<button onClick={async () => {
  try {
    console.log('Testing saveSchedules...');
    const testData = [{
      scheduleDate: new Date().toISOString().split('T')[0],
      assignee: 'Test User',
      customerId: 'TEST-001',
      customerName: 'Test Company',
      district: 'Test District',
      grade: 'A',
      visitOrder: '1',
      latitude: '24.77',
      longitude: '46.57'
    }];
    const result = await saveSchedules(testData);
    console.log('Test result:', result);
    alert('Check console logs for details');
  } catch (err) {
    console.error('Test failed:', err);
    alert('Test failed: ' + err.message);
  }
}} className="btn btn-primary">
  🧪 Test Save
</button>
```

## Expected Behavior

### ✅ Success
- User generates schedule
- Browser shows: `✅ Schedule generated and saved! (47 visits saved to Schedules sheet)`
- Google Apps Script logs show all rows added
- Data appears in Schedules sheet after refresh

### ⚠️ Partial Success (duplicate prevention)
- User generates same schedule twice
- Browser shows: `✅ Schedule generated and saved! (0 visits saved to Schedules sheet)`
- This is EXPECTED - duplicates are being prevented
- Check Google Apps Script logs for: `DUPLICATE FOUND:`

### ❌ Failure
- Browser shows error message
- No logs in Google Apps Script
- Means: Data didn't reach backend
- Action: Check API URL and fetch request

## Common Messages

| Message | Meaning | Action |
|---------|---------|--------|
| `✅ Schedule generated and saved! (47 visits)` | Perfect! All data saved | Done ✓ |
| `✅ Schedule generated and saved! (0 visits)` | All were duplicates (OK) | Expected behavior |
| `⚠️ Schedule generated but failed to save:` | Some error in saving | Check error details |
| No message | Schedule didn't generate | Check customer selection |

## Data Flow Diagram

```
┌─────────────────────┐
│  Click "Generate"   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ generateWeeklySchedule()  │ ← 300+ ms (generates schedule)
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ optimizeScheduleByDistance() │ ← 50 ms (optimize routes)
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Display on screen   │
│ + Convert to array  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────────────────┐
│ saveSchedules(schedulesToSave)  │
│ - Validates data                │
│ - Formats for API              │
│ - Sends POST to Apps Script    │
└──────────┬──────────────────────┘
           │
           ▼
┌──────────────────────────────────────────┐
│ Google Apps Script Backend               │
│ - Receives POST body                     │
│ - Creates/verifies Schedules sheet       │
│ - Validates dates (no past dates)        │
│ - Checks for duplicates                  │
│ - Appends rows to sheet                  │
└──────────┬───────────────────────────────┘
           │
           ▼
┌─────────────────────┐
│ Return result       │
│ {                   │
│   success: true,    │
│   addedCount: 47    │
│ }                   │
└──────────┬──────────┘
           │
           ▼
┌──────────────────────────────────────────┐
│ Show success message to user             │
│ "✅ Schedule generated and saved! (47...)"│
└──────────────────────────────────────────┘
```

## Quick Checklist

- [ ] Generated a schedule (not blank)
- [ ] Checked browser console for save logs
- [ ] Checked Google Apps Script logs
- [ ] Verified Schedules sheet exists
- [ ] Saw data in Schedules sheet
- [ ] Success message shows count > 0

If all checkboxes are ✓, you're done! 🎉
