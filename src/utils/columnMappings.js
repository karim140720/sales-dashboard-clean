/**
 * Column Mappings Configuration
 * Maps Supabase column names (snake_case) to Google Sheets column names (various formats)
 * Also defines valid/expected columns for each table
 */

export const COLUMN_MAPPINGS = {
  // Users table mappings
  users: {
    supabase: {
      id: 'id',
      email: 'email',
      name: 'name',
      role: 'role',
      password_hash: 'password_hash',
      force_logout: 'force_logout',
      created_at: 'created_at',
      updated_at: 'updated_at',
    },
    googleSheets: {
      id: ['id', 'ID', 'Id'],
      email: ['email', 'Email', 'EMAIL', 'username', 'Username', 'USERNAME'],
      name: ['name', 'Name', 'NAME', 'user_name', 'User Name', 'userName', 'display_name', 'Display Name'],
      role: ['role', 'Role', 'ROLE', 'user_role', 'User Role'],
      password_hash: ['password', 'Password', 'PASSWORD', 'password_hash', 'Password Hash'],
      force_logout: ['forceLogout', 'Force Logout', 'force_logout', 'ForceLogout'],
      created_at: ['created_at', 'Created At', 'createdAt', 'CreatedAt'],
      updated_at: ['updated_at', 'Updated At', 'updatedAt', 'UpdatedAt'],
    },
    // Valid columns that should be kept
    validColumns: ['id', 'email', 'name', 'role', 'password_hash', 'force_logout', 'created_at', 'updated_at'],
  },

  // Tasks table mappings (matches complete_schema.sql)
  tasks: {
    supabase: {
      id: 'id',
      title: 'title',
      description: 'description',
      status: 'status',
      priority: 'priority',
      assignee_id: 'assignee_id', // UUID reference to users(id)
      assignee_name: 'assignee_name', // Text field for backward compatibility
      due_date: 'due_date',
      created_at: 'created_at',
      updated_at: 'updated_at',
      status_updated_at: 'status_updated_at',
      estimated_duration: 'estimated_duration',
      actual_duration: 'actual_duration',
      complexity: 'complexity',
      customer_id: 'customer_id', // UUID reference to customers(id)
      customer_name: 'customer_name', // Text field for backward compatibility
      subtasks: 'subtasks', // JSONB
      comments: 'comments', // JSONB
      activity_log: 'activity_log', // JSONB
      dependencies: 'dependencies', // JSONB
      tags: 'tags', // TEXT[]
    },
    googleSheets: {
      id: ['id', 'ID', 'Id'],
      title: ['title', 'Title', 'TITLE'],
      description: ['description', 'Description', 'DESCRIPTION'],
      status: ['status', 'Status', 'STATUS'],
      priority: ['priority', 'Priority', 'PRIORITY'],
      assignee_id: ['assignee_id', 'Assignee ID', 'assigneeId', 'AssigneeId', 'assignee', 'Assignee'],
      assignee_name: ['assignee_name', 'Assignee Name', 'assigneeName', 'AssigneeName'],
      due_date: ['due_date', 'Due Date', 'dueDate', 'DueDate'],
      created_at: ['created_at', 'Created At', 'createdAt', 'CreatedAt'],
      updated_at: ['updated_at', 'Updated At', 'updatedAt', 'UpdatedAt'],
      status_updated_at: ['status_updated_at', 'Status Updated At', 'statusUpdatedAt', 'StatusUpdatedAt'],
      estimated_duration: ['estimated_duration', 'Estimated Duration', 'estimatedDuration', 'EstimatedDuration'],
      actual_duration: ['actual_duration', 'Actual Duration', 'actualDuration', 'ActualDuration'],
      complexity: ['complexity', 'Complexity', 'COMPLEXITY'],
      customer_id: ['customer_id', 'Customer ID', 'customerId', 'CustomerId'],
      customer_name: ['customer_name', 'Customer Name', 'customerName', 'CustomerName'],
      subtasks: ['subtasks', 'Subtasks', 'Subtasks'],
      comments: ['comments', 'Comments', 'COMMENTS'],
      activity_log: ['activity_log', 'Activity Log', 'activityLog', 'ActivityLog'],
      dependencies: ['dependencies', 'Dependencies', 'Dependencies'],
      tags: ['tags', 'Tags', 'TAGS'],
    },
    validColumns: [
      'id', 'title', 'description', 'status', 'priority',
      'assignee_id', 'assignee_name', 'due_date', 'created_at', 'updated_at',
      'status_updated_at', 'estimated_duration', 'actual_duration', 'complexity',
      'customer_id', 'customer_name', 'subtasks', 'comments', 'activity_log',
      'dependencies', 'tags',
    ],
  },

  // Customers table mappings
  customers: {
    supabase: {
      id: 'id',
      customer_id: 'customer_id',
      name: 'name',
      phone: 'phone',
      email: 'email',
      address: 'address',
      location: 'location',
      latitude: 'latitude',
      longitude: 'longitude',
      sales_rep: 'sales_rep',
      target: 'target',
      status: 'status',
      created_at: 'created_at',
      updated_at: 'updated_at',
    },
    googleSheets: {
      id: ['id', 'ID', 'Id'],
      customer_id: ['customer_id', 'Customer ID', 'customerId', 'CustomerId', 'Customer ID'],
      name: ['name', 'Name', 'NAME', 'customer_name', 'Customer Name'],
      phone: ['phone', 'Phone', 'PHONE', 'Phone Number', 'phone_number'],
      email: ['email', 'Email', 'EMAIL'],
      address: ['address', 'Address', 'ADDRESS'],
      location: ['location', 'Location', 'LOCATION', 'Area', 'area'],
      latitude: ['latitude', 'Latitude', 'LATITUDE', 'lat', 'Lat'],
      longitude: ['longitude', 'Longitude', 'LONGITUDE', 'lng', 'Lng'],
      sales_rep: ['sales_rep', 'Sales Rep', 'salesRep', 'SalesRep', 'Sales Rep', 'sales_rep_email'],
      target: ['target', 'Target', 'TARGET'],
      status: ['status', 'Status', 'STATUS'],
      created_at: ['created_at', 'Created At', 'createdAt'],
      updated_at: ['updated_at', 'Updated At', 'updatedAt'],
    },
    validColumns: [
      'id', 'customer_id', 'name', 'phone', 'email', 'address',
      'location', 'latitude', 'longitude', 'sales_rep', 'target', 'status',
      'created_at', 'updated_at',
    ],
  },

  // Visits table mappings
  visits: {
    supabase: {
      id: 'id',
      timestamp: 'timestamp',
      assignee: 'assignee',
      customer_id: 'customer_id',
      customer_name: 'customer_name',
      phone: 'phone',
      notes: 'notes',
      location: 'location',
      latitude: 'latitude',
      longitude: 'longitude',
      visit_success_status: 'visit_success_status',
      visit_result: 'visit_result',
      next_action: 'next_action',
      locationstamp: 'locationstamp',
      photo_id: 'photo_id',
      photo_url: 'photo_url',
      created_at: 'created_at',
      updated_at: 'updated_at',
    },
    googleSheets: {
      id: ['id', 'ID', 'Id'],
      timestamp: ['timestamp', 'Timestamp', 'TIMESTAMP', 'Date', 'date', 'Date/Time'],
      assignee: ['assignee', 'Assignee', 'ASSIGNEE', 'Sales Rep', 'sales_rep'],
      customer_id: ['customer_id', 'Customer ID', 'customerId'],
      customer_name: ['customer_name', 'Customer Name', 'customerName', 'Customer'],
      phone: ['phone', 'Phone', 'PHONE'],
      notes: ['notes', 'Notes', 'NOTES', 'Note'],
      location: ['location', 'Location', 'LOCATION', 'Area'],
      latitude: ['latitude', 'Latitude', 'lat'],
      longitude: ['longitude', 'Longitude', 'lng'],
      visit_success_status: ['visit_success_status', 'Visit Success Status', 'visitSuccessStatus', 'Success Status'],
      visit_result: ['visit_result', 'Visit Result', 'visitResult', 'Result'],
      next_action: ['next_action', 'Next Action', 'nextAction', 'Next Action'],
      locationstamp: ['locationstamp', 'Locationstamp', 'Location Stamp'],
      photo_id: ['photo_id', 'Photo ID', 'photoId'],
      photo_url: ['photo_url', 'Photo URL', 'photoUrl', 'Photo URL'],
      created_at: ['created_at', 'Created At'],
      updated_at: ['updated_at', 'Updated At'],
    },
    validColumns: [
      'id', 'timestamp', 'assignee', 'customer_id', 'customer_name', 'phone',
      'notes', 'location', 'latitude', 'longitude', 'visit_success_status',
      'visit_result', 'next_action', 'locationstamp', 'photo_id', 'photo_url',
      'created_at', 'updated_at',
    ],
  },

  // Targets table mappings
  targets: {
    supabase: {
      id: 'id',
      email: 'email',
      user: 'user',
      user_role: 'user_role',
      target_visits: 'target_visits',
      target_calls: 'target_calls',
      target_reachability: 'target_reachability',
      target_gmv: 'target_gmv',
      target_quotations: 'target_quotations',
      working_days: 'working_days',
      extension_ic: 'extension_ic',
      created_at: 'created_at',
      updated_at: 'updated_at',
    },
    googleSheets: {
      id: ['id', 'ID'],
      email: ['email', 'Email', 'EMAIL'],
      user: ['user', 'User', 'USER', 'username'],
      user_role: ['user_role', 'User Role', 'userRole', 'role'],
      target_visits: ['target_visits', 'Target Visits', 'targetVisits', 'target_visits'],
      target_calls: ['target_calls', 'Target Calls', 'targetCalls', 'target_calls'],
      target_reachability: ['target_reachability', 'Target Reachability', 'targetReachability'],
      target_gmv: ['target_gmv', 'Target GMV', 'targetGmv', 'target_gmv'],
      target_quotations: ['target_quotations', 'Target Quotations', 'targetQuotations'],
      working_days: ['working_days', 'Working Days', 'workingDays'],
      extension_ic: ['Extension-IC', 'extension_ic', 'Extension IC', 'extensionIC'],
      created_at: ['created_at', 'Created At'],
      updated_at: ['updated_at', 'Updated At'],
    },
    validColumns: [
      'id', 'email', 'user', 'user_role', 'target_visits', 'target_calls',
      'target_reachability', 'target_gmv', 'target_quotations', 'working_days',
      'extension_ic', 'created_at', 'updated_at',
    ],
  },

  // Audit Logs table mappings
  audit_logs: {
    supabase: {
      id: 'id',
      log_id: 'log_id',
      user_id: 'user_id',
      user_role: 'user_role',
      category: 'category',
      action_type: 'action_type',
      page_name: 'page_name',
      function_name: 'function_name',
      parameters: 'parameters',
      old_values: 'old_values',
      new_values: 'new_values',
      ip_address: 'ip_address',
      user_agent: 'user_agent',
      session_id: 'session_id',
      timestamp: 'timestamp',
      error_message: 'error_message',
      success: 'success',
      execution_time: 'execution_time',
      affected_records: 'affected_records',
      description: 'description',
      tags: 'tags',
      risk_level: 'risk_level',
      created_at: 'created_at',
    },
    googleSheets: {
      id: ['id', 'ID'],
      log_id: ['log_id', 'Log ID', 'logId'],
      user_id: ['user_id', 'User ID', 'userId', 'user_id'],
      user_role: ['user_role', 'User Role', 'userRole'],
      category: ['category', 'Category', 'CATEGORY'],
      action_type: ['action_type', 'Action Type', 'actionType', 'Action'],
      page_name: ['page_name', 'Page Name', 'pageName'],
      function_name: ['function_name', 'Function Name', 'functionName'],
      parameters: ['parameters', 'Parameters', 'Parameters'],
      old_values: ['old_values', 'Old Values', 'oldValues'],
      new_values: ['new_values', 'New Values', 'newValues'],
      ip_address: ['ip_address', 'IP Address', 'ipAddress'],
      user_agent: ['user_agent', 'User Agent', 'userAgent'],
      session_id: ['session_id', 'Session ID', 'sessionId'],
      timestamp: ['timestamp', 'Timestamp', 'Timestamp'],
      error_message: ['error_message', 'Error Message', 'errorMessage'],
      success: ['success', 'Success', 'SUCCESS'],
      execution_time: ['execution_time', 'Execution Time', 'executionTime'],
      affected_records: ['affected_records', 'Affected Records', 'affectedRecords'],
      description: ['description', 'Description', 'Description'],
      tags: ['tags', 'Tags', 'TAGS'],
      risk_level: ['risk_level', 'Risk Level', 'riskLevel'],
      created_at: ['created_at', 'Created At'],
    },
    validColumns: [
      'id', 'log_id', 'user_id', 'user_role', 'category', 'action_type',
      'page_name', 'function_name', 'parameters', 'old_values', 'new_values',
      'ip_address', 'user_agent', 'session_id', 'timestamp', 'error_message',
      'success', 'execution_time', 'affected_records', 'description', 'tags',
      'risk_level', 'created_at',
    ],
  },

  // Admin Actions table mappings
  admin_actions: {
    supabase: {
      id: 'id',
      admin_log_id: 'admin_log_id',
      admin_user_id: 'admin_user_id',
      admin_role: 'admin_role',
      action_type: 'action_type',
      target_user: 'target_user',
      system_component: 'system_component',
      configuration_changes: 'configuration_changes',
      security_event: 'security_event',
      ip_address: 'ip_address',
      session_id: 'session_id',
      timestamp: 'timestamp',
      risk_level: 'risk_level',
      approval_required: 'approval_required',
      approved_by: 'approved_by',
      reason: 'reason',
      compliance_flags: 'compliance_flags',
      audit_trail: 'audit_trail',
      created_at: 'created_at',
    },
    googleSheets: {
      id: ['id', 'ID'],
      admin_log_id: ['admin_log_id', 'Admin Log ID', 'adminLogId'],
      admin_user_id: ['admin_user_id', 'Admin User ID', 'adminUserId'],
      admin_role: ['admin_role', 'Admin Role', 'adminRole'],
      action_type: ['action_type', 'Action Type', 'actionType'],
      target_user: ['target_user', 'Target User', 'targetUser'],
      system_component: ['system_component', 'System Component', 'systemComponent'],
      configuration_changes: ['configuration_changes', 'Configuration Changes', 'configurationChanges'],
      security_event: ['security_event', 'Security Event', 'securityEvent'],
      ip_address: ['ip_address', 'IP Address', 'ipAddress'],
      session_id: ['session_id', 'Session ID', 'sessionId'],
      timestamp: ['timestamp', 'Timestamp', 'Timestamp'],
      risk_level: ['risk_level', 'Risk Level', 'riskLevel'],
      approval_required: ['approval_required', 'Approval Required', 'approvalRequired'],
      approved_by: ['approved_by', 'Approved By', 'approvedBy'],
      reason: ['reason', 'Reason', 'Reason'],
      compliance_flags: ['compliance_flags', 'Compliance Flags', 'complianceFlags'],
      audit_trail: ['audit_trail', 'Audit Trail', 'auditTrail'],
      created_at: ['created_at', 'Created At'],
    },
    validColumns: [
      'id', 'admin_log_id', 'admin_user_id', 'admin_role', 'action_type',
      'target_user', 'system_component', 'configuration_changes', 'security_event',
      'ip_address', 'session_id', 'timestamp', 'risk_level', 'approval_required',
      'approved_by', 'reason', 'compliance_flags', 'audit_trail', 'created_at',
    ],
  },

  // KPI Targets table mappings
  kpi_targets: {
    supabase: {
      id: 'id',
      target_id: 'target_id',
      user_role: 'user_role',
      kpi_type: 'kpi_type',
      daily_target: 'daily_target',
      weekly_target: 'weekly_target',
      monthly_target: 'monthly_target',
      measurement_unit: 'measurement_unit',
      is_active: 'is_active',
      created_by: 'created_by',
      created_date: 'created_date',
      updated_date: 'updated_date',
      target_description: 'target_description',
      penalty_actions: 'penalty_actions',
      created_at: 'created_at',
    },
    googleSheets: {
      id: ['id', 'ID'],
      target_id: ['target_id', 'Target ID', 'targetId'],
      user_role: ['user_role', 'User Role', 'userRole'],
      kpi_type: ['kpi_type', 'KPI Type', 'kpiType'],
      daily_target: ['daily_target', 'Daily Target', 'dailyTarget'],
      weekly_target: ['weekly_target', 'Weekly Target', 'weeklyTarget'],
      monthly_target: ['monthly_target', 'Monthly Target', 'monthlyTarget'],
      measurement_unit: ['measurement_unit', 'Measurement Unit', 'measurementUnit'],
      is_active: ['is_active', 'Is Active', 'isActive'],
      created_by: ['created_by', 'Created By', 'createdBy'],
      created_date: ['created_date', 'Created Date', 'createdDate'],
      updated_date: ['updated_date', 'Updated Date', 'updatedDate'],
      target_description: ['target_description', 'Target Description', 'targetDescription'],
      penalty_actions: ['penalty_actions', 'Penalty Actions', 'penaltyActions'],
      created_at: ['created_at', 'Created At'],
    },
    validColumns: [
      'id', 'target_id', 'user_role', 'kpi_type', 'daily_target', 'weekly_target',
      'monthly_target', 'measurement_unit', 'is_active', 'created_by', 'created_date',
      'updated_date', 'target_description', 'penalty_actions', 'created_at',
    ],
  },

  // Limitation Rules table mappings
  limitation_rules: {
    supabase: {
      id: 'id',
      rule_id: 'rule_id',
      rule_name: 'rule_name',
      rule_type: 'rule_type',
      category: 'category',
      conditions: 'conditions',
      actions: 'actions',
      priority: 'priority',
      is_active: 'is_active',
      created_by: 'created_by',
      created_date: 'created_date',
      updated_date: 'updated_date',
      description: 'description',
      created_at: 'created_at',
    },
    googleSheets: {
      id: ['id', 'ID'],
      rule_id: ['rule_id', 'Rule ID', 'ruleId'],
      rule_name: ['rule_name', 'Rule Name', 'ruleName'],
      rule_type: ['rule_type', 'Rule Type', 'ruleType'],
      category: ['category', 'Category', 'Category'],
      conditions: ['conditions', 'Conditions', 'Conditions'],
      actions: ['actions', 'Actions', 'Actions'],
      priority: ['priority', 'Priority', 'Priority'],
      is_active: ['is_active', 'Is Active', 'isActive'],
      created_by: ['created_by', 'Created By', 'createdBy'],
      created_date: ['created_date', 'Created Date', 'createdDate'],
      updated_date: ['updated_date', 'Updated Date', 'updatedDate'],
      description: ['description', 'Description', 'Description'],
      created_at: ['created_at', 'Created At'],
    },
    validColumns: [
      'id', 'rule_id', 'rule_name', 'rule_type', 'category', 'conditions',
      'actions', 'priority', 'is_active', 'created_by', 'created_date',
      'updated_date', 'description', 'created_at',
    ],
  },

  // User Sessions table mappings
  user_sessions: {
    supabase: {
      id: 'id',
      session_id: 'session_id',
      user_id: 'user_id',
      user_role: 'user_role',
      login_time: 'login_time',
      logout_time: 'logout_time',
      ip_address: 'ip_address',
      user_agent: 'user_agent',
      pages_visited: 'pages_visited',
      actions_performed: 'actions_performed',
      session_duration: 'session_duration',
      is_active: 'is_active',
      last_activity: 'last_activity',
      created_at: 'created_at',
    },
    googleSheets: {
      id: ['id', 'ID'],
      session_id: ['session_id', 'Session ID', 'sessionId'],
      user_id: ['user_id', 'User ID', 'userId'],
      user_role: ['user_role', 'User Role', 'userRole'],
      login_time: ['login_time', 'Login Time', 'loginTime'],
      logout_time: ['logout_time', 'Logout Time', 'logoutTime'],
      ip_address: ['ip_address', 'IP Address', 'ipAddress'],
      user_agent: ['user_agent', 'User Agent', 'userAgent'],
      pages_visited: ['pages_visited', 'Pages Visited', 'pagesVisited'],
      actions_performed: ['actions_performed', 'Actions Performed', 'actionsPerformed'],
      session_duration: ['session_duration', 'Session Duration', 'sessionDuration'],
      is_active: ['is_active', 'Is Active', 'isActive'],
      last_activity: ['last_activity', 'Last Activity', 'lastActivity'],
      created_at: ['created_at', 'Created At'],
    },
    validColumns: [
      'id', 'session_id', 'user_id', 'user_role', 'login_time', 'logout_time',
      'ip_address', 'user_agent', 'pages_visited', 'actions_performed',
      'session_duration', 'is_active', 'last_activity', 'created_at',
    ],
  },

  // Visit Schemes table mappings
  visit_schemes: {
    supabase: {
      id: 'id',
      visit_id: 'visit_id',
      user_id: 'user_id',
      customer_id: 'customer_id',
      visit_date: 'visit_date',
      visit_time: 'visit_time',
      duration: 'duration',
      location: 'location',
      gps_coordinates: 'gps_coordinates',
      visit_outcome: 'visit_outcome',
      order_gmv: 'order_gmv',
      products_discussed: 'products_discussed',
      next_visit_date: 'next_visit_date',
      follow_up_required: 'follow_up_required',
      notes: 'notes',
      customer_feedback: 'customer_feedback',
      weather_conditions: 'weather_conditions',
      travel_distance: 'travel_distance',
      created_at: 'created_at',
    },
    googleSheets: {
      id: ['id', 'ID'],
      visit_id: ['visit_id', 'Visit ID', 'visitId'],
      user_id: ['user_id', 'User ID', 'userId'],
      customer_id: ['customer_id', 'Customer ID', 'customerId'],
      visit_date: ['visit_date', 'Visit Date', 'visitDate'],
      visit_time: ['visit_time', 'Visit Time', 'visitTime'],
      duration: ['duration', 'Duration', 'Duration'],
      location: ['location', 'Location', 'Location'],
      gps_coordinates: ['gps_coordinates', 'GPS Coordinates', 'gpsCoordinates'],
      visit_outcome: ['visit_outcome', 'Visit Outcome', 'visitOutcome'],
      order_gmv: ['order_gmv', 'Order GMV', 'orderGmv'],
      products_discussed: ['products_discussed', 'Products Discussed', 'productsDiscussed'],
      next_visit_date: ['next_visit_date', 'Next Visit Date', 'nextVisitDate'],
      follow_up_required: ['follow_up_required', 'Follow Up Required', 'followUpRequired'],
      notes: ['notes', 'Notes', 'Notes'],
      customer_feedback: ['customer_feedback', 'Customer Feedback', 'customerFeedback'],
      weather_conditions: ['weather_conditions', 'Weather Conditions', 'weatherConditions'],
      travel_distance: ['travel_distance', 'Travel Distance', 'travelDistance'],
      created_at: ['created_at', 'Created At'],
    },
    validColumns: [
      'id', 'visit_id', 'user_id', 'customer_id', 'visit_date', 'visit_time',
      'duration', 'location', 'gps_coordinates', 'visit_outcome', 'order_gmv',
      'products_discussed', 'next_visit_date', 'follow_up_required', 'notes',
      'customer_feedback', 'weather_conditions', 'travel_distance', 'created_at',
    ],
  },

  // System Config table mappings
  system_config: {
    supabase: {
      id: 'id',
      config_key: 'config_key',
      config_value: 'config_value',
      description: 'description',
      is_active: 'is_active',
      created_by: 'created_by',
      created_date: 'created_date',
      updated_date: 'updated_date',
      created_at: 'created_at',
    },
    googleSheets: {
      id: ['id', 'ID'],
      config_key: ['config_key', 'Config Key', 'configKey'],
      config_value: ['config_value', 'Config Value', 'configValue'],
      description: ['description', 'Description', 'Description'],
      is_active: ['is_active', 'Is Active', 'isActive'],
      created_by: ['created_by', 'Created By', 'createdBy'],
      created_date: ['created_date', 'Created Date', 'createdDate'],
      updated_date: ['updated_date', 'Updated Date', 'updatedDate'],
      created_at: ['created_at', 'Created At'],
    },
    validColumns: [
      'id', 'config_key', 'config_value', 'description', 'is_active',
      'created_by', 'created_date', 'updated_date', 'created_at',
    ],
  },
}

