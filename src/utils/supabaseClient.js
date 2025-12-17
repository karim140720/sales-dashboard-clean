// Supabase Client Configuration
// DISABLED: Using Google Sheets only
// This file is kept for backward compatibility but all Supabase operations are disabled

// Create a silent mock client that returns empty data without errors
// This prevents console errors while ensuring code falls back to Google Sheets
const supabase = {
  from: () => ({
    select: () => Promise.resolve({ data: [], error: null }),
    insert: () => Promise.resolve({ data: null, error: null }),
    update: () => Promise.resolve({ data: null, error: null }),
    delete: () => Promise.resolve({ data: null, error: null })
  })
}

export { supabase }
export default supabase

