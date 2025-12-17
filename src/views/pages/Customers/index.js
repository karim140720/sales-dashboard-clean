/**
 * Customers Page - Refactored Entry Point
 * 
 * This file re-exports the main component from the parent directory.
 * All utilities, constants, and hooks are modularized:
 * 
 * Folder Structure:
 * Customers/
 * ├── constants/          - visitOptions, PAGE_SIZE, etc.
 * ├── utils/              - locationUtils, dateUtils, customerAnalyticsUtils
 * ├── hooks/              - useCheckInState, useModalState, useTableState, etc.
 * ├── modals/             - Modal components (ready for future use)
 * ├── services/           - Business logic services (ready for future use)
 * └── index.js            - This file - entry point
 * 
 * Parent file:
 * └── ../Customers.js     - Main CustomersModern component
 */

// Import main component from the monolithic file in parent directory
// This component is responsible for orchestrating all the refactored utilities,
// constants, and hooks from this folder structure
import CustomersModern from '../Customers'

// Re-export the main component as the default export
// Routes will import from this index.js file
export default CustomersModern

// Optional: Export utilities and constants for direct access if needed elsewhere
export * from './constants/index.js'
export * from './utils/index.js'
export * from './hooks/index.js'
