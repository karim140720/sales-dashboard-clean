import { MAIN_SHEET } from '../../config/googleSheetsConfig'

// Use centralized configuration
const BASE_URL = MAIN_SHEET.APPS_SCRIPT_URL

// Standardized fetch function for Google Apps Script API
async function fetchGAS(action, params = {}) {
  try {
    const queryParams = new URLSearchParams({ action, ...params })
    const fetchUrl = `${BASE_URL}?${queryParams.toString()}`
    
    const response = await fetch(fetchUrl, {
      method: 'GET',
      mode: 'cors',
      headers: {
        'Accept': 'application/json',
      }
    })
    
    const result = await response.json()
    return result
  } catch (error) {
    console.error(`Error in ${action}:`, error)
    return { success: false, error: error.message }
  }
}

// Backend call to force logout a user
export async function logoutUser(email) {
  return fetchGAS('logoutUser', { email })
}

export async function fetchUsers() {
  return fetchGAS('fetchUsers')
}

export async function addUser({ email, role }) {
  return fetchGAS('addUser', { email, role })
}

export async function editUser({ email, role }) {
  return fetchGAS('editUser', { email, role })
}

export async function deleteUser(email) {
  return fetchGAS('deleteUser', { email })
}

export async function updateUser({ oldEmail, newEmail, role }) {
  return fetchGAS('updateUser', { oldEmail, newEmail, role })
}

export async function clearForceLogout(email) {
  return fetchGAS('clearForceLogout', { email })
}

// Target Management API functions
export async function fetchTargets() {
  return fetchGAS('fetchTargets')
}

export async function addTarget(targetData) {
  return fetchGAS('addTarget', targetData)
}

export async function updateTarget(targetData) {
  return fetchGAS('updateTarget', targetData)
}

export async function updateCustomerClass({ query, classType }) {
  // query can be customerId, phone or name — Apps Script's update action matches by ID (col A) or phone (col D)
  return fetchGAS('update', { query, classType })
}

// fetch customer_info column 
export async function fetchCustomerInfo(query) {
  return fetchGAS('fetchCustomerInfo', { query })
}

export async function updateCustomerFields({ query, fields = {} }) {
  // fields: arbitrary map of header -> value. We'll simply spread onto query params
  const params = { query, ...fields }
  return fetchGAS('update', params)
}

export async function deleteTarget(userEmail) {
  return fetchGAS('deleteTarget', { userEmail })
}

// Modal Field Management API functions
export async function fetchModalFields() {
  return fetchGAS('fetchModalFields')
}

export async function addModalField(fieldData) {
  return fetchGAS('addModalField', fieldData)
}

export async function updateModalField(fieldData) {
  return fetchGAS('updateModalField', fieldData)
}

export async function deleteModalField(fieldId) {
  return fetchGAS('deleteModalField', { fieldId })
}

export async function saveTodaysTarget(targetData) {
  return fetchGAS('saveTodaysTarget', targetData)
}

export async function deleteTodaysTarget(targetDate) {
  return fetchGAS('deleteTodaysTarget', { targetDate })
}

export async function fetchTodaysTarget() {
  return fetchGAS('fetchTodaysTarget')
}

export async function fetchTodaysTargetByAssignee(assignee) {
  return fetchGAS('fetchTodaysTargetByAssignee', { assignee })
}

export async function fetchTodaysTargetByDate(date) {
  return fetchGAS('fetchTodaysTargetByDate', { date })
}

export async function fetchTodaysTargetByDateAndAssignee(date, assignee) {
  return fetchGAS('fetchTodaysTargetByDateAndAssignee', { date, assignee })
}

export async function fetchTodaysTargetByDateAndAssigneeAndCustomer(date, assignee, customer) {
  return fetchGAS('fetchTodaysTargetByDateAndAssigneeAndCustomer', { date, assignee, customer })
}

export async function fetchTodaysTargetByDateAndAssigneeAndCustomerAndStatus(date, assignee, customer, status) {
  return fetchGAS('fetchTodaysTargetByDateAndAssigneeAndCustomerAndStatus', { date, assignee, customer, status })
}

export async function fetchTodaysTargetByDateAndAssigneeAndCustomerAndStatusAndType(date, assignee, customer, status, type) {
  return fetchGAS('fetchTodaysTargetByDateAndAssigneeAndCustomerAndStatusAndType', { date, assignee, customer, status, type })
}

export async function fetchTodaysTargetByDateAndAssigneeAndCustomerAndStatusAndTypeAndDistrict(date, assignee, customer, status, type, district) {
  return fetchGAS('fetchTodaysTargetByDateAndAssigneeAndCustomerAndStatusAndTypeAndDistrict', { date, assignee, customer, status, type, district })
}

export async function fetchTodaysTargetByDateAndAssigneeAndCustomerAndStatusAndTypeAndDistrictAndType(date, assignee, customer, status, type, district, type2) {
  return fetchGAS('fetchTodaysTargetByDateAndAssigneeAndCustomerAndStatusAndTypeAndDistrictAndType', { date, assignee, customer, status, type, district, type2 })
}

export async function fetchTodaysTargetByDateAndAssigneeAndCustomerAndStatusAndTypeAndDistrictAndTypeAndStatus(date, assignee, customer, status, type, district, type2, status2) {
  return fetchGAS('fetchTodaysTargetByDateAndAssigneeAndCustomerAndStatusAndTypeAndDistrictAndTypeAndStatus', { date, assignee, customer, status, type, district, type2, status2 })
}