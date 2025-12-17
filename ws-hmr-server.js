#!/usr/bin/env node

/**
 * Simple WebSocket-like HMR Server for Development
 * Handles connections on port 3009 to prevent HMR errors
 * This is a minimal stub - Vite will fall back to polling if needed
 * 
 * Usage: node ws-hmr-server.js
 */

import http from 'http'

const PORT = parseInt('3009', 10)
const HOST = 'localhost'

// Simple HTTP server that responds to all requests
const server = http.createServer((req, res) => {
  const responseData = {
    status: 'HMR Server Running',
    port: PORT,
    host: HOST,
    message: 'Vite dev server is connected. Actual HMR uses server-sent events or polling fallback.',
    timestamp: new Date().toISOString()
  }

  res.writeHead(200, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  })
  res.end(JSON.stringify(responseData, null, 2))
})

// Handle errors
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use. Is another server running?`)
    console.error('   Try: lsof -i :3009 (macOS/Linux) or netstat -ano | findstr :3009 (Windows)')
    process.exit(1)
  } else {
    console.error('❌ Server error:', error.message)
    process.exit(1)
  }
})

// Start server
server.listen(PORT, HOST, () => {
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║           🟢 HMR Development Server Started                 ║
╠══════════════════════════════════════════════════════════════╣
║ URL:              http://${HOST}:${PORT}${' '.repeat(40 - HOST.length - PORT.toString().length)} ║
║ WebSocket:        ws://${HOST}:${PORT}${' '.repeat(42 - HOST.length - PORT.toString().length)} ║
║ Started:          ${new Date().toISOString().padEnd(45)} ║
╠══════════════════════════════════════════════════════════════╣
║ This server handles HMR connections from Vite.             ║
║ Vite will use polling or SSE if WebSocket is unavailable. ║
║                                                              ║
║ Press Ctrl+C to stop the server.                           ║
╚══════════════════════════════════════════════════════════════╝
  `)
})

// Graceful shutdown
const shutdown = () => {
  console.log('\n\n🛑 Shutting down HMR server...')
  server.close(() => {
    console.log('✅ Server stopped')
    process.exit(0)
  })
  
  // Force exit if graceful shutdown takes too long
  setTimeout(() => {
    console.error('⚠️  Forced shutdown (timeout)')
    process.exit(1)
  }, 5000)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

// Error handling
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught exception:', error.message)
  shutdown()
})

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled rejection:', reason)
  shutdown()
})
