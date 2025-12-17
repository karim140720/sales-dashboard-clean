function parseDateFlexible(value) {
  if (!value) return null;

  if (Object.prototype.toString.call(value) === '[object Date]' && !isNaN(value)) {
    return value;
  }

  // Try dd/MM/yyyy
  var parts = value.split('/');
  if (parts.length === 3 && parts[0].length <= 2) {
    var day = parseInt(parts[0], 10);
    var month = parseInt(parts[1], 10) - 1;
    var year = parseInt(parts[2], 10);
    return new Date(year, month, day);
  }

  // Try yyyy-MM-dd
  parts = value.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    var year = parseInt(parts[0], 10);
    var month = parseInt(parts[1], 10) - 1;
    var day = parseInt(parts[2], 10);
    return new Date(year, month, day);
  }

  return null;
}
// Ensure Customer_Info column exists in Current Active Customers sheet
function ensureCustomerInfoColumn() {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Current Active Customers');
    if (!sheet) return;
    
    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    
    // Check if Customer_Info header exists (case-insensitive)
    var customerInfoColIndex = -1;
    for (var i = 0; i < headers.length; i++) {
      if ((headers[i] || '').toString().trim().toLowerCase() === 'customer_info') {
        customerInfoColIndex = i;
        break;
      }
    }
    
    // If not found, add it as a new column at the end
    if (customerInfoColIndex === -1) {
      var lastCol = sheet.getLastColumn() + 1;
      sheet.getRange(1, lastCol).setValue('Customer_Info');
    }
  } catch (err) {
    // Silent fail - don't block requests
  }
}

// ========== SCHEDULE MANAGEMENT FUNCTIONS ==========

// Ensure Schedules sheet exists with proper headers
function ensureSchedulesSheet() {
  try {
    Logger.log('ensureSchedulesSheet: Starting...');
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('Schedules');
    
    if (!sheet) {
      Logger.log('ensureSchedulesSheet: Schedules sheet not found, creating new one');
      // Create new sheet
      sheet = ss.insertSheet('Schedules');
      Logger.log('ensureSchedulesSheet: New sheet created');
      
      // Add headers
      var headers = [
        'ScheduleID',
        'ScheduleDate',
        'Assignee',
        'CustomerID',
        'CustomerName',
        'District',
        'Grade',
        'VisitOrder',
        'Latitude',
        'Longitude',
        'CreatedAt',
        'UpdatedAt'
      ];
      Logger.log('Adding headers to new sheet');
      sheet.appendRow(headers);
      Logger.log('Headers added successfully');
    } else {
      Logger.log('ensureSchedulesSheet: Schedules sheet already exists');
    }
    
    Logger.log('ensureSchedulesSheet: Returning sheet - ' + sheet.getName());
    return sheet;
  } catch (err) {
    Logger.log('Error ensuring Schedules sheet: ' + err.toString());
    Logger.log('Error stack: ' + err.stack);
    return null;
  }
}

