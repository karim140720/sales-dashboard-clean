// Configuration constants for RepRoutesPage
export const CONFIG = {
  API_KEYS: {
    OSM: import.meta.env.VITE_OPENSTREETMAP_API,
    ORS: 'eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjRkZThjZmVjYzVjYjRiMWM4MTQ5ZWQyN2I1NjRjMjk3IiwiaCI6Im11cm11cjY0In0='
  },
  SHEETS: {
    ID: '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk',
    VISITS_GID: '1760571620',
    TRACKING_GID: '1227186636',
    TARGETS_GID: import.meta.env.VITE_TARGETS_GID || '0' // added: collect data from Targets sheet
  },
  VISIT_HEADERS: [
    'timestamp', 'Assignee', 'Customer', 'Phone Number', 'Notes',
    'Customer Location', 'VisitSuccessStatus', 'VisitResult', 'NextAction', 'locationstamp'
  ],
  TRACKING_HEADERS: [
    'Rep', 'Rep Email', 'Lat', 'Lng', 'Latitude', 'Longitude', 'MIN of Timestamp', 'Timestamp', 'timestamp'
  ],
  // new: headers for the Targets sheet (used when collecting target data, similar to visits/tracking)
  TARGET_HEADERS: [
    'TargetID', 'Customer', 'Address', 'Lat', 'Lng',
    'Priority', 'AssignedRep', 'Status', 'Notes', 'LastUpdated'
  ],
  REP_LIST: [
    {name: '', email: ''}, // Placeholder for "All Reps"
  ].concat((
    (import.meta.env.VITE_REP_LIST || '').split(',').map(entry => {
      const [name, email, color] = entry.split('|').map(s => s.trim());
      return { name, email, color: color || '#007bff' };
    })
  )),
  DEFAULT_REP_COLOR: '#007bff',
  VISIT_STATUS: {
    SUCCESS: 'Successful',
    FAILED: 'Failed',
    NO_SHOW: 'No Show'
  },
  
  FRAUD_THRESHOLDS: {
    LOCATION_DISTANCE: 1, // km
    TIME_WINDOW: 5, // minutes
    LOCATION_PROXIMITY: 0.5 // km
  },
  MAP_CONFIG: {
    DEFAULT_CENTER: [24.7, 46.7],
    DEFAULT_ZOOM: 13,
    HEAT_RADIUS: 20,
    HEAT_BLUR: 15,
    HEAT_MAX_ZOOM: 15
  },
  // optional: settings for fetching/processing targets (kept lightweight)
  TARGETS_CONFIG: {
    POLL_INTERVAL_MS: 5 * 60 * 1000 // refresh targets every 5 minutes
  }
};

export const FRAUD_REASONS = {
  LOCATION_VALIDATION: 'Validation Issue',
  VISIT_DURATION: 'Duration Issue',
  NO_ISSUES: 'No Issues'
};
