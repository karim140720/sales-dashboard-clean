import React from 'react'

const schema = {
  id: 'string', // UUID or auto-increment
  name: 'string',
  email: 'string',
  phone: 'string',
  company: 'string',
  status: 'string', // Active, Inactive, etc.
  City: 'string',
  createdAt: 'date',
  updatedAt: 'date',
  notes: 'string',
  tags: 'array', // e.g. ['VIP', 'Lead']
  assignedTo: 'string', // user id
  User: {
    id: 'string', // User ID
    username: 'string',
    role: 'string', // e.g. 'sales_agent', 'admin'
  },
}

export default schema