/**
 * Normalize column name to standard format (snake_case)
 * @param {string} columnName - Column name from any source
 * @returns {string} Normalized column name
 */
export function normalizeColumnName(columnName) {
  if (!columnName) return ''
  
  // Convert to lowercase and replace spaces/special chars with underscores
  return columnName
    .toString()
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/-/g, '_')
    .replace(/[^a-z0-9_]/g, '')
}

/**
 * Map Google Sheets column name to Supabase column name
 * @param {string} tableName - Table name (users, tasks, customers, etc.)
 * @param {string} googleSheetsColumn - Column name from Google Sheets
 * @returns {string|null} Mapped Supabase column name or null if not found
 */
export function mapGoogleSheetsToSupabase(tableName, googleSheetsColumn) {
  const mapping = COLUMN_MAPPINGS[tableName]
  if (!mapping) return null

  const normalized = normalizeColumnName(googleSheetsColumn)
  
  // First try exact match in valid columns
  if (mapping.validColumns.includes(normalized)) {
    return normalized
  }

  // Then try to find in googleSheets mapping
  for (const [supabaseCol, googleVariants] of Object.entries(mapping.googleSheets)) {
    const normalizedVariants = googleVariants.map(v => normalizeColumnName(v))
    if (normalizedVariants.includes(normalized)) {
      return supabaseCol
    }
  }

  return null
}

/**
 * Filter and map data row to only include valid columns
 * @param {string} tableName - Table name
 * @param {Object} row - Data row from Google Sheets
 * @returns {Object} Filtered and mapped row with only valid columns
 */
export function filterAndMapRow(tableName, row) {
  const mapping = COLUMN_MAPPINGS[tableName]
  if (!mapping) return row

  const filtered = {}
  
  for (const [key, value] of Object.entries(row)) {
    const mappedKey = mapGoogleSheetsToSupabase(tableName, key)
    if (mappedKey && mapping.validColumns.includes(mappedKey)) {
      filtered[mappedKey] = value
    }
  }

  return filtered
}

/**
 * Get valid columns for a table
 * @param {string} tableName - Table name
 * @returns {Array<string>} Array of valid column names
 */
export function getValidColumns(tableName) {
  const mapping = COLUMN_MAPPINGS[tableName]
  return mapping ? mapping.validColumns : []
}