function doGet(e) {
  // Ensure Customer_Info column exists before processing any request
  ensureCustomerInfoColumn();
  
  var action = e.parameter.action;
  var query = e.parameter.query;

  if (action === "login") {
    var email = e.parameter.email;
    var passwordHash = e.parameter.passwordHash;

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Users sheet not found" }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      var userEmail = data[i][0].trim().toLowerCase();
      if (userEmail === email.trim().toLowerCase()) {
        var storedHash = data[i][2]; // Password column = C
        var role = data[i][1];       // Role column = B

        if (!storedHash) {
          // User exists but has no password set
          return ContentService.createTextOutput(JSON.stringify({
            success: false,
            error: 'no_password_set',
            message: 'No password set for this user.'
          })).setMimeType(ContentService.MimeType.JSON);
        }

        if (storedHash === passwordHash) {
          return ContentService.createTextOutput(JSON.stringify({
            success: true,
            email: email,
            role: role,
            message: "Login successful"
          })).setMimeType(ContentService.MimeType.JSON);
        } else {
          return ContentService.createTextOutput(JSON.stringify({
            success: false,
            message: "Invalid password"
          })).setMimeType(ContentService.MimeType.JSON);
        }
      }
    }

    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: "User not found"
    })).setMimeType(ContentService.MimeType.JSON);
  }
  if (action === 'addSalesOnline') {
      var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Forms');
      if (!sheet) {
        return ContentService.createTextOutput(
          JSON.stringify({ success: false, message: 'Forms sheet not found' })
        ).setMimeType(ContentService.MimeType.JSON);
      }
      var orderId = e.parameter.orderId || '';
      var salesOnlineBy = e.parameter.salesOnlineBy || '';
      if (!orderId || !salesOnlineBy) {
        return ContentService.createTextOutput(
          JSON.stringify({ success: false, message: 'Missing orderId or salesOnlineBy' })
        ).setMimeType(ContentService.MimeType.JSON);
      }
      var data = sheet.getDataRange().getValues();
      var headers = data[0];
      var orderIdCol = headers.indexOf('Order ID') + 1;
      var salesOnlineCol = headers.indexOf('Sales Online') + 1;
      var salesOnlineByCol = headers.indexOf('Sales Online By') + 1;
      if (orderIdCol === 0 || salesOnlineCol === 0 || salesOnlineByCol === 0) {
        return ContentService.createTextOutput(
          JSON.stringify({ success: false, message: 'Required columns not found' })
        ).setMimeType(ContentService.MimeType.JSON);
      }
      var found = false;
      for (var i = 1; i < data.length; i++) {
        if ((data[i][orderIdCol - 1] + '') === orderId) {
          sheet.getRange(i + 1, salesOnlineCol).setValue('Sales');
          sheet.getRange(i + 1, salesOnlineByCol).setValue(salesOnlineBy);
          found = true;
          break;
        }
      }
      if (!found) {
        return ContentService.createTextOutput(
          JSON.stringify({ success: false, message: 'Order ID not found' })
        ).setMimeType(ContentService.MimeType.JSON);
      }
      return ContentService.createTextOutput(
        JSON.stringify({ success: true, message: "Order updated" })
      ).setMimeType(ContentService.MimeType.JSON);
  }
  if (action === "checkEmail") {
    var email = e.parameter.email;
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      var userEmail = data[i][0].trim().toLowerCase();
      if (userEmail === email.trim().toLowerCase()) {
        var storedHash = data[i][2];
        return ContentService.createTextOutput(JSON.stringify({
          success: true,
          exists: true,
          firstTime: !storedHash
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      exists: false
    })).setMimeType(ContentService.MimeType.JSON);
  }

  if (action === "setPassword") {
    var email = e.parameter.email;
    var passwordHash = e.parameter.passwordHash;
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      var userEmail = data[i][0].trim().toLowerCase();
      if (userEmail === email.trim().toLowerCase()) {
        var storedHash = data[i][2];
        if (storedHash) {
          return ContentService.createTextOutput(JSON.stringify({
            success: false,
            message: "Password already set"
          })).setMimeType(ContentService.MimeType.JSON);
        }
        sheet.getRange(i + 1, 3).setValue(passwordHash);
        return ContentService.createTextOutput(JSON.stringify({
          success: true,
          message: "Password set successfully"
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: "User not found"
    })).setMimeType(ContentService.MimeType.JSON);
  }

  if (action === "get") {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Current Active Customers');
    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] == query || data[i][3] == query) {
        return ContentService.createTextOutput(JSON.stringify({
          success: true,
          customer: {
            id: data[i][0],
            name: data[i][1],
            number: data[i][3],
            salesRep: data[i][7],
            target: data[i][8]
          }
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Customer not found" }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  if (action === "editUser") {
  var email = e.parameter.email;
  var role = e.parameter.role;

  if (!email || !role) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Missing email or role" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][0].trim().toLowerCase() === email.trim().toLowerCase()) {
      sheet.getRange(i + 1, 2).setValue(role); // Update Role column (B)
      return ContentService.createTextOutput(JSON.stringify({ success: true }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  }
  return ContentService.createTextOutput(JSON.stringify({ success: false, message: "User not found" }))
    .setMimeType(ContentService.MimeType.JSON);
}

if (action === "deleteUser") {
  var email = e.parameter.email;

  if (!email) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Missing email" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][0].trim().toLowerCase() === email.trim().toLowerCase()) {
      sheet.deleteRow(i + 1);
      return ContentService.createTextOutput(JSON.stringify({ success: true }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  }
  return ContentService.createTextOutput(JSON.stringify({ success: false, message: "User not found" }))
    .setMimeType(ContentService.MimeType.JSON);
}

// Target Management Functions
if (action === "fetchTargets") {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Targets');
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Targets sheet not found" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  
  // Find column indices dynamically
  var emailCol = headers.indexOf('email');
  var targetVisitsCol = headers.indexOf('target_visits');
  var targetCallsCol = headers.indexOf('target_calls');
  var targetReachabilityCol = headers.indexOf('target_reachability');
  var targetGmvCol = headers.indexOf('target_gmv');
  var workingDaysCol = headers.indexOf('working_days');
  var userRoleCol = headers.indexOf('user_role');
  var userCol = headers.indexOf('user');
  var extensionICCol = headers.indexOf('Extension-IC');
  var targetQuotationsCol = headers.indexOf('target_quotations');
  
  var targets = [];
  for (var i = 1; i < data.length; i++) {
    var target = {
      email: emailCol >= 0 ? data[i][emailCol] : '',
      target_visits: targetVisitsCol >= 0 ? (data[i][targetVisitsCol] || 0) : 0,
      target_calls: targetCallsCol >= 0 ? (data[i][targetCallsCol] || 0) : 0,
      target_reachability: targetReachabilityCol >= 0 ? (data[i][targetReachabilityCol] || 0) : 0,
      target_gmv: targetGmvCol >= 0 ? (data[i][targetGmvCol] || 0) : 0,
      working_days: workingDaysCol >= 0 ? (data[i][workingDaysCol] || 22) : 22,
      user_role: userRoleCol >= 0 ? data[i][userRoleCol] : '',
      user: userCol >= 0 ? data[i][userCol] : '',
      target_quotations: targetQuotationsCol >= 0 ? (data[i][targetQuotationsCol] || 0) : 0
    };
    
    // Add Extension-IC if column exists
    if (extensionICCol >= 0) {
      target['Extension-IC'] = data[i][extensionICCol];
    }
    
    targets.push(target);
  }

  return ContentService.createTextOutput(JSON.stringify({ success: true, targets: targets }))
    .setMimeType(ContentService.MimeType.JSON);
}
if (action === "getKpiTargets") {
  var userRole = e.parameter.user_role;
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Targets');
  
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Targets sheet not found" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  
  var emailCol = headers.indexOf('email');
  var userCol = headers.indexOf('user');
  var userRoleCol = headers.indexOf('user_role');
  var targetVisitsCol = headers.indexOf('target_visits');
  var targetCallsCol = headers.indexOf('target_calls');
  var targetQuotationsCol = headers.indexOf('target_quotations');
  var targetGmvCol = headers.indexOf('target_gmv');
  var workingDaysCol = headers.indexOf('working_days');
  
  var kpiTargets = [];
  var foundTargets = false;
  
  // First, try to find by user_role
  if (userRoleCol >= 0) {
    for (var i = 1; i < data.length; i++) {
      var rowRole = data[i][userRoleCol];
      if (rowRole && rowRole.toString().toLowerCase() === userRole.toLowerCase()) {
        foundTargets = true;
        var targetVisits = targetVisitsCol >= 0 ? (parseFloat(data[i][targetVisitsCol]) || 0) : 0;
        var targetCalls = targetCallsCol >= 0 ? (parseFloat(data[i][targetCallsCol]) || 0) : 0;
        var targetQuotations = targetQuotationsCol >= 0 ? (parseFloat(data[i][targetQuotationsCol]) || 0) : 0;
        var workingDays = workingDaysCol >= 0 ? (parseInt(data[i][workingDaysCol]) || 22) : 22;
        
        var dailyTargetVisits = workingDays > 0 ? (targetVisits / workingDays) : 0;
        var dailyTargetCalls = workingDays > 0 ? (targetCalls / workingDays) : 0;
        var dailyTargetQuotations = workingDays > 0 ? (targetQuotations / workingDays) : 0;
        
        if (dailyTargetVisits > 0) {
          kpiTargets.push({ kpi_type: 'VISITS', user_role: userRole, daily_target: dailyTargetVisits, monthly_target: targetVisits, is_active: true });
        }
        if (dailyTargetCalls > 0) {
          kpiTargets.push({ kpi_type: 'CALLS', user_role: userRole, daily_target: dailyTargetCalls, monthly_target: targetCalls, is_active: true });
        }
        if (dailyTargetQuotations > 0) {
          kpiTargets.push({ kpi_type: 'QUOTATIONS', user_role: userRole, daily_target: dailyTargetQuotations, monthly_target: targetQuotations, is_active: true });
        }
        
        break;
      }
    }
  }
  
  // If nothing found by role, try to find by first row with any targets set
  if (!foundTargets && data.length > 1) {
    var firstRowWithTargets = null;
    for (var j = 1; j < data.length; j++) {
      var targetVisits = targetVisitsCol >= 0 ? (parseFloat(data[j][targetVisitsCol]) || 0) : 0;
      var targetCalls = targetCallsCol >= 0 ? (parseFloat(data[j][targetCallsCol]) || 0) : 0;
      var targetQuotations = targetQuotationsCol >= 0 ? (parseFloat(data[j][targetQuotationsCol]) || 0) : 0;
      
      if (targetVisits > 0 || targetCalls > 0 || targetQuotations > 0) {
        firstRowWithTargets = j;
        break;
      }
    }
    
    if (firstRowWithTargets !== null) {
      var i = firstRowWithTargets;
      var targetVisits = targetVisitsCol >= 0 ? (parseFloat(data[i][targetVisitsCol]) || 0) : 0;
      var targetCalls = targetCallsCol >= 0 ? (parseFloat(data[i][targetCallsCol]) || 0) : 0;
      var targetQuotations = targetQuotationsCol >= 0 ? (parseFloat(data[i][targetQuotationsCol]) || 0) : 0;
      var workingDays = workingDaysCol >= 0 ? (parseInt(data[i][workingDaysCol]) || 22) : 22;
      
      var dailyTargetVisits = workingDays > 0 ? (targetVisits / workingDays) : 0;
      var dailyTargetCalls = workingDays > 0 ? (targetCalls / workingDays) : 0;
      var dailyTargetQuotations = workingDays > 0 ? (targetQuotations / workingDays) : 0;
      
      if (dailyTargetVisits > 0) {
        kpiTargets.push({ kpi_type: 'VISITS', user_role: userRole, daily_target: dailyTargetVisits, monthly_target: targetVisits, is_active: true });
      }
      if (dailyTargetCalls > 0) {
        kpiTargets.push({ kpi_type: 'CALLS', user_role: userRole, daily_target: dailyTargetCalls, monthly_target: targetCalls, is_active: true });
      }
      if (dailyTargetQuotations > 0) {
        kpiTargets.push({ kpi_type: 'QUOTATIONS', user_role: userRole, daily_target: dailyTargetQuotations, monthly_target: targetQuotations, is_active: true });
      }
    }
  }
  
  return ContentService.createTextOutput(JSON.stringify(kpiTargets))
    .setMimeType(ContentService.MimeType.JSON);
}

if (action === "getKpiTargets_OLD") {
  // OLD VERSION - keeping for reference
  var userRole = e.parameter.user_role;
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Targets');
  
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Targets sheet not found" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  
  var emailCol = headers.indexOf('email');
  var userRoleCol = headers.indexOf('user_role');
  var targetVisitsCol = headers.indexOf('target_visits');
  var targetCallsCol = headers.indexOf('target_calls');
  var targetQuotationsCol = headers.indexOf('target_quotations');
  var targetGmvCol = headers.indexOf('target_gmv');
  var workingDaysCol = headers.indexOf('working_days');
  
  var kpiTargets = [];
  
  // Find targets for this role
  for (var i = 1; i < data.length; i++) {
    var rowRole = userRoleCol >= 0 ? data[i][userRoleCol] : '';
    
    if (rowRole === userRole) {
      var targetVisits = targetVisitsCol >= 0 ? (parseFloat(data[i][targetVisitsCol]) || 0) : 0;
      var targetCalls = targetCallsCol >= 0 ? (parseFloat(data[i][targetCallsCol]) || 0) : 0;
      var targetQuotations = targetQuotationsCol >= 0 ? (parseFloat(data[i][targetQuotationsCol]) || 0) : 0;
      var targetGmv = targetGmvCol >= 0 ? (parseFloat(data[i][targetGmvCol]) || 0) : 0;
      var workingDays = workingDaysCol >= 0 ? (parseInt(data[i][workingDaysCol]) || 22) : 22;
      
      // Convert monthly targets to daily targets
      var dailyTargetVisits = workingDays > 0 ? (targetVisits / workingDays) : 0;
      var dailyTargetCalls = workingDays > 0 ? (targetCalls / workingDays) : 0;
      var dailyTargetQuotations = workingDays > 0 ? (targetQuotations / workingDays) : 0;
      
      // Add KPI targets for this role (only Visits, Calls, Quotations)
      if (dailyTargetVisits > 0) {
        kpiTargets.push({
          kpi_type: 'VISITS',
          user_role: userRole,
          daily_target: dailyTargetVisits,
          monthly_target: targetVisits,
          is_active: true
        });
      }
      
      if (dailyTargetCalls > 0) {
        kpiTargets.push({
          kpi_type: 'CALLS',
          user_role: userRole,
          daily_target: dailyTargetCalls,
          monthly_target: targetCalls,
          is_active: true
        });
      }
      
      if (dailyTargetQuotations > 0) {
        kpiTargets.push({
          kpi_type: 'QUOTATIONS',
          user_role: userRole,
          daily_target: dailyTargetQuotations,
          monthly_target: targetQuotations,
          is_active: true
        });
      }
      
      // GMV is NOT included in blocking logic - only tracking
      
      break; // Found the target for this role
    }
  }

  return ContentService.createTextOutput(JSON.stringify(kpiTargets))
    .setMimeType(ContentService.MimeType.JSON);
}
if (action === "addTarget") {
  var email = e.parameter.email;
  var target_visits = e.parameter.target_visits || 0;
  var target_calls = e.parameter.target_calls || 0;
  var target_reachability = e.parameter.target_reachability || 0;
  var target_gmv = e.parameter.target_gmv || 0;
  var working_days = e.parameter.working_days || 22;

  if (!email || !user) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Email and user role are required" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Targets');
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Targets sheet not found" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  // Check if target already exists for this user
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][3].trim().toLowerCase() === email.trim().toLowerCase()) {
      return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Target already exists for this user" }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  }

  sheet.appendRow([user_name, auth, login_user_id, email, assignee, user, target_visits, target_calls, target_reachability, target_gmv, working_days]);
  return ContentService.createTextOutput(JSON.stringify({ success: true }))
    .setMimeType(ContentService.MimeType.JSON);
}

if (action === "updateTarget") {
  var email = e.parameter.email;
  var target_visits = e.parameter.target_visits || 0;
  var target_calls = e.parameter.target_calls || 0;
  var target_reachability = e.parameter.target_reachability || 0;
  var target_gmv = e.parameter.target_gmv || 0;
  var working_days = e.parameter.working_days || 22;

  if (!email) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Email is required" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Targets');
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Targets sheet not found" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][3].trim().toLowerCase() === email.trim().toLowerCase()) {
      sheet.getRange(i + 1, 1, 1, 11).setValues([[email, target_visits, target_calls, target_reachability, target_gmv, working_days]]);
      return ContentService.createTextOutput(JSON.stringify({ success: true }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  }

  return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Target not found" }))
    .setMimeType(ContentService.MimeType.JSON);
}

if (action === "deleteTarget") {
  var userEmail = e.parameter.userEmail;

  if (!userEmail) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "User email is required" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Targets');
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Targets sheet not found" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][3].trim().toLowerCase() === userEmail.trim().toLowerCase()) {
      sheet.deleteRow(i + 1);
      return ContentService.createTextOutput(JSON.stringify({ success: true }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  }

  return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Target not found" }))
    .setMimeType(ContentService.MimeType.JSON);
}

// Modal Field Management Functions
if (action === "fetchModalFields") {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('ModalFields');
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "ModalFields sheet not found" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var data = sheet.getDataRange().getValues();
  var fields = [];
  for (var i = 1; i < data.length; i++) {
    fields.push({
      id: data[i][0],
      modal_id: data[i][1],
      field_name: data[i][2],
      field_label: data[i][3],
      field_type: data[i][4],
      field_options: data[i][5] ? data[i][5].split('|') : [],
      is_required: data[i][6] === 'TRUE' || data[i][6] === true,
      is_readonly: data[i][7] === 'TRUE' || data[i][7] === true,
      placeholder: data[i][8] || '',
      validation: data[i][9] || '',
      order: data[i][10] || i,
      role_restriction: data[i][11] || ''
    });
  }

  return ContentService.createTextOutput(JSON.stringify({ success: true, fields: fields }))
    .setMimeType(ContentService.MimeType.JSON);
}

if (action === "addModalField") {
  var modal_id = e.parameter.modal_id;
  var field_name = e.parameter.field_name;
  var field_label = e.parameter.field_label;
  var field_type = e.parameter.field_type;
  var field_options = e.parameter.field_options || '';
  var is_required = e.parameter.is_required === 'true';
  var is_readonly = e.parameter.is_readonly === 'true';
  var placeholder = e.parameter.placeholder || '';
  var validation = e.parameter.validation || '';
  var order = e.parameter.order || 0;
  var role_restriction = e.parameter.role_restriction || '';

  if (!modal_id || !field_name || !field_label || !field_type) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Modal ID, field name, label and type are required" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('ModalFields');
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "ModalFields sheet not found" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var id = Utilities.getUuid();
  sheet.appendRow([id, modal_id, field_name, field_label, field_type, field_options, is_required, is_readonly, placeholder, validation, order, role_restriction]);
  return ContentService.createTextOutput(JSON.stringify({ success: true, id: id }))
    .setMimeType(ContentService.MimeType.JSON);
}

if (action === "updateModalField") {
  var id = e.parameter.id;
  var modal_id = e.parameter.modal_id;
  var field_name = e.parameter.field_name;
  var field_label = e.parameter.field_label;
  var field_type = e.parameter.field_type;
  var field_options = e.parameter.field_options || '';
  var is_required = e.parameter.is_required === 'true';
  var is_readonly = e.parameter.is_readonly === 'true';
  var placeholder = e.parameter.placeholder || '';
  var validation = e.parameter.validation || '';
  var order = e.parameter.order || 0;
  var role_restriction = e.parameter.role_restriction || '';

  if (!id || !modal_id || !field_name || !field_label || !field_type) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "ID, modal ID, field name, label and type are required" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('ModalFields');
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "ModalFields sheet not found" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][0] === id) {
      sheet.getRange(i + 1, 1, 1, 12).setValues([[id, modal_id, field_name, field_label, field_type, field_options, is_required, is_readonly, placeholder, validation, order, role_restriction]]);
      return ContentService.createTextOutput(JSON.stringify({ success: true }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  }

  return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Field not found" }))
    .setMimeType(ContentService.MimeType.JSON);
}

if (action === "deleteModalField") {
  var fieldId = e.parameter.fieldId;

  if (!fieldId) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Field ID is required" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('ModalFields');
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "ModalFields sheet not found" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][0] === fieldId) {
      sheet.deleteRow(i + 1);
      return ContentService.createTextOutput(JSON.stringify({ success: true }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  }

  return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Field not found" }))
    .setMimeType(ContentService.MimeType.JSON);
}

if (action === "addQuotationAudit") {
  var date = e.parameter.date || new Date().toISOString();
  var user = e.parameter.user || '';
  var userEmail = e.parameter.userEmail || '';
  var actionName = e.parameter.actionName || 'Generated Quotation';
  var customer = e.parameter.customer || '';
  var phone = e.parameter.phone || '';
  var pdfName = e.parameter.pdfName || '';
  var pdfUrl = e.parameter.pdfUrl || '';
  var details = e.parameter.details || '';

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('QuotationsAudit');
  if (!sheet) {
    sheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet('QuotationsAudit');
    sheet.appendRow(['Date', 'User', 'Action', 'Customer', 'Phone', 'PDF', 'Details']);
  }
  // Append row with a placeholder for PDF
  var row = [date, userEmail || user, actionName, customer, phone, '', details];
  sheet.appendRow(row);

  // Set the formula in the PDF cell (column 6, F)
  var lastRow = sheet.getLastRow();
  var formula = '=HYPERLINK("' + pdfUrl + '", "' + pdfName + '")';
  sheet.getRange(lastRow, 6).setFormula(formula);

  return ContentService.createTextOutput(JSON.stringify({ success: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
 // Helper functions for photo search
function findPhotoByExactTime(folder, searchTimestamp, toleranceMinutes) {
  var toleranceMs = toleranceMinutes * 60 * 1000;
  var files = folder.getFiles();
  var fileCount = 0;
  var matchingFiles = [];
  
  while (files.hasNext()) {
    var file = files.next();
    var fileName = file.getName();
    fileCount++;
    
    if (fileName.includes('visit_photo_')) {
      var timestampMatch = fileName.match(/visit_photo_(\d+)\.jpg/);
      if (timestampMatch) {
        var fileTimestamp = parseInt(timestampMatch[1]);
        var timeDiff = Math.abs(searchTimestamp - fileTimestamp);
        
        ('Found photo file:', fileName, 'timestamp:', fileTimestamp, 'timeDiff:', timeDiff, 'tolerance:', toleranceMs);
        matchingFiles.push({
          fileName: fileName,
          fileTimestamp: fileTimestamp,
          timeDiff: timeDiff
        });
        
        if (timeDiff <= toleranceMs) {
          file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
          return ContentService.createTextOutput(JSON.stringify({
            success: true,
            photoUrl: file.getUrl(),
            fileName: fileName,
            strategy: "exact_time"
          })).setMimeType(ContentService.MimeType.JSON);
        }
      }
    }
  }
  
  ('Total files checked:', fileCount);
  ('Matching files found:', matchingFiles.length);
  if (matchingFiles.length > 0) {
    ('Closest match:', matchingFiles[0]);
  }
  
  return null;
}

function findPhotoByDateTime(folder, searchDate, searchHour, searchMinute, toleranceMinutes) {
  var files = folder.getFiles();
  while (files.hasNext()) {
    var file = files.next();
    var fileName = file.getName();
    
    if (fileName.includes('visit_photo_')) {
      var timestampMatch = fileName.match(/visit_photo_(\d+)\.jpg/);
      if (timestampMatch) {
        var fileTimestamp = parseInt(timestampMatch[1]);
        var fileDate = new Date(fileTimestamp);
        var fileDateStr = Utilities.formatDate(fileDate, Session.getScriptTimeZone(), 'dd/MM/yyyy');
        var fileHour = fileDate.getHours();
        var fileMinute = fileDate.getMinutes();
        
        if (fileDateStr === searchDate) {
          var timeDiff = Math.abs((searchHour * 60 + searchMinute) - (fileHour * 60 + fileMinute));
          if (timeDiff <= toleranceMinutes) {
            file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
            return ContentService.createTextOutput(JSON.stringify({
              success: true,
              photoUrl: file.getUrl(),
              fileName: fileName,
              strategy: "date_time"
            })).setMimeType(ContentService.MimeType.JSON);
          }
        }
      }
    }
  }
  return null;
}

function findPhotoByDate(folder, searchDate) {
  var files = folder.getFiles();
  while (files.hasNext()) {
    var file = files.next();
    var fileName = file.getName();
    
    if (fileName.includes('visit_photo_')) {
      var timestampMatch = fileName.match(/visit_photo_(\d+)\.jpg/);
      if (timestampMatch) {
        var fileTimestamp = parseInt(timestampMatch[1]);
        var fileDate = new Date(fileTimestamp);
        var fileDateStr = Utilities.formatDate(fileDate, Session.getScriptTimeZone(), 'dd/MM/yyyy');
        
        if (fileDateStr === searchDate) {
          file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
          return ContentService.createTextOutput(JSON.stringify({
            success: true,
            photoUrl: file.getUrl(),
            fileName: fileName,
            strategy: "date_only"
          })).setMimeType(ContentService.MimeType.JSON);
        }
      }
    }
  }
  return null;
}

function findRecentPhoto(folder, searchTimestamp) {
  var oneDayMs = 24 * 60 * 60 * 1000;
  var files = folder.getFiles();
  var closestFile = null;
  var closestTimeDiff = Infinity;
  
  while (files.hasNext()) {
    var file = files.next();
    var fileName = file.getName();
    
    if (fileName.includes('visit_photo_')) {
      var timestampMatch = fileName.match(/visit_photo_(\d+)\.jpg/);
      if (timestampMatch) {
        var fileTimestamp = parseInt(timestampMatch[1]);
        var timeDiff = Math.abs(searchTimestamp - fileTimestamp);
        
        if (timeDiff <= oneDayMs && timeDiff < closestTimeDiff) {
          closestTimeDiff = timeDiff;
          closestFile = file;
        }
      }
    }
  }
  
  if (closestFile) {
    closestFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      photoUrl: closestFile.getUrl(),
      fileName: closestFile.getName(),
      strategy: "recent"
    })).setMimeType(ContentService.MimeType.JSON);
  }
  
  return null;
}

function findPhotoByPattern(folder, searchTimestamp) {
  var files = folder.getFiles();
  var closestFile = null;
  var closestTimeDiff = Infinity;
  
  while (files.hasNext()) {
    var file = files.next();
    var fileName = file.getName();
    
    if (fileName.includes('visit_photo_')) {
      var timestampMatch = fileName.match(/visit_photo_(\d+)\.jpg/);
      if (timestampMatch) {
        var fileTimestamp = parseInt(timestampMatch[1]);
        var timeDiff = Math.abs(searchTimestamp - fileTimestamp);
        
        if (timeDiff < closestTimeDiff) {
          closestTimeDiff = timeDiff;
          closestFile = file;
        }
      }
    }
  }
  
  if (closestFile) {
    closestFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      photoUrl: closestFile.getUrl(),
      fileName: closestFile.getName(),
      strategy: "pattern_match"
    })).setMimeType(ContentService.MimeType.JSON);
  }
  
  return null;
}

if (action === "addUser") {
  var email = e.parameter.email;
  var role = e.parameter.role;

  if (!email || !role) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Missing email or role" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Users sheet not found" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][0].trim().toLowerCase() === email.trim().toLowerCase()) {
      return ContentService.createTextOutput(JSON.stringify({ success: false, message: "User already exists" }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  }

  sheet.appendRow([email, role, ""]); // Leave password blank
  return ContentService.createTextOutput(JSON.stringify({ success: true }))
    .setMimeType(ContentService.MimeType.JSON);
}

if (action === "fetchUsers") {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Users sheet not found" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var data = sheet.getDataRange().getValues();
  var users = [];
  for (var i = 1; i < data.length; i++) {
    users.push({
      username: data[i][0], // Column A (email)
      role: data[i][1], // Column B (role)
      forceLogout: data[i][3], // Column D (index 3)
      name: data[i][4] || '' // Column E (index 4) - name
    });
  }

  return ContentService.createTextOutput(JSON.stringify({ success: true, users: users }))
    .setMimeType(ContentService.MimeType.JSON);
 }
  if (action === "logoutUser") {
    var email = e.parameter.email;
    if (!email) {
      return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Missing email" }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    // You can implement a logout mechanism here, e.g., by setting a 'forceLogout' flag in the Users sheet
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (data[i][0].trim().toLowerCase() === email.trim().toLowerCase()) {
        // Set a forceLogout flag in column D (or next available column)
        sheet.getRange(i + 1, 4).setValue('forceLogout');
        return ContentService.createTextOutput(JSON.stringify({ success: true, message: "User will be logged out." }))
          .setMimeType(ContentService.MimeType.JSON);
      }
    }
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "User not found" }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  if (action === "clearForceLogout") {
  var email = e.parameter.email;
  if (!email) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Missing email" }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][0].trim().toLowerCase() === email.trim().toLowerCase()) {
      sheet.getRange(i + 1, 4).setValue(''); // Clear forceLogout flag in column D
      return ContentService.createTextOutput(JSON.stringify({ success: true }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  }
  return ContentService.createTextOutput(JSON.stringify({ success: false, message: "User not found" }))
    .setMimeType(ContentService.MimeType.JSON);
  }
  if (action === "updateUser") {
  var oldEmail = e.parameter.oldEmail;
  var newEmail = e.parameter.newEmail;
  var role = e.parameter.role;

  if (!oldEmail || !newEmail || !role) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Missing parameters" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][0].trim().toLowerCase() === oldEmail.trim().toLowerCase()) {
      sheet.getRange(i + 1, 1).setValue(newEmail); // Update Email column (A)
      sheet.getRange(i + 1, 2).setValue(role);     // Update Role column (B)
      return ContentService.createTextOutput(JSON.stringify({ success: true }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  }
  return ContentService.createTextOutput(JSON.stringify({ success: false, message: "User not found" }))
    .setMimeType(ContentService.MimeType.JSON);
 }

  if (action === "update") {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Current Active Customers');
    var data = sheet.getDataRange().getValues();
    var headers = data[0] || [];
    var salesRep = e.parameter.salesRep;
    var target = e.parameter.target;
    var classType = e.parameter.classType;
    var customerInfo = e.parameter.customerInfo;
    var appendCustomerInfo = e.parameter.appendCustomerInfo === '1' || e.parameter.appendCustomerInfo === 'true';
    var username = e.parameter.username || '';
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] == query || data[i][3] == query) {
        if (salesRep) sheet.getRange(i + 1, 8).setValue(salesRep);
        if (target) sheet.getRange(i + 1, 9).setValue(target);
        if (classType) {
          // Ensure header exists in column O (15)
          var headers = sheet.getDataRange().getValues()[0] || [];
          if (!headers[14] || headers[14].toString().trim() === '') {
            sheet.getRange(1, 15).setValue('Class_type');
          }
          sheet.getRange(i + 1, 15).setValue(classType);
        }
        if (customerInfo) {
          // Ensure header exists in column P (16): 'Customer_Info'
          var headers = sheet.getDataRange().getValues()[0] || [];
          if (!headers[15] || headers[15].toString().trim() === '') {
            sheet.getRange(1, 16).setValue('Customer_Info');
            headers[15] = 'Customer_Info';
          }

          // Append or overwrite Customer_Info
          var existingVal = sheet.getRange(i + 1, 16).getValue() || '';
          var newVal = customerInfo;
          if (appendCustomerInfo && existingVal && existingVal.toString().trim() !== '') {
            var nowStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
            newVal = existingVal + '\n' + '[' + nowStr + (username ? ' by ' + username : '') + '] ' + customerInfo;
          }
          sheet.getRange(i + 1, 16).setValue(newVal);
        }
        // Generic writer: update any provided field that matches a header (case-insensitive)
        var reserved = ['action','query','salesRep','target','classType','customerInfo','appendCustomerInfo','username'];
        for (var key in e.parameter) {
          if (!e.parameter.hasOwnProperty(key)) continue;
          if (reserved.indexOf(key) >= 0) continue;
          var val = e.parameter[key];
          if (val === undefined || val === null) continue;
          // find header index (case-insensitive match)
          var lowerKey = key.trim().toLowerCase();
          var idx = -1;
          for (var h = 0; h < headers.length; h++) {
            if ((headers[h] || '').toString().trim().toLowerCase() === lowerKey) { idx = h; break; }
          }
          if (idx >= 0) {
            try {
              sheet.getRange(i + 1, idx + 1).setValue(val);
            } catch (err) {
              // ignore set errors for unwriteable cells
            }
          }
        }
        return ContentService.createTextOutput(JSON.stringify({ success: true }))
          .setMimeType(ContentService.MimeType.JSON);
      }
    }
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Customer not found" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  if (action === "visit") {
    var sheetName = e.parameter.sheet || 'Visits';
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Visits sheet not found" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var timestamp = e.parameter.timestamp;
    var assignee = e.parameter.Assignee;
    var customer = (e.parameter.Customer || '').trim();
    var phone = e.parameter['Phone Number'];
    var notes = e.parameter.Notes;
    var location = e.parameter['Customer Location'];
    var visitSuccessStatus = e.parameter.VisitSuccessStatus || '';
    var visitResult = e.parameter.VisitResult || '';
    var nextAction = e.parameter.NextAction || '';
    var locationstamp = e.parameter.locationstamp;
    var photoId = e.parameter.photo_id || '';
    // Server-side rule: If there are today's targets in "Today's Target" sheet for the date,
    // only allow visits for customers present in that set. (Enforces app rule server-side.)
    try {
      var ttSheet = spreadsheet.getSheetByName("Today's Target");
      if (ttSheet && ttSheet.getLastRow() > 1) {
        var ttData = ttSheet.getDataRange().getValues();
        var allowed = false;
        var todayStr = Utilities.formatDate(new Date(timestamp), Session.getScriptTimeZone(), 'yyyy-MM-dd');
        for (var r = 1; r < ttData.length; r++) {
          var rowDate = ttData[r][0];
          var rowCustomerId = ttData[r][2] || '';
          var rowCustomerName = ttData[r][3] || '';

          var rowDateStr = rowDate instanceof Date ? Utilities.formatDate(rowDate, Session.getScriptTimeZone(), 'yyyy-MM-dd') : String(rowDate);
          if (rowDateStr === todayStr && (String(rowCustomerId).toString().trim() === customer || (String(rowCustomerName || '').toLowerCase().trim() === (customer || '').toLowerCase().trim()))) {
            allowed = true;
            break;
          }
        }

        if (!allowed) {
          return ContentService.createTextOutput(JSON.stringify({ success: false, message: "This customer is not in today's assigned targets." })).setMimeType(ContentService.MimeType.JSON);
        }
      }
    } catch (enf) {
      // If anything fails here, fall back to normal behavior rather than blocking visits.
      // Log silently
    }

    // تحقق من التكرار: نفس الاسم في نفس اليوم
    var data = sheet.getDataRange().getValues();
    var todayStr = Utilities.formatDate(new Date(timestamp), Session.getScriptTimeZone(), 'yyyy-MM-dd');
    for (var i = 1; i < data.length; i++) {
      var rowDate = data[i][0];
      var rowCustomer = (data[i][2] || '').toString().trim();
      var rowDateStr = '';
      if (rowDate instanceof Date) {
        rowDateStr = Utilities.formatDate(rowDate, Session.getScriptTimeZone(), 'yyyy-MM-dd');
      } else if (typeof rowDate === 'string' && rowDate.length > 0) {
        var parsed = parseDateFlexible(rowDate);
        if (parsed) rowDateStr = Utilities.formatDate(parsed, Session.getScriptTimeZone(), 'yyyy-MM-dd');
      }
      if (rowDateStr === todayStr && rowCustomer === customer) {
        return ContentService.createTextOutput(JSON.stringify({ success: false, message: "تم تسجيل زيارة لهذا العميل اليوم بالفعل." }))
          .setMimeType(ContentService.MimeType.JSON);
      }
    }

    sheet.appendRow([
      new Date(timestamp),
      assignee,
      customer,
      phone,
      notes,
      location,
      visitSuccessStatus,
      visitResult,
      nextAction,
      locationstamp || '',
      photoId || '' // Column K - photo_id
    ]);

    return ContentService.createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  if (action === "updatePhotoId") {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Visits');
    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Visits sheet not found" }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    var visitId = e.parameter.visitId; // Row number or unique identifier
    var photoId = e.parameter.photoId; // Google Drive file ID
    
    if (!visitId || !photoId) {
      return ContentService.createTextOutput(JSON.stringify({ success: false, message: "visitId and photoId are required" }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // Update the photo_id column (column K, index 10)
    sheet.getRange(visitId, 11).setValue(photoId);
    
    return ContentService.createTextOutput(JSON.stringify({ success: true, message: "Photo ID updated successfully" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  if (action === "getCRMActivities") {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('CRM');
    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify({ success: false, message: "CRM sheet not found" }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    var data = sheet.getDataRange().getValues();
    var headers = data[0];
    var activities = [];
    for (var i = 1; i < data.length; i++) {
      var row = {};
      for (var j = 0; j < headers.length; j++) {
        row[headers[j]] = data[i][j];
      }
      activities.push(row);
    }
    return ContentService.createTextOutput(JSON.stringify({ success: true, activities: activities }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  if (action === "addCRMActivity") {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('CRM');
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "CRM sheet not found" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var timestamp = new Date();
  var CustomerID = e.parameter.CustomerID || '';
  var AdminUser = e.parameter.AdminUser || e.parameter['Admin User'] || '';
  var CallReason = e.parameter['Call Reason'] || '';
  var CustomerResponse = e.parameter['Customer Response'] || '';
  var CallOutcome = e.parameter['Call Outcome'] || '';
  var NextAction = e.parameter['Next Action'] || '';
  var Comment = e.parameter.Comment || '';
  var TicketID = e.parameter.TicketID || '';

  // ✅ Extract visitDate or callbackDate from Comment
  var visitOrCallbackDate = '';
  try {
    var parsedComment = JSON.parse(Comment);
    if (parsedComment.subfields) {
      if (parsedComment.subfields.callbackDate) {
        visitOrCallbackDate = parsedComment.subfields.callbackDate;
        delete parsedComment.subfields.callbackDate;
      } else if (parsedComment.subfields.visitDate) {
        visitOrCallbackDate = parsedComment.subfields.visitDate;
        delete parsedComment.subfields.visitDate;
      }
    }
    Comment = JSON.stringify(parsedComment);
  } catch (err) {
    // Not JSON
  }

  // ✅ Insert new row at row 2 with callback/visitDate in column J
  sheet.insertRows(2, 1);
  sheet.getRange(2, 1, 1, 11).setValues([[
    timestamp,
    TicketID,
    CustomerID,
    AdminUser,
    CallReason,
    CustomerResponse,
    CallOutcome,
    NextAction,
    Comment,
    visitOrCallbackDate,
    '' // SLA status placeholder
  ]]);

  // ✅ Check if new activity fulfills a previous one (same admin + customer)
  var data = sheet.getDataRange().getValues();
  for (var i = 2; i < data.length; i++) {
    var row = data[i];
    var prevCustomerID = row[2];
    var prevAdmin = row[3];
    var prevCallbackDateStr = row[9];
    var currentSLAStatus = row[10];

    if (prevCustomerID === CustomerID && prevAdmin === AdminUser && prevCallbackDateStr) {
      var prevCallbackDate = new Date(prevCallbackDateStr);
      var diffInDays = Math.floor((timestamp - prevCallbackDate) / (1000 * 60 * 60 * 24));

      if (currentSLAStatus !== 'Breached' && currentSLAStatus !== 'During SLA') {
        var slaStatus = '';

        if (diffInDays <= 2 && diffInDays >= 0) {
          slaStatus = "During SLA";
        } else if (diffInDays > 2) {
          slaStatus = "Breached";
        }

        if (slaStatus) {
          sheet.getRange(i + 1, 11).setValue(slaStatus);
        }
      }

      break;
    }
  }

  // ✅ Scan all older rows for breached callbacks with no follow-up
  var now = new Date();
  for (var j = 2; j < data.length; j++) {
    var checkRow = data[j];
    var callbackDateStr = checkRow[9];
    var slaStatus = checkRow[10];

    if (callbackDateStr && !slaStatus) {
      var callbackDate = new Date(callbackDateStr);
      var overdueDays = Math.floor((now - callbackDate) / (1000 * 60 * 60 * 24));
      if (overdueDays > 2) {
        sheet.getRange(j + 1, 11).setValue("Breached");
      }
    }
  }

  return ContentService.createTextOutput(JSON.stringify({ success: true }))
    .setMimeType(ContentService.MimeType.JSON);
  }
  
  // Add notification to Google Sheets
  if (action === "addNotification") {
    var timestamp = e.parameter.timestamp || new Date().toISOString();
    var sender = e.parameter.sender || '';
    var header = e.parameter.header || '';
    var importance = e.parameter.importance || 'Normal';
    var content = e.parameter.content || '';
    var receivedUsers = e.parameter.receivedUsers || '';

    if (!sender || !header || !content) {
      return ContentService.createTextOutput(JSON.stringify({ 
        success: false, 
        message: "Missing required fields: sender, header, or content" 
      })).setMimeType(ContentService.MimeType.JSON);
    }

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Notifications');
    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify({ 
        success: false, 
        message: "Notifications sheet not found" 
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // Add new notification row
    sheet.appendRow([
      new Date(timestamp),
      sender,
      header,
      importance,
      content,
      receivedUsers
    ]);

    return ContentService.createTextOutput(JSON.stringify({ 
      success: true, 
      message: "Notification added successfully" 
    })).setMimeType(ContentService.MimeType.JSON);
  }

  // Get all notifications from Google Sheets
  if (action === "getNotifications") {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Notifications');
    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify({ 
        success: false, 
        message: "Notifications sheet not found" 
      })).setMimeType(ContentService.MimeType.JSON);
    }

    var data = sheet.getDataRange().getValues();
    var headers = data[0];
    var notifications = [];
    
    for (var i = 1; i < data.length; i++) {
      var row = {};
      for (var j = 0; j < headers.length; j++) {
        row[headers[j]] = data[i][j];
      }
      notifications.push(row);
    }

    return ContentService.createTextOutput(JSON.stringify({ 
      success: true, 
      notifications: notifications 
    })).setMimeType(ContentService.MimeType.JSON);
  }

  // Get notifications for a specific user
  if (action === "getUserNotifications") {
    var username = e.parameter.username || '';
    
    if (!username) {
      return ContentService.createTextOutput(JSON.stringify({ 
        success: false, 
        message: "Missing username parameter" 
      })).setMimeType(ContentService.MimeType.JSON);
    }

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Notifications');
    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify({ 
        success: false, 
        message: "Notifications sheet not found" 
      })).setMimeType(ContentService.MimeType.JSON);
    }

    var data = sheet.getDataRange().getValues();
    var headers = data[0];
    var userNotifications = [];
    
    for (var i = 1; i < data.length; i++) {
      var receivedUsers = data[i][5]; // Column F (Received Users)
      if (receivedUsers && receivedUsers.toString().toLowerCase().includes(username.toLowerCase())) {
        var row = {};
        for (var j = 0; j < headers.length; j++) {
          row[headers[j]] = data[i][j];
        }
        userNotifications.push(row);
      }
    }

    return ContentService.createTextOutput(JSON.stringify({ 
      success: true, 
      notifications: userNotifications 
    })).setMimeType(ContentService.MimeType.JSON);
  }
  
  // Search for visit photo by time or filename in Visit Photos folder
  if (action === 'searchVisitPhoto') {
    var visitTime = e.parameter.visitTime || '';
    var visitTimeAlt = e.parameter.visitTimeAlt || '';
    var timestamp = e.parameter.timestamp ? parseInt(e.parameter.timestamp, 10) : null;
    var repEmail = (e.parameter.repEmail || '').toLowerCase();
    var customerName = (e.parameter.customerName || '').toLowerCase();

    // Folder where visit photos are stored (same as upload handler)
    var folderId = '1TgrINZZVPU6D5Hx_YzsSvtgsW1sjE9kh';
    try {
      var folder = DriveApp.getFolderById(folderId);
    } catch (err) {
      return ContentService.createTextOutput(JSON.stringify({ success: false, message: 'Visit photos folder not found' })).setMimeType(ContentService.MimeType.JSON);
    }

    var files = folder.getFiles();
    var bestMatch = null;
    var matches = [];

    // First, try helper strategies implemented above (exact timestamp, date-time, date-only, recent, pattern)
    try {
      if (timestamp) {
        var tryExact = findPhotoByExactTime(folder, timestamp, 2); // ±2 minutes
        if (tryExact) return tryExact;
        // parse visitTimeAlt if present into date/hour/minute
        if (visitTimeAlt) {
          try {
            var dt = new Date(visitTimeAlt.replace(' ', 'T'));
            if (!isNaN(dt)) {
              var dateStr = Utilities.formatDate(dt, Session.getScriptTimeZone(), 'dd/MM/yyyy');
              var hour = dt.getHours();
              var minute = dt.getMinutes();
              var tryDateTime = findPhotoByDateTime(folder, dateStr, hour, minute, 5);
              if (tryDateTime) return tryDateTime;
              var tryDateOnly = findPhotoByDate(folder, dateStr);
              if (tryDateOnly) return tryDateOnly;
            }
          } catch (e) {
            // ignore parse errors
          }
        }
        // try recent (closest within 1 day)
        var tryRecent = findRecentPhoto(folder, timestamp);
        if (tryRecent) return tryRecent;
        // try pattern match fallback
        var tryPattern = findPhotoByPattern(folder, timestamp);
        if (tryPattern) return tryPattern;
      }
    } catch (helperErr) {
      // continue to scoring loop if helpers fail
    }

    // Normalize timestamp window (±5 minutes)
    var lower = timestamp ? new Date(timestamp - 5 * 60 * 1000) : null;
    var upper = timestamp ? new Date(timestamp + 5 * 60 * 1000) : null;

    while (files.hasNext()) {
      var file = files.next();
      var name = (file.getName() || '').toLowerCase();
      var url = file.getUrl();
      var created = file.getDateCreated();

      var score = 0;

      // Match by customer or rep in filename
      if (customerName && name.indexOf(customerName) !== -1) score += 2;
      if (repEmail && name.indexOf(repEmail.split('@')[0]) !== -1) score += 1;

      // Match by visitTime string formats
      if (visitTime && name.indexOf(visitTime.toLowerCase()) !== -1) score += 3;
      if (visitTimeAlt && name.indexOf(visitTimeAlt.toLowerCase()) !== -1) score += 3;

      // Match by created date within window
      if (lower && upper && created >= lower && created <= upper) score += 4;

      if (score > 0) {
        matches.push({ file: file, score: score, url: url });
      }
    }

    if (matches.length > 0) {
      // pick highest score
      matches.sort(function(a, b) { return b.score - a.score; });
      bestMatch = matches[0];
      try {
        // Ensure the file is shareable
        bestMatch.file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      } catch (err) {
        // ignore sharing errors
      }
      return ContentService.createTextOutput(JSON.stringify({ 
        success: true, 
        photoUrl: bestMatch.url, 
        fileName: bestMatch.file.getName(),
        mimeType: bestMatch.file.getMimeType ? bestMatch.file.getMimeType() : '',
        strategy: 'best_score', 
        matches: matches.length 
      })).setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService.createTextOutput(JSON.stringify({ success: false, message: 'No matching photo found' })).setMimeType(ContentService.MimeType.JSON);
  }
  var action = e.parameter.action;

 if (action === "trackLocation") {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Location Tracking');
  if (!sheet) {
    sheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet('Location Tracking');
    sheet.appendRow(['Timestamp', 'Rep Email', 'Latitude', 'Longitude']);
  }

  var timestamp = e.parameter.timestamp;
  var repEmail = e.parameter.repEmail;
  var latitude = e.parameter.latitude;
  var longitude = e.parameter.longitude;

  if (!timestamp || !repEmail || !latitude || !longitude) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: "Missing required parameters"
    })).setMimeType(ContentService.MimeType.JSON);
  }

  try {
    var lastRow = sheet.getLastRow();
    var shouldInsert = true;

    if (lastRow > 1) { // There is data already
      var data = sheet.getRange(2, 1, lastRow - 1, 4).getValues(); 
      // filter only this rep
      var repData = data.filter(function(row) {
        return row[1] === repEmail;
      });
      if (repData.length > 0) {
        var lastEntry = repData[repData.length - 1]; // last record for this rep
        var lastTimestamp = new Date(lastEntry[0]);
        var currentTimestamp = new Date(timestamp);
        var diffMinutes = (currentTimestamp - lastTimestamp) / 1000 / 60;
        if (diffMinutes < 1) {
          shouldInsert = false;
        }
      }
    }

    if (shouldInsert) {
      sheet.appendRow([
        new Date(timestamp),
        repEmail,
        parseFloat(latitude),
        parseFloat(longitude)
      ]);
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        message: "Location recorded successfully"
      })).setMimeType(ContentService.MimeType.JSON);
    } else {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: "Entry skipped: less than 1 minute since last record"
      })).setMimeType(ContentService.MimeType.JSON);
    }

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: "Error recording location: " + error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
 }
// KPI Compliance Functions
if (action === "checkKpiCompliance") {
  var userId = e.parameter.user_id;
  var kpiType = e.parameter.kpi_type;
  var targetDate = e.parameter.target_date;
  
  // Get target value from Targets sheet
  var targetSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Targets');
  var targetValue = 0;
  var userRole = '';
  
  if (targetSheet) {
    var data = targetSheet.getDataRange().getValues();
    var headers = data[0];
    var emailCol = headers.indexOf('email');
    var userRoleCol = headers.indexOf('user_role');
    var targetVisitsCol = headers.indexOf('target_visits');
    var targetCallsCol = headers.indexOf('target_calls');
    var targetQuotationsCol = headers.indexOf('target_quotations');
    var workingDaysCol = headers.indexOf('working_days');
    
    for (var i = 1; i < data.length; i++) {
      if (emailCol >= 0 && data[i][emailCol] === userId) {
        userRole = userRoleCol >= 0 ? data[i][userRoleCol] : '';
        var workingDays = workingDaysCol >= 0 ? (parseInt(data[i][workingDaysCol]) || 22) : 22;
        
        if (kpiType === 'VISITS' && targetVisitsCol >= 0) {
          targetValue = (data[i][targetVisitsCol] || 0) / workingDays;
        } else if (kpiType === 'CALLS' && targetCallsCol >= 0) {
          targetValue = (data[i][targetCallsCol] || 0) / workingDays;
        } else if ((kpiType === 'QUOTATIONS' || kpiType === 'ORDERS') && targetQuotationsCol >= 0) {
          targetValue = (data[i][targetQuotationsCol] || 0) / workingDays;
        }
        break;
      }
    }
  }
  
  // Calculate actual achievement (query from Visits or other sheets)
  var actualValue = 0;
  
  if (kpiType === 'VISITS' || kpiType === 'QUOTATIONS' || kpiType === 'ORDERS') {
    var visitSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Visits');
    if (visitSheet) {
      var visitData = visitSheet.getDataRange().getValues();
      var assigneeCol = visitData[0].indexOf('Assignee');
      
      for (var j = 1; j < visitData.length; j++) {
        if (visitData[j][assigneeCol] === userId) {
          if (kpiType === 'VISITS') {
            actualValue++;
          } else if (kpiType === 'QUOTATIONS' || kpiType === 'ORDERS') {
            // Check if there was an order (simplified - you'd need to check actual order data)
            actualValue++; // Placeholder
          }
        }
      }
    }
  } else if (kpiType === 'CALLS') {
    // Query calls sheet (implement based on your data structure)
    actualValue = 0; // Placeholder
  }
  
  var achievementPercentage = targetValue > 0 ? (actualValue / targetValue) * 100 : 0;
  
  // Check if reason already submitted
  var reasonSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('KPI_Reasons');
  var reasonSubmitted = false;
  
  if (reasonSheet) {
    var reasonData = reasonSheet.getDataRange().getValues();
    for (var k = 1; k < reasonData.length; k++) {
      if (reasonData[k][0] === userId && 
          reasonData[k][1] === kpiType && 
          reasonData[k][2] === targetDate) {
        reasonSubmitted = true;
        break;
      }
    }
  }
  
  return ContentService.createTextOutput(JSON.stringify({
    compliant: achievementPercentage >= 100 || reasonSubmitted,
    targetValue: targetValue,
    actualValue: actualValue,
    achievementPercentage: achievementPercentage,
    reasonRequired: achievementPercentage < 100 && !reasonSubmitted,
    reasonSubmitted: reasonSubmitted,
    canAccessDashboard: achievementPercentage >= 100 || reasonSubmitted,
    kpiType: kpiType,
    timestamp: new Date()
  })).setMimeType(ContentService.MimeType.JSON);
}

if (action === "submitKpiReason") {
  var userId = e.parameter.user_id;
  var kpiType = e.parameter.kpi_type;
  var targetDate = e.parameter.target_date;
  var reasonData = JSON.parse(e.parameter.reason_data || '{}');
  
  // Store reason in KPI_Reasons sheet (create if doesn't exist)
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('KPI_Reasons');
  
  if (!sheet) {
    sheet = ss.insertSheet('KPI_Reasons');
    // Add proper headers matching SalesManagementDatabase.gs
    sheet.appendRow([
      'reason_id',
      'user_id',
      'kpi_type',
      'target_date',
      'actual_achievement',
      'target_value',
      'achievement_percentage',
      'reason_category',
      'detailed_reason',
      'supporting_evidence',
      'submitted_at',
      'manager_approved',
      'approval_date',
      'approval_comments',
      'status'
    ]);
    // Format header row
    var headerRange = sheet.getRange(1, 1, 1, sheet.getLastColumn());
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#4285F4');
    headerRange.setFontColor('white');
  }
  
  var lastRow = sheet.getLastRow();
  var reasonId = 'REASON_' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMddHHmmss');
  
  // Check if reason already exists
  var data = sheet.getDataRange().getValues();
  if (data.length > 1) {
    var headers = data[0];
    var userCol = headers.indexOf('user_id');
    var kpiCol = headers.indexOf('kpi_type');
    var dateCol = headers.indexOf('target_date');
    
    for (var i = 1; i < data.length; i++) {
      if (data[i][userCol] === userId && 
          data[i][kpiCol] === kpiType && 
          data[i][dateCol] === targetDate) {
        // Already exists
        return ContentService.createTextOutput(JSON.stringify({
          success: true,
          message: 'Reason already submitted',
          timestamp: new Date()
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }
  }
  
  // Append new reason
  sheet.appendRow([
    reasonId,
    userId,
    kpiType,
    targetDate,
    reasonData.actual_achievement || 0,
    reasonData.target_value || 0,
    reasonData.achievement_percentage || 0,
    reasonData.reason_category || '',
    reasonData.detailed_reason || '',
    reasonData.supporting_evidence || '',
    new Date(),
    'PENDING',
    '',
    '',
    'PENDING'
  ]);
  
  return ContentService.createTextOutput(JSON.stringify({
    success: true,
    reason_id: reasonId,
    message: 'Reason submitted successfully',
    timestamp: new Date()
  })).setMimeType(ContentService.MimeType.JSON);
}
  // ========== TASK MANAGEMENT FUNCTIONS ==========
  if (action === "getTasks") {
    try {
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      var sheet = ss.getSheetByName('Tasks');
      
      if (!sheet) {
        // Create Tasks sheet if it doesn't exist
        sheet = ss.insertSheet('Tasks');
        sheet.appendRow([
          'id', 'title', 'description', 'status', 'priority', 'assignee_id', 'assignee_name',
          'due_date', 'created_at', 'updated_at', 'status_updated_at', 'estimated_duration',
          'actual_duration', 'complexity', 'customer_id', 'customer_name', 'subtasks',
          'comments', 'activity_log', 'dependencies', 'tags'
        ]);
        // Format header row
        var headerRange = sheet.getRange(1, 1, 1, sheet.getLastColumn());
        headerRange.setFontWeight('bold');
        headerRange.setBackground('#634e9b');
        headerRange.setFontColor('white');
        
        // Return empty array since sheet was just created
        return ContentService.createTextOutput(JSON.stringify({ 
          success: true, 
          tasks: [],
          message: "Tasks sheet created successfully"
        })).setMimeType(ContentService.MimeType.JSON);
      }

      var data = sheet.getDataRange().getValues();
      if (data.length <= 1) {
        return ContentService.createTextOutput(JSON.stringify({ 
          success: true, 
          tasks: [],
          message: "No tasks found in sheet"
        })).setMimeType(ContentService.MimeType.JSON);
      }

      var headers = data[0];
      var tasks = [];
      
      for (var i = 1; i < data.length; i++) {
        var task = {};
        headers.forEach(function(header, index) {
          if (header && header.toString().trim() !== '') {
            var key = header.toString().toLowerCase().replace(/\s+/g, '_').trim();
            task[key] = data[i][index] || '';
          }
        });
        // Only add task if it has at least an id or title
        if (task.id || task.title) {
          tasks.push(task);
        }
      }

      return ContentService.createTextOutput(JSON.stringify({ 
        success: true, 
        tasks: tasks,
        count: tasks.length
      })).setMimeType(ContentService.MimeType.JSON);
    } catch (error) {
      return ContentService.createTextOutput(JSON.stringify({ 
        success: false, 
        message: "Error fetching tasks: " + error.toString(),
        error: error.toString()
      })).setMimeType(ContentService.MimeType.JSON);
    }
  }

  if (action === "saveTask") {
    var taskData = JSON.parse(e.parameter.taskData || '{}');
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Tasks');
    
    if (!sheet) {
      // Create Tasks sheet if it doesn't exist
      sheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet('Tasks');
      sheet.appendRow([
        'id', 'title', 'description', 'status', 'priority', 'assignee_id', 'assignee_name',
        'due_date', 'created_at', 'updated_at', 'status_updated_at', 'estimated_duration',
        'actual_duration', 'complexity', 'customer_id', 'customer_name', 'subtasks',
        'comments', 'activity_log', 'dependencies', 'tags'
      ]);
      // Format header row
      var headerRange = sheet.getRange(1, 1, 1, sheet.getLastColumn());
      headerRange.setFontWeight('bold');
      headerRange.setBackground('#634e9b');
      headerRange.setFontColor('white');
    }

    // Check if task exists
    var data = sheet.getDataRange().getValues();
    var headers = data[0];
    var idCol = headers.indexOf('id');
    var taskRow = -1;
    
    if (idCol >= 0) {
      for (var i = 1; i < data.length; i++) {
        if (data[i][idCol] === taskData.id) {
          taskRow = i + 1;
          break;
        }
      }
    }

    // Prepare row data
    var rowData = [
      taskData.id || '',
      taskData.title || '',
      taskData.description || '',
      taskData.status || 'pending',
      taskData.priority || 'medium',
      taskData.assigneeId || '',
      taskData.assigneeName || '',
      taskData.dueDate || '',
      taskData.createdAt || new Date().toISOString(),
      taskData.updatedAt || new Date().toISOString(),
      taskData.statusUpdatedAt || '',
      taskData.estimatedDuration || 0,
      taskData.actualDuration || 0,
      taskData.complexity || 3,
      taskData.customerId || '',
      taskData.customerName || '',
      taskData.subtasks ? JSON.stringify(taskData.subtasks) : '[]',
      taskData.comments ? JSON.stringify(taskData.comments) : '[]',
      taskData.activityLog ? JSON.stringify(taskData.activityLog) : '[]',
      taskData.dependencies ? JSON.stringify(taskData.dependencies) : '[]',
      taskData.tags ? (Array.isArray(taskData.tags) ? taskData.tags.join(',') : taskData.tags) : ''
    ];

    if (taskRow > 0) {
      // Update existing task
      sheet.getRange(taskRow, 1, 1, rowData.length).setValues([rowData]);
    } else {
      // Add new task
      sheet.appendRow(rowData);
    }

  return ContentService.createTextOutput(JSON.stringify({ 
    success: true, 
    message: taskRow > 0 ? "Task updated successfully" : "Task created successfully" 
  })).setMimeType(ContentService.MimeType.JSON);
  }

  if (action === "save_todays_target") {
    try {
      var targetDate = e.parameter.targetDate;
      var assignee = e.parameter.assignee || 'All';
      var customersJson = e.parameter.customers;
      var username = e.parameter.username || '';
      
      if (!customersJson) {
        return ContentService.createTextOutput(JSON.stringify({ 
          success: false, 
          message: "No customers data provided" 
        })).setMimeType(ContentService.MimeType.JSON);
      }
      
      var customers = JSON.parse(customersJson);
      if (!Array.isArray(customers)) {
        return ContentService.createTextOutput(JSON.stringify({ 
          success: false, 
          message: "Invalid customers data format" 
        })).setMimeType(ContentService.MimeType.JSON);
      }
      
      // Get or create "Today's Target" sheet
      var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
      var sheet = spreadsheet.getSheetByName("Today's Target");
      
      if (!sheet) {
        // Create new sheet
        sheet = spreadsheet.insertSheet("Today's Target");
        // Add headers
        sheet.appendRow([
          'Date',
          'Assignee',
          'Customer ID',
          'Customer Name',
          'District',
          'Type',
          'Status',
          'Zone',
          'Created By',
          'Created At'
        ]);
        // Format header row
        var headerRange = sheet.getRange(1, 1, 1, 10);
        headerRange.setFontWeight('bold');
        headerRange.setBackground('#4285f4');
        headerRange.setFontColor('#ffffff');
      }
      
      // Clear existing data for this date and assignee (if updating)
      if (targetDate && assignee) {
        var data = sheet.getDataRange().getValues();
        var rowsToDelete = [];
        for (var i = data.length - 1; i >= 1; i--) {
          var rowDate = data[i][0]; // Date column
          var rowAssignee = data[i][1]; // Assignee column
          if (rowDate && rowAssignee) {
            var rowDateStr = rowDate instanceof Date ? Utilities.formatDate(rowDate, Session.getScriptTimeZone(), 'yyyy-MM-dd') : String(rowDate);
            if (rowDateStr === targetDate && String(rowAssignee) === assignee) {
              rowsToDelete.push(i + 1); // +1 because sheet rows are 1-indexed
            }
          }
        }
        // Delete rows from bottom to top to maintain indices
        for (var j = rowsToDelete.length - 1; j >= 0; j--) {
          sheet.deleteRow(rowsToDelete[j]);
        }
      }
      
      // Add new rows
      var now = new Date();
      for (var k = 0; k < customers.length; k++) {
        var customer = customers[k];
        sheet.appendRow([
          targetDate || Utilities.formatDate(now, Session.getScriptTimeZone(), 'yyyy-MM-dd'),
          assignee,
          customer.customerId || '',
          customer.customerName || '',
          customer.district || '',
          customer.recommendedType || '',
          customer.status || '',
          customer.zone || '',
          username,
          Utilities.formatDate(now, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')
        ]);
      }

      // If customers include class_type, update the "Current Active Customers" sheet column O (15)
      try {
        var cacSheet = spreadsheet.getSheetByName('Current Active Customers');
        if (cacSheet && customers && customers.length > 0) {
          var cacData = cacSheet.getDataRange().getValues();
          // Ensure header exists for Class_type at column O (15)
          var cacHeaders = cacData[0] || [];
          if (!cacHeaders[14] || cacHeaders[14].toString().trim() === '') {
            cacSheet.getRange(1, 15).setValue('Class_type');
            cacHeaders[14] = 'Class_type';
          }

          for (var m = 0; m < customers.length; m++) {
            var c = customers[m];
            var classType = c.class_type || c.classType || c.class || '';
            if (!classType) continue;

            var custId = (c.customerId || c.CustomerID || c['Customer ID'] || '').toString();
            var phone = (c.phone || c.mobile || c.number || '').toString();
            // Find matching row by ID or phone (Customer ID in col A (1), Phone in col D (4))
            for (var r = 1; r < cacData.length; r++) {
              var rowId = (cacData[r][0] || '').toString();
              var rowPhone = (cacData[r][3] || '').toString();
              if ((custId && rowId === custId) || (phone && rowPhone === phone) ) {
                try {
                  cacSheet.getRange(r + 1, 15).setValue(classType);
                } catch (err) {
                  // ignore row write errors
                }
                break;
              }
            }
          }
        }
      } catch (err) {
        // Do not fail entire request if CAC update fails
      }
      
      return ContentService.createTextOutput(JSON.stringify({ 
        success: true, 
        message: "Today's target saved successfully",
        count: customers.length
      })).setMimeType(ContentService.MimeType.JSON);
    } catch (error) {
      return ContentService.createTextOutput(JSON.stringify({ 
        success: false, 
        message: "Error saving today's target: " + error.toString() 
      })).setMimeType(ContentService.MimeType.JSON);
    }
  }

  // Fetch today's targets for a date/assignee (optional)
  if (action === 'fetch_todays_targets') {
    var targetDate = e.parameter.targetDate || Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
    var assignee = e.parameter.assignee || null;
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Today's Target");
    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify({ success: true, targets: [] })).setMimeType(ContentService.MimeType.JSON);
    }
    var data = sheet.getDataRange().getValues();
    var results = [];
    for (var i = 1; i < data.length; i++) {
      var rowDate = data[i][0];
      var rowDateStr = rowDate instanceof Date ? Utilities.formatDate(rowDate, Session.getScriptTimeZone(), 'yyyy-MM-dd') : String(rowDate);
      var rowAssignee = String(data[i][1] || '');
      if (rowDateStr === targetDate && (!assignee || rowAssignee === assignee)) {
        results.push({ customerId: data[i][2], customerName: data[i][3], district: data[i][4], type: data[i][5], assignee: rowAssignee, zone: data[i][7] });
      }
    }

    return ContentService.createTextOutput(JSON.stringify({ success: true, targets: results })).setMimeType(ContentService.MimeType.JSON);
  }

  // Check if a given customer is assigned today (by ID or name)
  if (action === 'isCustomerAssignedToday') {
    var targetDate = e.parameter.targetDate || Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
    var customerId = (e.parameter.customerId || '').toString().trim();
    var customerName = (e.parameter.customerName || '').toString().trim().toLowerCase();

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Today's Target");
    if (!sheet) return ContentService.createTextOutput(JSON.stringify({ success: true, assigned: false })).setMimeType(ContentService.MimeType.JSON);

    var data = sheet.getDataRange().getValues();
    for (var j = 1; j < data.length; j++) {
      var rowDate = data[j][0];
      var rowDateStr = rowDate instanceof Date ? Utilities.formatDate(rowDate, Session.getScriptTimeZone(), 'yyyy-MM-dd') : String(rowDate);
      if (rowDateStr !== targetDate) continue;
      var rowCustomerId = (data[j][2] || '').toString().trim();
      var rowCustomerName = (data[j][3] || '').toString().trim().toLowerCase();
      if ((customerId && rowCustomerId === customerId) || (customerName && rowCustomerName === customerName)) {
        return ContentService.createTextOutput(JSON.stringify({ success: true, assigned: true })).setMimeType(ContentService.MimeType.JSON);
      }
    }

    return ContentService.createTextOutput(JSON.stringify({ success: true, assigned: false })).setMimeType(ContentService.MimeType.JSON);
  }

  if (action === "deleteTask") {
    var taskId = e.parameter.taskId;
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Tasks');
    
    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify({ 
        success: false, 
        message: "Tasks sheet not found" 
      })).setMimeType(ContentService.MimeType.JSON);
    }

    var data = sheet.getDataRange().getValues();
    var headers = data[0];
    var idCol = headers.indexOf('id');
    
    if (idCol < 0) {
      return ContentService.createTextOutput(JSON.stringify({ 
        success: false, 
        message: "ID column not found" 
      })).setMimeType(ContentService.MimeType.JSON);
    }

    for (var i = 1; i < data.length; i++) {
      if (data[i][idCol] === taskId) {
        sheet.deleteRow(i + 1);
        return ContentService.createTextOutput(JSON.stringify({ 
          success: true, 
          message: "Task deleted successfully" 
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }

    return ContentService.createTextOutput(JSON.stringify({ 
      success: false, 
      message: "Task not found" 
    })).setMimeType(ContentService.MimeType.JSON);
  }

if (action === "checkReasons") {
  var userId = e.parameter.user_id;
  var targetDate = e.parameter.target_date;
  
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('KPI_Reasons');
    
    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify({
        exists: false,
        message: 'KPI_Reasons sheet not found',
        debug: {userId: userId, targetDate: targetDate}
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    var data = sheet.getDataRange().getValues();
    if (data.length <= 1) {
      return ContentService.createTextOutput(JSON.stringify({
        exists: false,
        message: 'Sheet is empty',
        debug: {rows: data.length}
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    var headers = data[0];
    var userCol = headers.indexOf('user_id');
    var dateCol = headers.indexOf('target_date');
    
    // Debug logging
    var debugInfo = {
      headers: headers,
      userCol: userCol,
      dateCol: dateCol,
      userId: userId,
      targetDate: targetDate,
      totalRows: data.length
    };
    
    // Check if any reason exists for this user and date
    var exists = false;
    var matchedRow = -1;
    
    // Helper function to compare dates (ignoring time)
    function compareDatesOnly(date1, date2) {
      var d1 = new Date(date1);
      var d2 = new Date(date2);
      return d1.getFullYear() === d2.getFullYear() &&
             d1.getMonth() === d2.getMonth() &&
             d1.getDate() === d2.getDate();
    }
    
    for (var i = 1; i < data.length; i++) {
      var rowUser = data[i][userCol];
      var rowDate = data[i][dateCol];
      
      var userMatch = rowUser === userId;
      var dateMatch = compareDatesOnly(rowDate, targetDate);
      
      if (i <= 5) { // Log first 5 rows for debugging
        var rowDateStr = rowDate instanceof Date ? rowDate.toISOString() : String(rowDate);
        debugInfo['row' + i] = {
          user: rowUser,
          date: rowDateStr,
          dateType: typeof rowDate,
          userMatch: userMatch,
          dateMatch: dateMatch,
          match: (userMatch && dateMatch)
        };
      }
      
      if (userMatch && dateMatch) {
        exists = true;
        matchedRow = i;
        break;
      }
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      exists: exists,
      message: exists ? 'Reason found at row ' + matchedRow : 'No reason found',
      debug: debugInfo
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      exists: false,
      message: 'Error checking reasons',
      error: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// Get schedule data
if (action === "getSchedules") {
  try {
    var sheet = ensureSchedulesSheet();
    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: "Schedules sheet not found"
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    var startDate = e.parameter.startDate || '';
    var endDate = e.parameter.endDate || '';
    var assignee = e.parameter.assignee || '';
    
    var data = sheet.getDataRange().getValues();
    var headers = data[0];
    
    // Find column indices
    var dateCol = headers.indexOf('ScheduleDate');
    var assigneeCol = headers.indexOf('Assignee');
    
    var schedules = [];
    
    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      if (!row[0]) continue; // Skip empty rows
      
      var rowDate = row[dateCol];
      var rowAssignee = row[assigneeCol];
      
      // Apply filters
      if (assignee && rowAssignee !== assignee) continue;
      if (startDate && rowDate < new Date(startDate)) continue;
      if (endDate && rowDate > new Date(endDate)) continue;
      
      schedules.push({
        scheduleId: row[0],
        scheduleDate: rowDate ? new Date(rowDate).toISOString().split('T')[0] : '',
        assignee: row[2],
        customerId: row[3],
        customerName: row[4],
        district: row[5],
        grade: row[6],
        visitOrder: row[7],
        latitude: row[8],
        longitude: row[9],
        createdAt: row[10],
        updatedAt: row[11]
      });
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      schedules: schedules
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: "Error fetching schedules: " + err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// Save new schedule (bulk)
if (action === "saveSchedules") {
  try {
    // Debug: Log incoming request
    Logger.log('=== SAVE SCHEDULES START ===');
    Logger.log('Request parameters: ' + JSON.stringify(e.parameter));
    if (e.postData && e.postData.contents) {
      Logger.log('Request postData: ' + e.postData.contents);
    }
    
    var sheet = ensureSchedulesSheet();
    if (!sheet) {
      Logger.log('ERROR: Schedules sheet not found');
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: "Schedules sheet not found"
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    Logger.log('Sheet found: ' + sheet.getName());
    
    // Try to get schedulesData from POST body first, then parameters
    var schedulesData = null;
    if (e.postData && e.postData.contents) {
      try {
        var postDataObj = JSON.parse(e.postData.contents);
        schedulesData = postDataObj.schedulesData;
        Logger.log('Got schedulesData from POST body');
      } catch (parseErr) {
        Logger.log('Failed to parse POST body: ' + parseErr.toString());
      }
    }
    
    // Fall back to parameters if POST body didn't work
    if (!schedulesData) {
      schedulesData = e.parameter.schedulesData;
      if (schedulesData) {
        Logger.log('Got schedulesData from parameters');
      }
    }
    
    Logger.log('Schedules data received: ' + (schedulesData ? 'YES' : 'NO'));
    
    if (!schedulesData) {
      Logger.log('ERROR: No schedules data provided');
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: "No schedules data provided",
        debug: {
          parametersReceived: Object.keys(e.parameter),
          postDataPresent: e.postData ? true : false
        }
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    Logger.log('Raw schedulesData length: ' + (typeof schedulesData === 'string' ? schedulesData.length : schedulesData.length));
    
    // Parse JSON if it's a string
    var schedules = typeof schedulesData === 'string' ? JSON.parse(schedulesData) : schedulesData;
    Logger.log('Parsed schedules count: ' + schedules.length);
    
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var addedCount = 0;
    
    // Get existing data to prevent duplicates
    var existingData = sheet.getDataRange().getValues();
    Logger.log('Existing data rows: ' + existingData.length);
    
    for (var s = 0; s < schedules.length; s++) {
      var schedule = schedules[s];
      Logger.log('Processing schedule ' + (s+1) + ' of ' + schedules.length);
      Logger.log('Schedule data: ' + JSON.stringify(schedule));
      
      var scheduleDate = new Date(schedule.scheduleDate);
      var scheduleDateOnly = new Date(scheduleDate.getFullYear(), scheduleDate.getMonth(), scheduleDate.getDate());
      
      Logger.log('Schedule date: ' + scheduleDateOnly.toISOString() + ', Today: ' + today.toISOString());
      
      // Validate: schedule date must be today or in the future
      if (scheduleDateOnly < today) {
        Logger.log('SKIP: Past date - ' + schedule.scheduleDate);
        continue;
      }
      
      // Check for duplicates (same date, assignee, customer)
      var isDuplicate = false;
      for (var i = 1; i < existingData.length; i++) {
        var existingDate = new Date(existingData[i][1]);
        var existingAssignee = existingData[i][2];
        var existingCustomerId = existingData[i][3];
        
        if (existingDate && 
            existingDate.toISOString().split('T')[0] === schedule.scheduleDate &&
            existingAssignee === schedule.assignee &&
            existingCustomerId === schedule.customerId) {
          isDuplicate = true;
          Logger.log('DUPLICATE FOUND: ' + schedule.assignee + ' - ' + schedule.customerId);
          break;
        }
      }
      
      if (isDuplicate) {
        continue;
      }
      
      // Add new schedule
      var scheduleId = Utilities.getUuid();
      var newRow = [
        scheduleId,
        new Date(schedule.scheduleDate),
        schedule.assignee,
        schedule.customerId || '',
        schedule.customerName || '',
        schedule.district || '',
        schedule.grade || '',
        schedule.visitOrder || '',
        schedule.latitude || '',
        schedule.longitude || '',
        now,
        now
      ];
      
      Logger.log('Adding row with ID: ' + scheduleId);
      sheet.appendRow(newRow);
      
      addedCount++;
      Logger.log('SUCCESS: Row added. Total added so far: ' + addedCount);
    }
    
    Logger.log('=== SAVE SCHEDULES COMPLETE - Total Added: ' + addedCount + ' ===');
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      message: "Added " + addedCount + " schedules",
      addedCount: addedCount
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    Logger.log('=== ERROR in saveSchedules ===');
    Logger.log('Error message: ' + err.toString());
    Logger.log('Error at line: ' + err.lineNumber);
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: "Error saving schedules: " + err.toString(),
      error: err.toString(),
      lineNumber: err.lineNumber
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// Update existing schedule
if (action === "updateSchedule") {
  try {
    var sheet = ensureSchedulesSheet();
    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: "Schedules sheet not found"
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    var scheduleId = e.parameter.scheduleId;
    var newDate = e.parameter.newDate;
    var newAssignee = e.parameter.newAssignee;
    var newCustomerId = e.parameter.newCustomerId;
    var newCustomerName = e.parameter.newCustomerName;
    
    if (!scheduleId) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: "Schedule ID required"
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    // Validate date is not in past
    if (newDate) {
      var updateDate = new Date(newDate);
      var today = new Date();
      var updateDateOnly = new Date(updateDate.getFullYear(), updateDate.getMonth(), updateDate.getDate());
      var todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      
      if (updateDateOnly < todayOnly) {
        return ContentService.createTextOutput(JSON.stringify({
          success: false,
          message: "Cannot update to a past date. Must be today or later."
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }
    
    var data = sheet.getDataRange().getValues();
    var headers = data[0];
    
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] === scheduleId) {
        // Update fields
        if (newDate) sheet.getRange(i + 1, 2).setValue(new Date(newDate));
        if (newAssignee) sheet.getRange(i + 1, 3).setValue(newAssignee);
        if (newCustomerId) sheet.getRange(i + 1, 4).setValue(newCustomerId);
        if (newCustomerName) sheet.getRange(i + 1, 5).setValue(newCustomerName);
        
        // Update timestamp
        sheet.getRange(i + 1, 12).setValue(new Date());
        
        return ContentService.createTextOutput(JSON.stringify({
          success: true,
          message: "Schedule updated successfully"
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: "Schedule not found"
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: "Error updating schedule: " + err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// Delete schedule
if (action === "deleteSchedule") {
  try {
    var sheet = ensureSchedulesSheet();
    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: "Schedules sheet not found"
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    var scheduleId = e.parameter.scheduleId;
    
    if (!scheduleId) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: "Schedule ID required"
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    var data = sheet.getDataRange().getValues();
    
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] === scheduleId) {
        sheet.deleteRow(i + 1);
        return ContentService.createTextOutput(JSON.stringify({
          success: true,
          message: "Schedule deleted successfully"
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: "Schedule not found"
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: "Error deleting schedule: " + err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

  return ContentService.createTextOutput(JSON.stringify({
    success: false,
    message: "Invalid action"
  })).setMimeType(ContentService.MimeType.JSON);

}

// Optional doPost
function doPost(e) {
  try {
    // --- PDF Upload for Quotations ---
    if (e.parameter && e.parameter.action === 'uploadQuotationPDF') {
      var user = e.parameter.user || '';
      var userEmail = e.parameter.userEmail || '';
      var customer = e.parameter.customer || '';
      var phone = e.parameter.phone || '';
      var filename = e.parameter.filename || ('quotation_' + new Date().getTime() + '.pdf');
      var folderId = '1Iz-q4gz0OdHivrXikiIsmmm-hQJQx6ps'; // Your Quotations folder

      // Get the PDF file as a blob
      var blob = Utilities.newBlob(Utilities.base64Decode(e.parameter.fileBase64), MimeType.PDF, filename);

      // Save to Drive
      var folder = DriveApp.getFolderById(folderId);
      var file = folder.createFile(blob);

      // Make the file accessible (optional: set sharing as needed)
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

      var pdfUrl = file.getUrl();

      return ContentService.createTextOutput(JSON.stringify({ success: true, pdfUrl: pdfUrl }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    // --- Visit Photo Upload ---
    if (e.parameter && e.parameter.action === 'uploadVisitPhoto') {
      var filename = e.parameter.filename || ('visit_photo_' + new Date().getTime() + '.jpg');
      // Validate filename format (repName_timestamp_customerName.jpg)
      if (!filename.match(/^[^_]+_\d+_[^_]+\.jpg$/)) {
        filename = 'visit_photo_' + new Date().getTime() + '.jpg';
      }
      var folderId = '1TgrINZZVPU6D5Hx_YzsSvtgsW1sjE9kh'; // Your Visit Photos folder

      // Get the image file as a blob
      var blob = Utilities.newBlob(Utilities.base64Decode(e.parameter.fileBase64), MimeType.JPEG, filename);

      // Save to Drive
      var folder = DriveApp.getFolderById(folderId);
      var file = folder.createFile(blob);

      // Make the file accessible
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

      var photoUrl = file.getUrl();

      return ContentService.createTextOutput(JSON.stringify({ success: true, photoUrl: photoUrl }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    // --- Update Photo ID for existing visits ---
    if (e.parameter && e.parameter.action === 'updatePhotoId') {
      var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Visits');
      if (!sheet) {
        return ContentService.createTextOutput(JSON.stringify({ 
          success: false, 
          message: "Visits sheet not found" 
        })).setMimeType(ContentService.MimeType.JSON);
      }
      
      var visitId = e.parameter.visitId; // Row number
      var photoId = e.parameter.photoId; // Google Drive file ID
      
      if (!visitId || !photoId) {
        return ContentService.createTextOutput(JSON.stringify({ 
          success: false, 
          message: "visitId and photoId are required" 
        })).setMimeType(ContentService.MimeType.JSON);
      }
      
      // Update the photo_id column (column K, index 11)
      sheet.getRange(parseInt(visitId), 11).setValue(photoId);
      
      return ContentService.createTextOutput(JSON.stringify({ 
        success: true, 
        message: "Photo ID updated successfully",
        photoId: photoId
      })).setMimeType(ContentService.MimeType.JSON);
    }
    // --- Handle addNotification POST requests ---
    if (e.parameter && e.parameter.action === 'addNotification') {
      var timestamp = e.parameter.timestamp || new Date().toISOString();
      var sender = e.parameter.sender || '';
      var header = e.parameter.header || '';
      var importance = e.parameter.importance || 'Normal';
      var content = e.parameter.content || '';
      var receivedUsers = e.parameter.receivedUsers || '';

      if (!sender || !header || !content) {
        return ContentService.createTextOutput(JSON.stringify({ 
          success: false, 
          message: "Missing required fields: sender, header, or content" 
        })).setMimeType(ContentService.MimeType.JSON);
      }

      var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Notifications');
      if (!sheet) {
        return ContentService.createTextOutput(JSON.stringify({ 
          success: false, 
          message: "Notifications sheet not found" 
        })).setMimeType(ContentService.MimeType.JSON);
      }

      // Add new notification row
      sheet.appendRow([
        new Date(timestamp),
        sender,
        header,
        importance,
        content,
        receivedUsers
      ]);

      return ContentService.createTextOutput(JSON.stringify({ 
        success: true, 
        message: "Notification added successfully" 
      })).setMimeType(ContentService.MimeType.JSON);
    }
    // --- Task Management POST requests ---
    if (e.parameter && e.parameter.action === 'saveTask') {
      var taskData = JSON.parse(e.parameter.taskData || '{}');
      var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Tasks');
      
      if (!sheet) {
        sheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet('Tasks');
        sheet.appendRow([
          'id', 'title', 'description', 'status', 'priority', 'assignee_id', 'assignee_name',
          'due_date', 'created_at', 'updated_at', 'status_updated_at', 'estimated_duration',
          'actual_duration', 'complexity', 'customer_id', 'customer_name', 'subtasks',
          'comments', 'activity_log', 'dependencies', 'tags'
        ]);
        var headerRange = sheet.getRange(1, 1, 1, sheet.getLastColumn());
        headerRange.setFontWeight('bold');
        headerRange.setBackground('#634e9b');
        headerRange.setFontColor('white');
      }

      var data = sheet.getDataRange().getValues();
      var headers = data[0];
      var idCol = headers.indexOf('id');
      var taskRow = -1;
      
      if (idCol >= 0) {
        for (var i = 1; i < data.length; i++) {
          if (data[i][idCol] === taskData.id) {
            taskRow = i + 1;
            break;
          }
        }
      }

      var rowData = [
        taskData.id || '',
        taskData.title || '',
        taskData.description || '',
        taskData.status || 'pending',
        taskData.priority || 'medium',
        taskData.assigneeId || '',
        taskData.assigneeName || '',
        taskData.dueDate || '',
        taskData.createdAt || new Date().toISOString(),
        taskData.updatedAt || new Date().toISOString(),
        taskData.statusUpdatedAt || '',
        taskData.estimatedDuration || 0,
        taskData.actualDuration || 0,
        taskData.complexity || 3,
        taskData.customerId || '',
        taskData.customerName || '',
        taskData.subtasks ? JSON.stringify(taskData.subtasks) : '[]',
        taskData.comments ? JSON.stringify(taskData.comments) : '[]',
        taskData.activityLog ? JSON.stringify(taskData.activityLog) : '[]',
        taskData.dependencies ? JSON.stringify(taskData.dependencies) : '[]',
        taskData.tags ? (Array.isArray(taskData.tags) ? taskData.tags.join(',') : taskData.tags) : ''
      ];

      if (taskRow > 0) {
        sheet.getRange(taskRow, 1, 1, rowData.length).setValues([rowData]);
      } else {
        sheet.appendRow(rowData);
      }

      return ContentService.createTextOutput(JSON.stringify({ 
        success: true, 
        message: taskRow > 0 ? "Task updated successfully" : "Task created successfully" 
      })).setMimeType(ContentService.MimeType.JSON);
    }

    if (e.parameter && e.parameter.action === 'deleteTask') {
      var taskId = e.parameter.taskId;
      var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Tasks');
      
      if (!sheet) {
        return ContentService.createTextOutput(JSON.stringify({ 
          success: false, 
          message: "Tasks sheet not found" 
        })).setMimeType(ContentService.MimeType.JSON);
      }

      var data = sheet.getDataRange().getValues();
      var headers = data[0];
      var idCol = headers.indexOf('id');
      
      if (idCol < 0) {
        return ContentService.createTextOutput(JSON.stringify({ 
          success: false, 
          message: "ID column not found" 
        })).setMimeType(ContentService.MimeType.JSON);
      }

      for (var i = 1; i < data.length; i++) {
        if (data[i][idCol] === taskId) {
          sheet.deleteRow(i + 1);
          return ContentService.createTextOutput(JSON.stringify({ 
            success: true, 
            message: "Task deleted successfully" 
          })).setMimeType(ContentService.MimeType.JSON);
        }
      }

      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: "Task not found"
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // --- Handle saveSchedules POST requests ---
    // Check for form-encoded data first (e.parameter), then JSON body (e.postData.contents)
    if (e.parameter && e.parameter.action === 'saveSchedules') {
      try {
        Logger.log('=== SAVE SCHEDULES POST START (form-encoded) ===');
        Logger.log('Request parameters: ' + JSON.stringify(e.parameter));
        
        var sheet = ensureSchedulesSheet();
        if (!sheet) {
          Logger.log('ERROR: Schedules sheet not found');
          return ContentService.createTextOutput(JSON.stringify({
            success: false,
            message: "Schedules sheet not found"
          })).setMimeType(ContentService.MimeType.JSON);
        }
        
        Logger.log('Sheet found: ' + sheet.getName());
        
        // Get schedulesData from form-encoded parameters
        var schedulesData = e.parameter.schedulesData;
        
        if (!schedulesData) {
          Logger.log('ERROR: No schedules data provided');
          return ContentService.createTextOutput(JSON.stringify({
            success: false,
            message: "No schedules data provided",
            debug: {
              parametersReceived: Object.keys(e.parameter),
              postDataPresent: e.postData ? true : false
            }
          })).setMimeType(ContentService.MimeType.JSON);
        }
        
        Logger.log('Raw schedulesData length: ' + (typeof schedulesData === 'string' ? schedulesData.length : schedulesData.length));
        
        // Parse JSON string to array
        var schedules = typeof schedulesData === 'string' ? JSON.parse(schedulesData) : schedulesData;
        Logger.log('Parsed schedules count: ' + schedules.length);
        
        var now = new Date();
        var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        var addedCount = 0;
        
        // Get existing data to prevent duplicates
        var existingData = sheet.getDataRange().getValues();
        Logger.log('Existing data rows: ' + existingData.length);
        
        for (var s = 0; s < schedules.length; s++) {
          var schedule = schedules[s];
          Logger.log('Processing schedule ' + (s+1) + ' of ' + schedules.length);
          
          var scheduleDate = new Date(schedule.scheduleDate);
          var scheduleDateOnly = new Date(scheduleDate.getFullYear(), scheduleDate.getMonth(), scheduleDate.getDate());
          
          // Validate: schedule date must be today or in the future
          if (scheduleDateOnly < today) {
            Logger.log('SKIP: Past date - ' + schedule.scheduleDate);
            continue;
          }
          
          // Check for duplicates (same date, assignee, customer)
          var isDuplicate = false;
          for (var i = 1; i < existingData.length; i++) {
            var existingDate = new Date(existingData[i][1]);
            var existingAssignee = existingData[i][2];
            var existingCustomerId = existingData[i][3];
            
            if (existingDate && 
                existingDate.toISOString().split('T')[0] === schedule.scheduleDate &&
                existingAssignee === schedule.assignee &&
                existingCustomerId === schedule.customerId) {
              isDuplicate = true;
              Logger.log('DUPLICATE FOUND: ' + schedule.assignee + ' - ' + schedule.customerId);
              break;
            }
          }
          
          if (isDuplicate) {
            continue;
          }
          
          // Add new schedule
          var scheduleId = Utilities.getUuid();
          var newRow = [
            scheduleId,
            new Date(schedule.scheduleDate),
            schedule.assignee,
            schedule.customerId || '',
            schedule.customerName || '',
            schedule.district || '',
            schedule.grade || '',
            schedule.visitOrder || '',
            schedule.latitude || '',
            schedule.longitude || '',
            now,
            now
          ];
          
          Logger.log('Adding row with ID: ' + scheduleId);
          sheet.appendRow(newRow);
          
          addedCount++;
          Logger.log('SUCCESS: Row added. Total added so far: ' + addedCount);
        }
        
        Logger.log('=== SAVE SCHEDULES POST COMPLETE - Total Added: ' + addedCount + ' ===');
        return ContentService.createTextOutput(JSON.stringify({
          success: true,
          message: "Added " + addedCount + " schedules",
          addedCount: addedCount
        })).setMimeType(ContentService.MimeType.JSON);
      } catch (err) {
        Logger.log('=== ERROR in saveSchedules (form-encoded) ===');
        Logger.log('Error message: ' + err.toString());
        Logger.log('Error at line: ' + err.lineNumber);
        return ContentService.createTextOutput(JSON.stringify({
          success: false,
          message: "Error saving schedules: " + err.toString(),
          error: err.toString(),
          lineNumber: err.lineNumber
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }
    
    // Fallback: Check for JSON body (for backward compatibility)
    if (e.postData && e.postData.contents) {
      try {
        var postBody = JSON.parse(e.postData.contents);
        if (postBody.action === 'saveSchedules') {
          Logger.log('=== SAVE SCHEDULES POST START (JSON body) ===');
          Logger.log('Request postData: ' + e.postData.contents);
          
          var sheet = ensureSchedulesSheet();
          if (!sheet) {
            Logger.log('ERROR: Schedules sheet not found');
            return ContentService.createTextOutput(JSON.stringify({
              success: false,
              message: "Schedules sheet not found"
            })).setMimeType(ContentService.MimeType.JSON);
          }
          
          Logger.log('Sheet found: ' + sheet.getName());
          
          // Get schedulesData from JSON POST body
          var schedulesData = postBody.schedulesData;
          
          if (!schedulesData) {
            Logger.log('ERROR: No schedules data provided');
            return ContentService.createTextOutput(JSON.stringify({
              success: false,
              message: "No schedules data provided",
              debug: {
                postDataPresent: true,
                bodyKeys: Object.keys(postBody)
              }
            })).setMimeType(ContentService.MimeType.JSON);
          }
          
          Logger.log('Raw schedulesData length: ' + (typeof schedulesData === 'string' ? schedulesData.length : schedulesData.length));
          
          // Parse JSON if it's a string
          var schedules = typeof schedulesData === 'string' ? JSON.parse(schedulesData) : schedulesData;
          Logger.log('Parsed schedules count: ' + schedules.length);
          
          var now = new Date();
          var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          var addedCount = 0;
          
          // Get existing data to prevent duplicates
          var existingData = sheet.getDataRange().getValues();
          Logger.log('Existing data rows: ' + existingData.length);
          
          for (var s = 0; s < schedules.length; s++) {
            var schedule = schedules[s];
            Logger.log('Processing schedule ' + (s+1) + ' of ' + schedules.length);
            
            var scheduleDate = new Date(schedule.scheduleDate);
            var scheduleDateOnly = new Date(scheduleDate.getFullYear(), scheduleDate.getMonth(), scheduleDate.getDate());
            
            // Validate: schedule date must be today or in the future
            if (scheduleDateOnly < today) {
              Logger.log('SKIP: Past date - ' + schedule.scheduleDate);
              continue;
            }
            
            // Check for duplicates (same date, assignee, customer)
            var isDuplicate = false;
            for (var i = 1; i < existingData.length; i++) {
              var existingDate = new Date(existingData[i][1]);
              var existingAssignee = existingData[i][2];
              var existingCustomerId = existingData[i][3];
              
              if (existingDate && 
                  existingDate.toISOString().split('T')[0] === schedule.scheduleDate &&
                  existingAssignee === schedule.assignee &&
                  existingCustomerId === schedule.customerId) {
                isDuplicate = true;
                Logger.log('DUPLICATE FOUND: ' + schedule.assignee + ' - ' + schedule.customerId);
                break;
              }
            }
            
            if (isDuplicate) {
              continue;
            }
            
            // Add new schedule
            var scheduleId = Utilities.getUuid();
            var newRow = [
              scheduleId,
              new Date(schedule.scheduleDate),
              schedule.assignee,
              schedule.customerId || '',
              schedule.customerName || '',
              schedule.district || '',
              schedule.grade || '',
              schedule.visitOrder || '',
              schedule.latitude || '',
              schedule.longitude || '',
              now,
              now
            ];
            
            Logger.log('Adding row with ID: ' + scheduleId);
            sheet.appendRow(newRow);
            
            addedCount++;
            Logger.log('SUCCESS: Row added. Total added so far: ' + addedCount);
          }
          
          Logger.log('=== SAVE SCHEDULES POST COMPLETE - Total Added: ' + addedCount + ' ===');
          return ContentService.createTextOutput(JSON.stringify({
            success: true,
            message: "Added " + addedCount + " schedules",
            addedCount: addedCount
          })).setMimeType(ContentService.MimeType.JSON);
        }
      } catch (parseErr) {
        // If JSON parsing fails, continue to other handlers
        Logger.log('Failed to parse POST body as saveSchedules: ' + parseErr.toString());
      }
    }

    // --- Handle other POST requests (existing logic) ---
    // Try to parse as JSON for backward compatibility
    try {
      const body = JSON.parse(e.postData.contents);
      const sheetName = body.sheet || 'Visits';
      const ss = SpreadsheetApp.getActiveSpreadsheet();
      const sheet = ss.getSheetByName(sheetName);

      const row = [
        new Date(body.timestamp),
        body.Assignee, body.Customer, body['Phone Number'],
        body.Notes, body['Customer Location'], body.preferredProduct,
        JSON.stringify(body.brandProductData || {}),
        body.locationstamp || ''
      ];

      sheet.appendRow(row);
      return ContentService.createTextOutput(JSON.stringify({ success: true }))
        .setMimeType(ContentService.MimeType.JSON);
    } catch (jsonError) {
      // If JSON parsing fails, it might be form data
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: "Invalid request format. Expected JSON or form data with action parameter."
      })).setMimeType(ContentService.MimeType.JSON);
    }

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: err.message
    })).setMimeType(ContentService.MimeType.JSON);
  }
}
